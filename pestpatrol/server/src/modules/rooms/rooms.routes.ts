import { Router } from 'express';
import { z } from 'zod';
import { getDb } from '../../db/connection.js';
import { HttpError } from '../../middleware/errorHandler.js';
import { parseId } from '../../utils/http.js';
import type { RiskLevel, Room } from '../../../../shared/types.js';

const router = Router();

const roomSchema = z.object({
  name: z.string().trim().min(2).max(60),
  floor: z.string().trim().min(1).max(40).default('Ground Floor'),
  zone_type: z.string().trim().min(1).max(40).default('Living'),
  notes: z.string().trim().max(400).optional().default(''),
});

export function riskLevelFromScore(score: number): RiskLevel {
  if (score >= 45) return 'critical';
  if (score >= 25) return 'high';
  if (score >= 10) return 'moderate';
  return 'low';
}

export function getRoomsWithStats(): Room[] {
  const db = getDb();
  const today = new Date().toISOString().slice(0, 10);

  const rows = db
    .prepare(`
      SELECT
        r.*,
        COALESCE((SELECT COUNT(*) FROM sightings s WHERE s.room_id = r.id AND s.status != 'resolved'), 0) AS open_sightings,
        COALESCE((SELECT SUM(CASE s.severity WHEN 'critical' THEN 25 WHEN 'high' THEN 15 WHEN 'moderate' THEN 8 ELSE 3 END)
                  FROM sightings s WHERE s.room_id = r.id AND s.status != 'resolved'), 0) AS sighting_points,
        COALESCE((SELECT COUNT(*) FROM treatments t WHERE t.room_id = r.id AND t.status IN ('planned', 'active')), 0) AS active_treatments,
        COALESCE((SELECT COUNT(*) FROM prevention_tasks p WHERE p.room_id = r.id AND p.is_active = 1), 0) AS pending_tasks,
        COALESCE((SELECT COUNT(*) FROM prevention_tasks p WHERE p.room_id = r.id AND p.is_active = 1 AND p.due_date < ?), 0) AS overdue_tasks
      FROM rooms r
      ORDER BY r.floor ASC, r.name ASC
    `)
    .all(today) as Array<Record<string, unknown>>;

  return rows.map((row) => {
    const overdueTasks = Number(row.overdue_tasks ?? 0);
    const riskScore = Number(row.sighting_points ?? 0) + overdueTasks * 6;
    return {
      id: Number(row.id),
      name: String(row.name),
      floor: String(row.floor),
      zone_type: String(row.zone_type),
      notes: String(row.notes ?? ''),
      created_at: String(row.created_at),
      open_sightings: Number(row.open_sightings ?? 0),
      active_treatments: Number(row.active_treatments ?? 0),
      pending_tasks: Number(row.pending_tasks ?? 0),
      overdue_tasks: overdueTasks,
      risk_score: riskScore,
      risk_level: riskLevelFromScore(riskScore),
    };
  });
}

router.get('/', (_req, res, next) => {
  try {
    res.json(getRoomsWithStats());
  } catch (err) {
    next(err);
  }
});

router.post('/', (req, res, next) => {
  try {
    const data = roomSchema.parse(req.body);
    const db = getDb();
    const result = db
      .prepare('INSERT INTO rooms (name, floor, zone_type, notes) VALUES (?, ?, ?, ?)')
      .run(data.name, data.floor, data.zone_type, data.notes);
    const room = getRoomsWithStats().find((r) => r.id === Number(result.lastInsertRowid));
    res.status(201).json(room);
  } catch (err) {
    next(err);
  }
});

router.put('/:id', (req, res, next) => {
  try {
    const id = parseId(req.params.id);
    if (!id) throw new HttpError(400, 'Invalid room ID');
    const data = roomSchema.partial().parse(req.body);
    const db = getDb();
    const existing = db.prepare('SELECT * FROM rooms WHERE id = ?').get(id) as
      | { name: string; floor: string; zone_type: string; notes: string }
      | undefined;
    if (!existing) throw new HttpError(404, 'Room not found');

    db.prepare('UPDATE rooms SET name = ?, floor = ?, zone_type = ?, notes = ? WHERE id = ?').run(
      data.name ?? existing.name,
      data.floor ?? existing.floor,
      data.zone_type ?? existing.zone_type,
      data.notes ?? existing.notes,
      id
    );
    const updated = getRoomsWithStats().find((r) => r.id === id);
    res.json(updated);
  } catch (err) {
    next(err);
  }
});

router.delete('/:id', (req, res, next) => {
  try {
    const id = parseId(req.params.id);
    if (!id) throw new HttpError(400, 'Invalid room ID');
    const result = getDb().prepare('DELETE FROM rooms WHERE id = ?').run(id);
    if (result.changes === 0) throw new HttpError(404, 'Room not found');
    res.status(204).send();
  } catch (err) {
    next(err);
  }
});

export default router;
