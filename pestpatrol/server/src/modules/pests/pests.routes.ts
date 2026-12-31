import { Router } from 'express';
import { z } from 'zod';
import { getDb } from '../../db/connection.js';
import { HttpError } from '../../middleware/errorHandler.js';
import { parseId, parseJsonArray, slugify } from '../../utils/http.js';
import type { IdentifyQuery, IdentifyResult, Pest } from '../../../../shared/types.js';

const router = Router();

const pestCreateSchema = z.object({
  common_name: z.string().trim().min(2).max(80),
  scientific_name: z.string().trim().max(120).optional().default(''),
  category: z.enum(['insect', 'rodent', 'arachnid', 'wood_destroying', 'pantry', 'flying']),
  risk_level: z.enum(['low', 'moderate', 'high', 'critical']),
  description: z.string().trim().min(10).max(1200),
  body_type: z.string().trim().min(1).max(60).default('other'),
  size_mm_min: z.number().min(0.1).max(500).default(2),
  size_mm_max: z.number().min(0.1).max(500).default(10),
  size_label: z.string().trim().max(60).optional(),
  colors: z.array(z.string().trim().min(1)).default([]),
  has_wings: z.boolean().default(false),
  legs_label: z.string().trim().max(40).default('6 legs'),
  active_time: z.array(z.string().trim().min(1)).default(['night']),
  common_locations: z.array(z.string().trim().min(1)).default([]),
  signs: z.array(z.string().trim().min(1)).default([]),
  damage_summary: z.string().trim().max(600).default(''),
  health_risks: z.string().trim().max(600).default(''),
  diy_treatments: z.array(z.string().trim().min(1)).default([]),
  prevention_tips: z.array(z.string().trim().min(1)).default([]),
  when_to_call_pro: z.string().trim().max(400).default(''),
});

const identifySchema = z.object({
  body_type: z.string().optional(),
  size_band: z.enum(['tiny', 'small', 'medium', 'large']).optional(),
  color: z.string().optional(),
  has_wings: z.boolean().nullable().optional(),
  active_time: z.string().optional(),
  location: z.string().optional(),
  signs: z.array(z.string()).optional(),
});

function mapPestRow(row: Record<string, unknown>): Pest {
  return {
    id: Number(row.id),
    slug: String(row.slug),
    common_name: String(row.common_name),
    scientific_name: String(row.scientific_name ?? ''),
    category: row.category as Pest['category'],
    risk_level: row.risk_level as Pest['risk_level'],
    description: String(row.description),
    body_type: String(row.body_type),
    size_mm_min: Number(row.size_mm_min),
    size_mm_max: Number(row.size_mm_max),
    size_label: String(row.size_label),
    colors: parseJsonArray<string>(row.colors_json),
    has_wings: Boolean(row.has_wings),
    legs_label: String(row.legs_label ?? '6 legs'),
    active_time: parseJsonArray<string>(row.active_time_json),
    common_locations: parseJsonArray<string>(row.common_locations_json),
    signs: parseJsonArray<string>(row.signs_json),
    damage_summary: String(row.damage_summary ?? ''),
    health_risks: String(row.health_risks ?? ''),
    diy_treatments: parseJsonArray<string>(row.diy_treatments_json),
    prevention_tips: parseJsonArray<string>(row.prevention_tips_json),
    when_to_call_pro: String(row.when_to_call_pro ?? ''),
    is_custom: Boolean(row.is_custom),
    created_at: String(row.created_at),
  };
}

function sizeBandMatches(band: NonNullable<IdentifyQuery['size_band']>, min: number, max: number): boolean {
  if (band === 'tiny') return min <= 4.5;
  if (band === 'small') return max >= 3 && min <= 12;
  if (band === 'medium') return max >= 9 && min <= 25;
  return max >= 25;
}

function scorePest(pest: Pest, query: IdentifyQuery): IdentifyResult {
  let score = 0;
  let maxScore = 0;
  const matched: string[] = [];
  const missing: string[] = [];

  if (query.body_type) {
    maxScore += 30;
    if (pest.body_type === query.body_type) {
      score += 30;
      matched.push('Body shape');
    } else {
      missing.push('Body shape');
    }
  }

  if (query.size_band) {
    maxScore += 18;
    if (sizeBandMatches(query.size_band, pest.size_mm_min, pest.size_mm_max)) {
      score += 18;
      matched.push('Size range');
    } else {
      missing.push('Size range');
    }
  }

  if (query.color) {
    maxScore += 14;
    if (pest.colors.includes(query.color)) {
      score += 14;
      matched.push(`Color (${query.color})`);
    } else {
      missing.push(`Color (${query.color})`);
    }
  }

  if (query.has_wings !== undefined && query.has_wings !== null) {
    maxScore += 16;
    if (pest.has_wings === query.has_wings) {
      score += 16;
      matched.push(query.has_wings ? 'Has wings' : 'Wingless');
    } else {
      missing.push(query.has_wings ? 'Has wings' : 'Wingless');
    }
  }

  if (query.active_time) {
    maxScore += 8;
    if (pest.active_time.includes(query.active_time)) {
      score += 8;
      matched.push(`Active at ${query.active_time}`);
    } else {
      missing.push(`Active at ${query.active_time}`);
    }
  }

  if (query.location) {
    maxScore += 16;
    if (pest.common_locations.includes(query.location)) {
      score += 16;
      matched.push(`Found in ${query.location.replace(/_/g, ' ')}`);
    } else {
      missing.push(`Found in ${query.location.replace(/_/g, ' ')}`);
    }
  }

  if (query.signs && query.signs.length > 0) {
    const weightPerSign = 10;
    for (const sign of query.signs) {
      maxScore += weightPerSign;
      if (pest.signs.includes(sign)) {
        score += weightPerSign;
        matched.push(`Sign: ${sign.replace(/_/g, ' ')}`);
      } else {
        missing.push(`Sign: ${sign.replace(/_/g, ' ')}`);
      }
    }
  }

  const confidence = maxScore > 0 ? Math.round((score / maxScore) * 100) : 50;
  return { pest, score, confidence, matched_traits: matched, missing_traits: missing };
}

