import fs from 'node:fs';
import path from 'node:path';
import { Router } from 'express';
import { z } from 'zod';
import { config } from '../../config.js';
import { getDb } from '../../db/connection.js';
import { HttpError } from '../../middleware/errorHandler.js';
import { uploadSightingPhoto } from '../../middleware/upload.js';
import { csvCell, parseId } from '../../utils/http.js';
import type { Sighting } from '../../../../shared/types.js';

const router = Router();

const sightingCreateSchema = z.object({
  pest_id: z.number().int().positive().nullable().optional(),
  room_id: z.number().int().positive().nullable().optional(),
  title: z.string().trim().min(2).max(120),
  severity: z.enum(['low', 'moderate', 'high', 'critical']).default('moderate'),
  status: z.enum(['open', 'investigating', 'treating', 'resolved']).default('open'),
  quantity: z.number().int().min(1).max(9999).default(1),
  exact_spot: z.string().trim().max(200).optional().default(''),
  notes: z.string().trim().max(1500).optional().default(''),
  photo_path: z.string().trim().max(300).nullable().optional(),
  spotted_at: z.string().trim().min(4).optional(),
});

const sightingUpdateSchema = sightingCreateSchema.partial();

function mapSighting(row: Record<string, unknown>): Sighting {
  return {
    id: Number(row.id),
    pest_id: row.pest_id !== null && row.pest_id !== undefined ? Number(row.pest_id) : null,
    pest_name: (row.pest_name as string | null) ?? null,
    pest_category: (row.pest_category as Sighting['pest_category']) ?? null,
    room_id: row.room_id !== null && row.room_id !== undefined ? Number(row.room_id) : null,
    room_name: (row.room_name as string | null) ?? null,
    title: String(row.title),
    severity: row.severity as Sighting['severity'],
    status: row.status as Sighting['status'],
    quantity: Number(row.quantity),
    exact_spot: String(row.exact_spot ?? ''),
    notes: String(row.notes ?? ''),
    photo_path: (row.photo_path as string | null) ?? null,
    spotted_at: String(row.spotted_at),
    resolved_at: (row.resolved_at as string | null) ?? null,
    created_at: String(row.created_at),
    updated_at: String(row.updated_at),
  };
}

function querySightings(filters: {
  search?: string;
  status?: string;
  severity?: string;
  room_id?: string;
  pest_id?: string;
}): Sighting[] {
  const db = getDb();
  const clauses: string[] = [];
  const params: Array<string | number> = [];

  if (filters.search) {
    const like = `%${filters.search.toLowerCase()}%`;
    clauses.push('(LOWER(s.title) LIKE ? OR LOWER(s.exact_spot) LIKE ? OR LOWER(s.notes) LIKE ? OR LOWER(COALESCE(p.common_name, \'\')) LIKE ? OR LOWER(COALESCE(r.name, \'\')) LIKE ?)');
    params.push(like, like, like, like, like);
  }
  if (filters.status) {
    clauses.push('s.status = ?');
    params.push(filters.status);
  }
  if (filters.severity) {
    clauses.push('s.severity = ?');
    params.push(filters.severity);
  }
  if (filters.room_id) {
    const rid = parseId(filters.room_id);
    if (rid) {
      clauses.push('s.room_id = ?');
      params.push(rid);
    }
  }
  if (filters.pest_id) {
    const pid = parseId(filters.pest_id);
    if (pid) {
      clauses.push('s.pest_id = ?');
      params.push(pid);
    }
  }

  const where = clauses.length > 0 ? `WHERE ${clauses.join(' AND ')}` : '';
  const rows = db
    .prepare(`
      SELECT
        s.*,
        p.common_name AS pest_name,
        p.category AS pest_category,
        r.name AS room_name
      FROM sightings s
      LEFT JOIN pests p ON p.id = s.pest_id
      LEFT JOIN rooms r ON r.id = s.room_id
      ${where}
      ORDER BY s.spotted_at DESC, s.id DESC
    `)
    .all(...params) as Array<Record<string, unknown>>;

  return rows.map(mapSighting);
}

router.get('/export/csv', (req, res, next) => {
  try {
    const rows = querySightings({
      search: typeof req.query.search === 'string' ? req.query.search.trim() : undefined,
      status: typeof req.query.status === 'string' ? req.query.status.trim() : undefined,
      severity: typeof req.query.severity === 'string' ? req.query.severity.trim() : undefined,
      room_id: typeof req.query.room_id === 'string' ? req.query.room_id.trim() : undefined,
      pest_id: typeof req.query.pest_id === 'string' ? req.query.pest_id.trim() : undefined,
    });

    const header = [
      'ID',
      'Title',
      'Pest',
      'Room',
      'Severity',
      'Status',
      'Quantity',
      'Exact Spot',
      'Spotted At',
      'Resolved At',
      'Notes',
    ].join(',');

    const lines = rows.map((s) =>
      [
        s.id,
        s.title,
        s.pest_name ?? 'Unidentified',
        s.room_name ?? 'Unassigned',
        s.severity,
        s.status,
        s.quantity,
        s.exact_spot,
        s.spotted_at,
        s.resolved_at ?? '',
        s.notes,
      ]
        .map(csvCell)
        .join(',')
    );

    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader('Content-Disposition', 'attachment; filename="pestpatrol-sightings.csv"');
    res.send([header, ...lines].join('\r\n'));
  } catch (err) {
    next(err);
  }
});

router.post('/upload-photo', uploadSightingPhoto.single('photo'), (req, res, next) => {
  try {
    if (!req.file) {
      throw new HttpError(400, 'Please select an image file to upload.');
    }
    res.status(201).json({ photo_path: `/uploads/${req.file.filename}` });
  } catch (err) {
    next(err);
  }
});

