import { Router } from 'express';
import { z } from 'zod';
import { getDb } from '../../db/connection.js';
import { HttpError } from '../../middleware/errorHandler.js';
import { parseId } from '../../utils/http.js';
import type { Treatment } from '../../../../shared/types.js';

const router = Router();

const treatmentCreateSchema = z.object({
  pest_id: z.number().int().positive().nullable().optional(),
  room_id: z.number().int().positive().nullable().optional(),
  sighting_id: z.number().int().positive().nullable().optional(),
  name: z.string().trim().min(2).max(120),
  method: z.enum([
    'eco_natural',
    'trap_mechanical',
    'bait_gel',
    'spray_chemical',
    'exclusion_sealing',
    'professional',
  ]),
  product_name: z.string().trim().max(120).optional().default(''),
  active_ingredient: z.string().trim().max(120).optional().default(''),
  status: z.enum(['planned', 'active', 'completed', 'discontinued']).default('planned'),
  pet_safe: z.boolean().default(true),
  child_safe: z.boolean().default(true),
  cost: z.number().min(0).max(100000).default(0),
  applied_at: z.string().trim().nullable().optional(),
  follow_up_date: z.string().trim().nullable().optional(),
  effectiveness_rating: z.number().int().min(1).max(5).nullable().optional(),
  instructions: z.string().trim().max(1500).optional().default(''),
  outcome_notes: z.string().trim().max(1500).optional().default(''),
});

const treatmentUpdateSchema = treatmentCreateSchema.partial();

function getSafetyFlags(): { has_pets: boolean; has_children: boolean } {
  const row = getDb()
    .prepare('SELECT has_pets, has_children FROM settings WHERE id = 1')
    .get() as { has_pets: number; has_children: number } | undefined;
  return {
    has_pets: Boolean(row?.has_pets),
    has_children: Boolean(row?.has_children),
  };
}

function buildSafetyWarnings(
  petSafe: boolean,
  childSafe: boolean,
  flags: { has_pets: boolean; has_children: boolean }
): string[] {
  const warnings: string[] = [];
  if (flags.has_pets && !petSafe) {
    warnings.push('Caution: Not pet-safe — keep pets away until cleared or switch to enclosed/eco option.');
  }
  if (flags.has_children && !childSafe) {
    warnings.push('Caution: Not child-safe — store/apply out of reach of children.');
  }
  return warnings;
}

function mapTreatment(
  row: Record<string, unknown>,
  flags: { has_pets: boolean; has_children: boolean }
): Treatment {
  const petSafe = Boolean(row.pet_safe);
  const childSafe = Boolean(row.child_safe);
  return {
    id: Number(row.id),
    pest_id: row.pest_id !== null && row.pest_id !== undefined ? Number(row.pest_id) : null,
    pest_name: (row.pest_name as string | null) ?? null,
    room_id: row.room_id !== null && row.room_id !== undefined ? Number(row.room_id) : null,
    room_name: (row.room_name as string | null) ?? null,
    sighting_id: row.sighting_id !== null && row.sighting_id !== undefined ? Number(row.sighting_id) : null,
    sighting_title: (row.sighting_title as string | null) ?? null,
    name: String(row.name),
    method: row.method as Treatment['method'],
    product_name: String(row.product_name ?? ''),
    active_ingredient: String(row.active_ingredient ?? ''),
    status: row.status as Treatment['status'],
    pet_safe: petSafe,
    child_safe: childSafe,
    safety_warnings: buildSafetyWarnings(petSafe, childSafe, flags),
    cost: Number(row.cost ?? 0),
    applied_at: (row.applied_at as string | null) ?? null,
    follow_up_date: (row.follow_up_date as string | null) ?? null,
    effectiveness_rating:
      row.effectiveness_rating !== null && row.effectiveness_rating !== undefined
        ? Number(row.effectiveness_rating)
        : null,
    instructions: String(row.instructions ?? ''),
    outcome_notes: String(row.outcome_notes ?? ''),
    created_at: String(row.created_at),
    updated_at: String(row.updated_at),
  };
}

router.get('/', (req, res, next) => {
  try {
    const db = getDb();
    const status = typeof req.query.status === 'string' ? req.query.status.trim() : '';
    const method = typeof req.query.method === 'string' ? req.query.method.trim() : '';
    const roomId = typeof req.query.room_id === 'string' ? parseId(req.query.room_id) : null;

    const clauses: string[] = [];
    const params: Array<string | number> = [];
    if (status) {
      clauses.push('t.status = ?');
      params.push(status);
    }
    if (method) {
      clauses.push('t.method = ?');
      params.push(method);
    }
    if (roomId) {
      clauses.push('t.room_id = ?');
      params.push(roomId);
    }

    const where = clauses.length > 0 ? `WHERE ${clauses.join(' AND ')}` : '';
    const rows = db
      .prepare(`
        SELECT t.*, p.common_name AS pest_name, r.name AS room_name, s.title AS sighting_title
        FROM treatments t
        LEFT JOIN pests p ON p.id = t.pest_id
        LEFT JOIN rooms r ON r.id = t.room_id
        LEFT JOIN sightings s ON s.id = t.sighting_id
        ${where}
        ORDER BY
          CASE t.status WHEN 'active' THEN 1 WHEN 'planned' THEN 2 WHEN 'completed' THEN 3 ELSE 4 END,
          COALESCE(t.follow_up_date, t.applied_at, t.created_at) ASC
      `)
      .all(...params) as Array<Record<string, unknown>>;

    const flags = getSafetyFlags();
    res.json(rows.map((row) => mapTreatment(row, flags)));
  } catch (err) {
    next(err);
  }
});

