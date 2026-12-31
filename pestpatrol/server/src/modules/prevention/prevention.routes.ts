import { Router } from 'express';
import { z } from 'zod';
import { getDb, withTransaction } from '../../db/connection.js';
import { HttpError } from '../../middleware/errorHandler.js';
import { parseId } from '../../utils/http.js';
import type { PreventionFrequency, PreventionLog, PreventionTask } from '../../../../shared/types.js';

const router = Router();

const taskCreateSchema = z.object({
  room_id: z.number().int().positive().nullable().optional(),
  target_pest_id: z.number().int().positive().nullable().optional(),
  title: z.string().trim().min(2).max(120),
  description: z.string().trim().max(800).optional().default(''),
  category: z
    .enum(['sanitation', 'exclusion', 'moisture', 'storage', 'exterior', 'monitoring'])
    .default('sanitation'),
  frequency: z
    .enum(['weekly', 'monthly', 'quarterly', 'seasonal', 'annual', 'once'])
    .default('monthly'),
  season: z.enum(['spring', 'summer', 'fall', 'winter', 'year_round']).default('year_round'),
  priority: z.enum(['low', 'moderate', 'high', 'critical']).default('moderate'),
  due_date: z.string().trim().min(8),
  is_active: z.boolean().default(true),
});

const taskUpdateSchema = taskCreateSchema.partial();

const completeSchema = z.object({
  notes: z.string().trim().max(400).optional().default(''),
});

function addDaysToIsoDate(dateStr: string, days: number): string {
  const base = new Date(`${dateStr.slice(0, 10)}T12:00:00Z`);
  base.setUTCDate(base.getUTCDate() + days);
  return base.toISOString().slice(0, 10);
}

function nextDueDate(frequency: PreventionFrequency, fromDate: string): string {
  const today = new Date().toISOString().slice(0, 10);
  const base = fromDate > today ? fromDate : today;
  switch (frequency) {
    case 'weekly':
      return addDaysToIsoDate(base, 7);
    case 'monthly':
      return addDaysToIsoDate(base, 30);
    case 'quarterly':
      return addDaysToIsoDate(base, 90);
    case 'seasonal':
      return addDaysToIsoDate(base, 180);
    case 'annual':
      return addDaysToIsoDate(base, 365);
    case 'once':
    default:
      return today;
  }
}

function mapTask(row: Record<string, unknown>): PreventionTask {
  const today = new Date().toISOString().slice(0, 10);
  const soonCutoff = addDaysToIsoDate(today, 7);
  const isActive = Boolean(row.is_active);
  const dueDate = String(row.due_date).slice(0, 10);
  return {
    id: Number(row.id),
    room_id: row.room_id !== null && row.room_id !== undefined ? Number(row.room_id) : null,
    room_name: (row.room_name as string | null) ?? null,
    target_pest_id:
      row.target_pest_id !== null && row.target_pest_id !== undefined
        ? Number(row.target_pest_id)
        : null,
    target_pest_name: (row.target_pest_name as string | null) ?? null,
    title: String(row.title),
    description: String(row.description ?? ''),
    category: row.category as PreventionTask['category'],
    frequency: row.frequency as PreventionTask['frequency'],
    season: row.season as PreventionTask['season'],
    priority: row.priority as PreventionTask['priority'],
    due_date: dueDate,
    last_completed_at: (row.last_completed_at as string | null) ?? null,
    completed_count: Number(row.completed_count ?? 0),
    is_active: isActive,
    is_overdue: isActive && dueDate < today,
    is_due_soon: isActive && dueDate >= today && dueDate <= soonCutoff,
    created_at: String(row.created_at),
    updated_at: String(row.updated_at),
  };
}

router.get('/logs', (_req, res, next) => {
  try {
    const rows = getDb()
      .prepare(`
        SELECT l.*, t.title AS task_title
        FROM prevention_logs l
        LEFT JOIN prevention_tasks t ON t.id = l.task_id
        ORDER BY l.completed_at DESC, l.id DESC
        LIMIT 30
      `)
      .all() as Array<Record<string, unknown>>;

    const logs: PreventionLog[] = rows.map((row) => ({
      id: Number(row.id),
      task_id: Number(row.task_id),
      task_title: (row.task_title as string | undefined) ?? 'Deleted task',
      completed_at: String(row.completed_at),
      notes: String(row.notes ?? ''),
    }));
    res.json(logs);
  } catch (err) {
    next(err);
  }
});

router.get('/', (req, res, next) => {
  try {
    const db = getDb();
    const category = typeof req.query.category === 'string' ? req.query.category.trim() : '';
    const season = typeof req.query.season === 'string' ? req.query.season.trim() : '';
    const roomId = typeof req.query.room_id === 'string' ? parseId(req.query.room_id) : null;
    const filter = typeof req.query.filter === 'string' ? req.query.filter.trim() : '';

    const clauses: string[] = [];
    const params: Array<string | number> = [];

    if (category) {
      clauses.push('p.category = ?');
      params.push(category);
    }
    if (season) {
      clauses.push('(p.season = ? OR p.season = \'year_round\')');
      params.push(season);
    }
    if (roomId) {
      clauses.push('p.room_id = ?');
      params.push(roomId);
    }

    const where = clauses.length > 0 ? `WHERE ${clauses.join(' AND ')}` : '';
    const rows = db
      .prepare(`
        SELECT p.*, r.name AS room_name, pe.common_name AS target_pest_name
        FROM prevention_tasks p
        LEFT JOIN rooms r ON r.id = p.room_id
        LEFT JOIN pests pe ON pe.id = p.target_pest_id
        ${where}
        ORDER BY p.is_active DESC, p.due_date ASC, p.id DESC
      `)
      .all(...params) as Array<Record<string, unknown>>;

    let tasks = rows.map(mapTask);
    if (filter === 'overdue') tasks = tasks.filter((t) => t.is_overdue);
    if (filter === 'due_soon') tasks = tasks.filter((t) => t.is_due_soon);
    if (filter === 'active') tasks = tasks.filter((t) => t.is_active);
    if (filter === 'completed_once') tasks = tasks.filter((t) => !t.is_active);

    res.json(tasks);
  } catch (err) {
    next(err);
  }
});