router.get('/', (req, res, next) => {
  try {
    const db = getDb();
    const search = typeof req.query.search === 'string' ? req.query.search.trim().toLowerCase() : '';
    const category = typeof req.query.category === 'string' ? req.query.category.trim() : '';
    const risk = typeof req.query.risk === 'string' ? req.query.risk.trim() : '';

    const clauses: string[] = [];
    const params: string[] = [];

    if (search) {
      clauses.push('(LOWER(common_name) LIKE ? OR LOWER(scientific_name) LIKE ? OR LOWER(description) LIKE ? OR LOWER(signs_json) LIKE ?)');
      const like = `%${search}%`;
      params.push(like, like, like, like);
    }
    if (category) {
      clauses.push('category = ?');
      params.push(category);
    }
    if (risk) {
      clauses.push('risk_level = ?');
      params.push(risk);
    }

    const where = clauses.length > 0 ? `WHERE ${clauses.join(' AND ')}` : '';
    const rows = db
      .prepare(`SELECT * FROM pests ${where} ORDER BY CASE risk_level WHEN 'critical' THEN 1 WHEN 'high' THEN 2 WHEN 'moderate' THEN 3 ELSE 4 END, common_name ASC`)
      .all(...params) as Array<Record<string, unknown>>;

    res.json(rows.map(mapPestRow));
  } catch (err) {
    next(err);
  }
});

router.post('/identify', (req, res, next) => {
  try {
    const query = identifySchema.parse(req.body);
    const db = getDb();
    const rows = db.prepare('SELECT * FROM pests ORDER BY common_name ASC').all() as Array<Record<string, unknown>>;
    const pests = rows.map(mapPestRow);

    const results = pests
      .map((pest) => scorePest(pest, query))
      .sort((a, b) => b.confidence - a.confidence || b.score - a.score || a.pest.common_name.localeCompare(b.pest.common_name))
      .slice(0, 6);

    res.json({
      query,
      total_evaluated: pests.length,
      matches: results,
    });
  } catch (err) {
    next(err);
  }
});

router.get('/:id', (req, res, next) => {
  try {
    const id = parseId(req.params.id);
    if (!id) throw new HttpError(400, 'Invalid pest ID');
    const row = getDb().prepare('SELECT * FROM pests WHERE id = ?').get(id) as Record<string, unknown> | undefined;
    if (!row) throw new HttpError(404, 'Pest not found');
    res.json(mapPestRow(row));
  } catch (err) {
    next(err);
  }
});

router.post('/', (req, res, next) => {
  try {
    const data = pestCreateSchema.parse(req.body);
    const db = getDb();
    const baseSlug = slugify(data.common_name) || `custom-pest-${Date.now()}`;
    const existing = db.prepare('SELECT id FROM pests WHERE slug = ?').get(baseSlug);
    const slug = existing ? `${baseSlug}-${Date.now().toString().slice(-4)}` : baseSlug;
    const sizeLabel =
      data.size_label?.trim() || `${data.size_mm_min}–${data.size_mm_max} mm`;

    const result = db
      .prepare(`
        INSERT INTO pests (
          slug, common_name, scientific_name, category, risk_level, description,
          body_type, size_mm_min, size_mm_max, size_label, colors_json, has_wings,
          legs_label, active_time_json, common_locations_json, signs_json,
          damage_summary, health_risks, diy_treatments_json, prevention_tips_json,
          when_to_call_pro, is_custom
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1)
      `)
      .run(
        slug,
        data.common_name,
        data.scientific_name,
        data.category,
        data.risk_level,
        data.description,
        data.body_type,
        data.size_mm_min,
        Math.max(data.size_mm_min, data.size_mm_max),
        sizeLabel,
        JSON.stringify(data.colors),
        data.has_wings ? 1 : 0,
        data.legs_label,
        JSON.stringify(data.active_time),
        JSON.stringify(data.common_locations),
        JSON.stringify(data.signs),
        data.damage_summary,
        data.health_risks,
        JSON.stringify(data.diy_treatments),
        JSON.stringify(data.prevention_tips),
        data.when_to_call_pro
      );

    const created = db
      .prepare('SELECT * FROM pests WHERE id = ?')
      .get(Number(result.lastInsertRowid)) as Record<string, unknown>;
    res.status(201).json(mapPestRow(created));
  } catch (err) {
    next(err);
  }
});

router.delete('/:id', (req, res, next) => {
  try {
    const id = parseId(req.params.id);
    if (!id) throw new HttpError(400, 'Invalid pest ID');
    const db = getDb();
    const existing = db.prepare('SELECT is_custom FROM pests WHERE id = ?').get(id) as { is_custom: number } | undefined;
    if (!existing) throw new HttpError(404, 'Pest not found');
    if (!existing.is_custom) {
      throw new HttpError(400, 'Built-in encyclopedia entries cannot be deleted.');
    }
    db.prepare('DELETE FROM pests WHERE id = ?').run(id);
    res.status(204).send();
  } catch (err) {
    next(err);
  }
});

export default router;