router.post('/', (req, res, next) => {
  try {
    const data = treatmentCreateSchema.parse(req.body);
    const db = getDb();
    const appliedAt =
      data.applied_at !== undefined
        ? data.applied_at
        : data.status === 'active'
          ? new Date().toISOString().slice(0, 10)
          : null;

    const result = db
      .prepare(`
        INSERT INTO treatments (
          pest_id, room_id, sighting_id, name, method, product_name, active_ingredient,
          status, pet_safe, child_safe, cost, applied_at, follow_up_date,
          effectiveness_rating, instructions, outcome_notes
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `)
      .run(
        data.pest_id ?? null,
        data.room_id ?? null,
        data.sighting_id ?? null,
        data.name,
        data.method,
        data.product_name,
        data.active_ingredient,
        data.status,
        data.pet_safe ? 1 : 0,
        data.child_safe ? 1 : 0,
        data.cost,
        appliedAt,
        data.follow_up_date ?? null,
        data.effectiveness_rating ?? null,
        data.instructions,
        data.outcome_notes
      );

    // Automatically advance linked sighting status when treatment begins
    if (data.sighting_id && data.status === 'active') {
      db.prepare(`UPDATE sightings SET status = 'treating', updated_at = datetime('now') WHERE id = ? AND status IN ('open', 'investigating')`).run(
        data.sighting_id
      );
    }

    const row = db
      .prepare(`
        SELECT t.*, p.common_name AS pest_name, r.name AS room_name, s.title AS sighting_title
        FROM treatments t
        LEFT JOIN pests p ON p.id = t.pest_id
        LEFT JOIN rooms r ON r.id = t.room_id
        LEFT JOIN sightings s ON s.id = t.sighting_id
        WHERE t.id = ?
      `)
      .get(Number(result.lastInsertRowid)) as Record<string, unknown>;

    res.status(201).json(mapTreatment(row, getSafetyFlags()));
  } catch (err) {
    next(err);
  }
});

router.put('/:id', (req, res, next) => {
  try {
    const id = parseId(req.params.id);
    if (!id) throw new HttpError(400, 'Invalid treatment ID');
    const data = treatmentUpdateSchema.parse(req.body);
    const db = getDb();
    const existing = db.prepare('SELECT * FROM treatments WHERE id = ?').get(id) as
      | {
          pest_id: number | null;
          room_id: number | null;
          sighting_id: number | null;
          name: string;
          method: string;
          product_name: string;
          active_ingredient: string;
          status: string;
          pet_safe: number;
          child_safe: number;
          cost: number;
          applied_at: string | null;
          follow_up_date: string | null;
          effectiveness_rating: number | null;
          instructions: string;
          outcome_notes: string;
        }
      | undefined;
    if (!existing) throw new HttpError(404, 'Treatment not found');

    const nextStatus = data.status ?? existing.status;
    let nextAppliedAt =
      data.applied_at !== undefined ? data.applied_at : existing.applied_at;
    if (nextStatus === 'active' && !nextAppliedAt) {
      nextAppliedAt = new Date().toISOString().slice(0, 10);
    }

    db.prepare(`
      UPDATE treatments
      SET pest_id = ?, room_id = ?, sighting_id = ?, name = ?, method = ?, product_name = ?,
          active_ingredient = ?, status = ?, pet_safe = ?, child_safe = ?, cost = ?,
          applied_at = ?, follow_up_date = ?, effectiveness_rating = ?, instructions = ?,
          outcome_notes = ?, updated_at = datetime('now')
      WHERE id = ?
    `).run(
      data.pest_id !== undefined ? data.pest_id : existing.pest_id,
      data.room_id !== undefined ? data.room_id : existing.room_id,
      data.sighting_id !== undefined ? data.sighting_id : existing.sighting_id,
      data.name ?? existing.name,
      data.method ?? existing.method,
      data.product_name ?? existing.product_name,
      data.active_ingredient ?? existing.active_ingredient,
      nextStatus,
      data.pet_safe !== undefined ? (data.pet_safe ? 1 : 0) : existing.pet_safe,
      data.child_safe !== undefined ? (data.child_safe ? 1 : 0) : existing.child_safe,
      data.cost !== undefined ? data.cost : existing.cost,
      nextAppliedAt,
      data.follow_up_date !== undefined ? data.follow_up_date : existing.follow_up_date,
      data.effectiveness_rating !== undefined ? data.effectiveness_rating : existing.effectiveness_rating,
      data.instructions ?? existing.instructions,
      data.outcome_notes ?? existing.outcome_notes,
      id
    );

    const row = db
      .prepare(`
        SELECT t.*, p.common_name AS pest_name, r.name AS room_name, s.title AS sighting_title
        FROM treatments t
        LEFT JOIN pests p ON p.id = t.pest_id
        LEFT JOIN rooms r ON r.id = t.room_id
        LEFT JOIN sightings s ON s.id = t.sighting_id
        WHERE t.id = ?
      `)
      .get(id) as Record<string, unknown>;

    res.json(mapTreatment(row, getSafetyFlags()));
  } catch (err) {
    next(err);
  }
});

router.delete('/:id', (req, res, next) => {
  try {
    const id = parseId(req.params.id);
    if (!id) throw new HttpError(400, 'Invalid treatment ID');
    const result = getDb().prepare('DELETE FROM treatments WHERE id = ?').run(id);
    if (result.changes === 0) throw new HttpError(404, 'Treatment not found');
    res.status(204).send();
  } catch (err) {
    next(err);
  }
});

export default router;