router.get('/', (req, res, next) => {
  try {
    const sightings = querySightings({
      search: typeof req.query.search === 'string' ? req.query.search.trim() : undefined,
      status: typeof req.query.status === 'string' ? req.query.status.trim() : undefined,
      severity: typeof req.query.severity === 'string' ? req.query.severity.trim() : undefined,
      room_id: typeof req.query.room_id === 'string' ? req.query.room_id.trim() : undefined,
      pest_id: typeof req.query.pest_id === 'string' ? req.query.pest_id.trim() : undefined,
    });
    res.json(sightings);
  } catch (err) {
    next(err);
  }
});

router.get('/:id', (req, res, next) => {
  try {
    const id = parseId(req.params.id);
    if (!id) throw new HttpError(400, 'Invalid sighting ID');
    const row = getDb()
      .prepare(`
        SELECT s.*, p.common_name AS pest_name, p.category AS pest_category, r.name AS room_name
        FROM sightings s
        LEFT JOIN pests p ON p.id = s.pest_id
        LEFT JOIN rooms r ON r.id = s.room_id
        WHERE s.id = ?
      `)
      .get(id) as Record<string, unknown> | undefined;
    if (!row) throw new HttpError(404, 'Sighting not found');
    res.json(mapSighting(row));
  } catch (err) {
    next(err);
  }
});

router.post('/', (req, res, next) => {
  try {
    const data = sightingCreateSchema.parse(req.body);
    const db = getDb();
    const spottedAt = data.spotted_at ?? new Date().toISOString();
    const resolvedAt = data.status === 'resolved' ? new Date().toISOString() : null;

    const result = db
      .prepare(`
        INSERT INTO sightings (
          pest_id, room_id, title, severity, status, quantity, exact_spot, notes, photo_path, spotted_at, resolved_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `)
      .run(
        data.pest_id ?? null,
        data.room_id ?? null,
        data.title,
        data.severity,
        data.status,
        data.quantity,
        data.exact_spot,
        data.notes,
        data.photo_path ?? null,
        spottedAt,
        resolvedAt
      );

    const row = db
      .prepare(`
        SELECT s.*, p.common_name AS pest_name, p.category AS pest_category, r.name AS room_name
        FROM sightings s
        LEFT JOIN pests p ON p.id = s.pest_id
        LEFT JOIN rooms r ON r.id = s.room_id
        WHERE s.id = ?
      `)
      .get(Number(result.lastInsertRowid)) as Record<string, unknown>;

    res.status(201).json(mapSighting(row));
  } catch (err) {
    next(err);
  }
});

router.put('/:id', (req, res, next) => {
  try {
    const id = parseId(req.params.id);
    if (!id) throw new HttpError(400, 'Invalid sighting ID');
    const data = sightingUpdateSchema.parse(req.body);
    const db = getDb();
    const existing = db.prepare('SELECT * FROM sightings WHERE id = ?').get(id) as
      | {
          pest_id: number | null;
          room_id: number | null;
          title: string;
          severity: string;
          status: string;
          quantity: number;
          exact_spot: string;
          notes: string;
          photo_path: string | null;
          spotted_at: string;
          resolved_at: string | null;
        }
      | undefined;
    if (!existing) throw new HttpError(404, 'Sighting not found');

    const nextStatus = data.status ?? existing.status;
    let resolvedAt = existing.resolved_at;
    if (nextStatus === 'resolved' && !resolvedAt) {
      resolvedAt = new Date().toISOString();
    } else if (nextStatus !== 'resolved') {
      resolvedAt = null;
    }

    db.prepare(`
      UPDATE sightings
      SET pest_id = ?, room_id = ?, title = ?, severity = ?, status = ?, quantity = ?,
          exact_spot = ?, notes = ?, photo_path = ?, spotted_at = ?, resolved_at = ?,
          updated_at = datetime('now')
      WHERE id = ?
    `).run(
      data.pest_id !== undefined ? data.pest_id : existing.pest_id,
      data.room_id !== undefined ? data.room_id : existing.room_id,
      data.title ?? existing.title,
      data.severity ?? existing.severity,
      nextStatus,
      data.quantity ?? existing.quantity,
      data.exact_spot ?? existing.exact_spot,
      data.notes ?? existing.notes,
      data.photo_path !== undefined ? data.photo_path : existing.photo_path,
      data.spotted_at ?? existing.spotted_at,
      resolvedAt,
      id
    );

    const row = db
      .prepare(`
        SELECT s.*, p.common_name AS pest_name, p.category AS pest_category, r.name AS room_name
        FROM sightings s
        LEFT JOIN pests p ON p.id = s.pest_id
        LEFT JOIN rooms r ON r.id = s.room_id
        WHERE s.id = ?
      `)
      .get(id) as Record<string, unknown>;

    res.json(mapSighting(row));
  } catch (err) {
    next(err);
  }
});

router.delete('/:id', (req, res, next) => {
  try {
    const id = parseId(req.params.id);
    if (!id) throw new HttpError(400, 'Invalid sighting ID');
    const db = getDb();
    const existing = db.prepare('SELECT photo_path FROM sightings WHERE id = ?').get(id) as { photo_path: string | null } | undefined;
    if (!existing) throw new HttpError(404, 'Sighting not found');

    if (existing.photo_path && existing.photo_path.startsWith('/uploads/')) {
      const filename = path.basename(existing.photo_path);
      const fullPath = path.join(config.uploadDir, filename);
      if (fs.existsSync(fullPath)) {
        fs.unlinkSync(fullPath);
      }
    }

    db.prepare('DELETE FROM sightings WHERE id = ?').run(id);
    res.status(204).send();
  } catch (err) {
    next(err);
  }
});

export default router;