router.post('/', (req, res, next) => {
  try {
    const data = taskCreateSchema.parse(req.body);
    const db = getDb();
    const result = db
      .prepare(`
        INSERT INTO prevention_tasks (
          room_id, target_pest_id, title, description, category, frequency, season, priority, due_date, is_active
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `)
      .run(
        data.room_id ?? null,
        data.target_pest_id ?? null,
        data.title,
        data.description,
        data.category,
        data.frequency,
        data.season,
        data.priority,
        data.due_date.slice(0, 10),
        data.is_active ? 1 : 0
      );

    const row = db
      .prepare(`
        SELECT p.*, r.name AS room_name, pe.common_name AS target_pest_name
        FROM prevention_tasks p
        LEFT JOIN rooms r ON r.id = p.room_id
        LEFT JOIN pests pe ON pe.id = p.target_pest_id
        WHERE p.id = ?
      `)
      .get(Number(result.lastInsertRowid)) as Record<string, unknown>;

    res.status(201).json(mapTask(row));
  } catch (err) {
    next(err);
  }
});

router.post('/:id/complete', (req, res, next) => {
  try {
    const id = parseId(req.params.id);
    if (!id) throw new HttpError(400, 'Invalid task ID');
    const { notes } = completeSchema.parse(req.body ?? {});

    const updated = withTransaction((db) => {
      const existing = db
        .prepare('SELECT * FROM prevention_tasks WHERE id = ?')
        .get(id) as Record<string, unknown> | undefined;
      if (!existing) throw new HttpError(404, 'Prevention task not found');

      const frequency = existing.frequency as PreventionFrequency;
      const nowIso = new Date().toISOString().slice(0, 10);
      const isActive = frequency === 'once' ? 0 : 1;
      const newDue = frequency === 'once' ? String(existing.due_date) : nextDueDate(frequency, String(existing.due_date));

      db.prepare(`
        UPDATE prevention_tasks
        SET due_date = ?, last_completed_at = ?, completed_count = completed_count + 1,
            is_active = ?, updated_at = datetime('now')
        WHERE id = ?
      `).run(newDue, nowIso, isActive, id);

      db.prepare('INSERT INTO prevention_logs (task_id, completed_at, notes) VALUES (?, ?, ?)').run(
        id,
        new Date().toISOString(),
        notes
      );

      return db
        .prepare(`
          SELECT p.*, r.name AS room_name, pe.common_name AS target_pest_name
          FROM prevention_tasks p
          LEFT JOIN rooms r ON r.id = p.room_id
          LEFT JOIN pests pe ON pe.id = p.target_pest_id
          WHERE p.id = ?
        `)
        .get(id) as Record<string, unknown>;
    });

    res.json(mapTask(updated));
  } catch (err) {
    next(err);
  }
});

router.put('/:id', (req, res, next) => {
  try {
    const id = parseId(req.params.id);
    if (!id) throw new HttpError(400, 'Invalid task ID');
    const data = taskUpdateSchema.parse(req.body);
    const db = getDb();
    const existing = db.prepare('SELECT * FROM prevention_tasks WHERE id = ?').get(id) as
      | {
          room_id: number | null;
          target_pest_id: number | null;
          title: string;
          description: string;
          category: string;
          frequency: string;
          season: string;
          priority: string;
          due_date: string;
          is_active: number;
        }
      | undefined;
    if (!existing) throw new HttpError(404, 'Prevention task not found');

    db.prepare(`
      UPDATE prevention_tasks
      SET room_id = ?, target_pest_id = ?, title = ?, description = ?, category = ?,
          frequency = ?, season = ?, priority = ?, due_date = ?, is_active = ?,
          updated_at = datetime('now')
      WHERE id = ?
    `).run(
      data.room_id !== undefined ? data.room_id : existing.room_id,
      data.target_pest_id !== undefined ? data.target_pest_id : existing.target_pest_id,
      data.title ?? existing.title,
      data.description ?? existing.description,
      data.category ?? existing.category,
      data.frequency ?? existing.frequency,
      data.season ?? existing.season,
      data.priority ?? existing.priority,
      data.due_date ? data.due_date.slice(0, 10) : existing.due_date,
      data.is_active !== undefined ? (data.is_active ? 1 : 0) : existing.is_active,
      id
    );

    const row = db
      .prepare(`
        SELECT p.*, r.name AS room_name, pe.common_name AS target_pest_name
        FROM prevention_tasks p
        LEFT JOIN rooms r ON r.id = p.room_id
        LEFT JOIN pests pe ON pe.id = p.target_pest_id
        WHERE p.id = ?
      `)
      .get(id) as Record<string, unknown>;

    res.json(mapTask(row));
  } catch (err) {
    next(err);
  }
});

router.delete('/:id', (req, res, next) => {
  try {
    const id = parseId(req.params.id);
    if (!id) throw new HttpError(400, 'Invalid task ID');
    const result = getDb().prepare('DELETE FROM prevention_tasks WHERE id = ?').run(id);
    if (result.changes === 0) throw new HttpError(404, 'Prevention task not found');
    res.status(204).send();
  } catch (err) {
    next(err);
  }
});

export default router;
