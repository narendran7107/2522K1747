import { Router } from 'express';
import { z } from 'zod';
import { getDb } from '../../db/connection.js';
import { seedDatabase } from '../../db/seed.js';
import type { HouseholdSettings } from '../../../../shared/types.js';

const router = Router();

const settingsSchema = z.object({
  home_name: z.string().trim().min(2).max(100),
  home_type: z.string().trim().min(2).max(60),
  climate_zone: z.string().trim().min(2).max(60),
  square_feet: z.number().int().min(100).max(100000),
  has_pets: z.boolean(),
  has_children: z.boolean(),
  currency: z.enum(['USD', 'EUR', 'GBP', 'CAD', 'AUD', 'INR']),
});

function mapSettings(row: Record<string, unknown>): HouseholdSettings {
  return {
    id: Number(row.id),
    home_name: String(row.home_name),
    home_type: String(row.home_type),
    climate_zone: String(row.climate_zone),
    square_feet: Number(row.square_feet),
    has_pets: Boolean(row.has_pets),
    has_children: Boolean(row.has_children),
    currency: String(row.currency),
    updated_at: String(row.updated_at),
  };
}

router.get('/', (_req, res, next) => {
  try {
    const row = getDb().prepare('SELECT * FROM settings WHERE id = 1').get() as Record<string, unknown>;
    res.json(mapSettings(row));
  } catch (err) {
    next(err);
  }
});

router.put('/', (req, res, next) => {
  try {
    const data = settingsSchema.partial().parse(req.body);
    const db = getDb();
    const existing = db.prepare('SELECT * FROM settings WHERE id = 1').get() as {
      home_name: string;
      home_type: string;
      climate_zone: string;
      square_feet: number;
      has_pets: number;
      has_children: number;
      currency: string;
    };

    db.prepare(`
      UPDATE settings
      SET home_name = ?, home_type = ?, climate_zone = ?, square_feet = ?,
          has_pets = ?, has_children = ?, currency = ?, updated_at = datetime('now')
      WHERE id = 1
    `).run(
      data.home_name ?? existing.home_name,
      data.home_type ?? existing.home_type,
      data.climate_zone ?? existing.climate_zone,
      data.square_feet ?? existing.square_feet,
      data.has_pets !== undefined ? (data.has_pets ? 1 : 0) : existing.has_pets,
      data.has_children !== undefined ? (data.has_children ? 1 : 0) : existing.has_children,
      data.currency ?? existing.currency
    );

    const updated = db.prepare('SELECT * FROM settings WHERE id = 1').get() as Record<string, unknown>;
    res.json(mapSettings(updated));
  } catch (err) {
    next(err);
  }
});

router.get('/export/json', (_req, res, next) => {
  try {
    const db = getDb();
    const payload = {
      exported_at: new Date().toISOString(),
      app: 'PestPatrol',
      settings: db.prepare('SELECT * FROM settings WHERE id = 1').get(),
      rooms: db.prepare('SELECT * FROM rooms ORDER BY id').all(),
      pests: db.prepare('SELECT * FROM pests ORDER BY id').all(),
      sightings: db.prepare('SELECT * FROM sightings ORDER BY id').all(),
      treatments: db.prepare('SELECT * FROM treatments ORDER BY id').all(),
      prevention_tasks: db.prepare('SELECT * FROM prevention_tasks ORDER BY id').all(),
      prevention_logs: db.prepare('SELECT * FROM prevention_logs ORDER BY id').all(),
    };
    res.setHeader('Content-Type', 'application/json');
    res.setHeader('Content-Disposition', 'attachment; filename="pestpatrol-backup.json"');
    res.send(JSON.stringify(payload, null, 2));
  } catch (err) {
    next(err);
  }
});

router.post('/reset', (_req, res, next) => {
  try {
    seedDatabase(getDb(), true);
    res.json({ ok: true, message: 'Database reset and demo data restored.' });
  } catch (err) {
    next(err);
  }
});

export default router;
