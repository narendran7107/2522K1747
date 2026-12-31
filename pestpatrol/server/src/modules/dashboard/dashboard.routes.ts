import { Router } from 'express';
import { getDb } from '../../db/connection.js';
import { getRoomsWithStats } from '../rooms/rooms.routes.js';
import type { DashboardSummary, PreventionTask, Sighting, Treatment } from '../../../../shared/types.js';

const router = Router();

function monthKey(date: Date): string {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
}

function monthLabel(key: string): string {
  const [y, m] = key.split('-').map(Number);
  return new Date(y, m - 1, 1).toLocaleString('en-US', { month: 'short' });
}

router.get('/', (_req, res, next) => {
  try {
    const db = getDb();
    const today = new Date().toISOString().slice(0, 10);
    const soonDate = new Date();
    soonDate.setDate(soonDate.getDate() + 7);
    const soonStr = soonDate.toISOString().slice(0, 10);

    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
    const thirtyDaysAgoIso = thirtyDaysAgo.toISOString();

    const openSightingsRows = db
      .prepare(`SELECT severity FROM sightings WHERE status != 'resolved'`)
      .all() as Array<{ severity: string }>;

    const openSightings = openSightingsRows.length;
    const criticalSightings = openSightingsRows.filter((s) => s.severity === 'critical' || s.severity === 'high').length;
    const severityPenalty = openSightingsRows.reduce((sum, s) => {
      if (s.severity === 'critical') return sum + 14;
      if (s.severity === 'high') return sum + 9;
      if (s.severity === 'moderate') return sum + 5;
      return sum + 2;
    }, 0);

    const activeTreatmentsRow = db
      .prepare(`SELECT COUNT(*) as cnt FROM treatments WHERE status IN ('active', 'planned')`)
      .get() as { cnt: number };
    const totalSpendRow = db
      .prepare(`SELECT COALESCE(SUM(cost), 0) as total FROM treatments`)
      .get() as { total: number };

    const overdueRow = db
      .prepare(`SELECT COUNT(*) as cnt FROM prevention_tasks WHERE is_active = 1 AND due_date < ?`)
      .get(today) as { cnt: number };
    const dueSoonRow = db
      .prepare(`SELECT COUNT(*) as cnt FROM prevention_tasks WHERE is_active = 1 AND due_date >= ? AND due_date <= ?`)
      .get(today, soonStr) as { cnt: number };
    const completedLogsRow = db
      .prepare(`SELECT COUNT(*) as cnt FROM prevention_logs WHERE completed_at >= ?`)
      .get(thirtyDaysAgoIso) as { cnt: number };

    const overdueCount = Number(overdueRow.cnt);
    const protectionScore = Math.max(
      12,
      Math.min(100, 100 - severityPenalty - overdueCount * 4 + Math.min(8, Number(completedLogsRow.cnt) * 2))
    );

    const scoreLabel =
      protectionScore >= 85
        ? 'Well Protected'
        : protectionScore >= 68
          ? 'Monitor Closely'
          : protectionScore >= 45
            ? 'Action Needed'
            : 'High Alert';

    // Monthly trend (last 6 months)
    const months: string[] = [];
    for (let i = 5; i >= 0; i--) {
      const d = new Date();
      d.setDate(1);
      d.setMonth(d.getMonth() - i);
      months.push(monthKey(d));
    }

    const sightingDates = db
      .prepare('SELECT spotted_at, resolved_at FROM sightings')
      .all() as Array<{ spotted_at: string; resolved_at: string | null }>;
    const treatmentDates = db
      .prepare('SELECT applied_at, created_at FROM treatments')
      .all() as Array<{ applied_at: string | null; created_at: string }>;

    const monthlyTrend = months.map((key) => ({
      month: monthLabel(key),
      sightings: sightingDates.filter((s) => s.spotted_at.slice(0, 7) === key).length,
      resolved: sightingDates.filter((s) => s.resolved_at?.slice(0, 7) === key).length,
      treatments: treatmentDates.filter((t) => (t.applied_at ?? t.created_at).slice(0, 7) === key).length,
    }));

    const categoryRows = db
      .prepare(`
        SELECT COALESCE(p.category, 'unidentified') AS category, COUNT(*) AS count
        FROM sightings s
        LEFT JOIN pests p ON p.id = s.pest_id
        GROUP BY category
        ORDER BY count DESC
      `)
      .all() as Array<{ category: string; count: number }>;

    const rooms = getRoomsWithStats();
    const hotspots = rooms
      .filter((r) => (r.risk_score ?? 0) > 0 || (r.open_sightings ?? 0) > 0)
      .sort((a, b) => (b.risk_score ?? 0) - (a.risk_score ?? 0))
      .slice(0, 5)
      .map((r) => ({
        room_id: r.id,
        room_name: r.name,
        floor: r.floor,
        open_sightings: r.open_sightings ?? 0,
        active_treatments: r.active_treatments ?? 0,
        risk_score: r.risk_score ?? 0,
        risk_level: r.risk_level ?? 'low',
      }));

    const recentSightingsRaw = db
      .prepare(`
        SELECT s.*, p.common_name AS pest_name, p.category AS pest_category, r.name AS room_name
        FROM sightings s
        LEFT JOIN pests p ON p.id = s.pest_id
        LEFT JOIN rooms r ON r.id = s.room_id
        ORDER BY s.spotted_at DESC, s.id DESC
        LIMIT 5
      `)
      .all() as Array<Record<string, unknown>>;

    const recentSightings: Sighting[] = recentSightingsRaw.map((row) => ({
      id: Number(row.id),
      pest_id: row.pest_id !== null ? Number(row.pest_id) : null,
      pest_name: (row.pest_name as string | null) ?? null,
      pest_category: (row.pest_category as Sighting['pest_category']) ?? null,
      room_id: row.room_id !== null ? Number(row.room_id) : null,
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
    }));

    const urgentTasksRaw = db
      .prepare(`
        SELECT p.*, r.name AS room_name, pe.common_name AS target_pest_name
        FROM prevention_tasks p
        LEFT JOIN rooms r ON r.id = p.room_id
        LEFT JOIN pests pe ON pe.id = p.target_pest_id
        WHERE p.is_active = 1
        ORDER BY p.due_date ASC
        LIMIT 5
      `)
      .all() as Array<Record<string, unknown>>;

    const urgentTasks: PreventionTask[] = urgentTasksRaw.map((row) => {
      const dueDate = String(row.due_date).slice(0, 10);
      return {
        id: Number(row.id),
        room_id: row.room_id !== null ? Number(row.room_id) : null,
        room_name: (row.room_name as string | null) ?? null,
        target_pest_id: row.target_pest_id !== null ? Number(row.target_pest_id) : null,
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
        is_active: Boolean(row.is_active),
        is_overdue: dueDate < today,
        is_due_soon: dueDate >= today && dueDate <= soonStr,
        created_at: String(row.created_at),
        updated_at: String(row.updated_at),
      };
    });

    const settingsRow = db.prepare('SELECT has_pets, has_children FROM settings WHERE id = 1').get() as {
      has_pets: number;
      has_children: number;
    };

    const activeTreatmentsRaw = db
      .prepare(`
        SELECT t.*, p.common_name AS pest_name, r.name AS room_name, s.title AS sighting_title
        FROM treatments t
        LEFT JOIN pests p ON p.id = t.pest_id
        LEFT JOIN rooms r ON r.id = t.room_id
        LEFT JOIN sightings s ON s.id = t.sighting_id
        WHERE t.status IN ('active', 'planned')
        ORDER BY CASE t.status WHEN 'active' THEN 1 ELSE 2 END, COALESCE(t.follow_up_date, t.created_at) ASC
        LIMIT 4
      `)
      .all() as Array<Record<string, unknown>>;

    const activeTreatmentList: Treatment[] = activeTreatmentsRaw.map((row) => {
      const petSafe = Boolean(row.pet_safe);
      const childSafe = Boolean(row.child_safe);
      const warnings: string[] = [];
      if (settingsRow.has_pets && !petSafe) warnings.push('Not pet-safe');
      if (settingsRow.has_children && !childSafe) warnings.push('Not child-safe');
      return {
        id: Number(row.id),
        pest_id: row.pest_id !== null ? Number(row.pest_id) : null,
        pest_name: (row.pest_name as string | null) ?? null,
        room_id: row.room_id !== null ? Number(row.room_id) : null,
        room_name: (row.room_name as string | null) ?? null,
        sighting_id: row.sighting_id !== null ? Number(row.sighting_id) : null,
        sighting_title: (row.sighting_title as string | null) ?? null,
        name: String(row.name),
        method: row.method as Treatment['method'],
        product_name: String(row.product_name ?? ''),
        active_ingredient: String(row.active_ingredient ?? ''),
        status: row.status as Treatment['status'],
        pet_safe: petSafe,
        child_safe: childSafe,
        safety_warnings: warnings,
        cost: Number(row.cost ?? 0),
        applied_at: (row.applied_at as string | null) ?? null,
        follow_up_date: (row.follow_up_date as string | null) ?? null,
        effectiveness_rating: row.effectiveness_rating !== null ? Number(row.effectiveness_rating) : null,
        instructions: String(row.instructions ?? ''),
        outcome_notes: String(row.outcome_notes ?? ''),
        created_at: String(row.created_at),
        updated_at: String(row.updated_at),
      };
    });

    const summary: DashboardSummary = {
      protection_score: protectionScore,
      score_label: scoreLabel,
      open_sightings: openSightings,
      critical_sightings: criticalSightings,
      active_treatments: Number(activeTreatmentsRow.cnt),
      total_treatment_spend: Number(Number(totalSpendRow.total).toFixed(2)),
      overdue_tasks: overdueCount,
      due_soon_tasks: Number(dueSoonRow.cnt),
      completed_tasks_30d: Number(completedLogsRow.cnt),
      monthly_trend: monthlyTrend,
      category_breakdown: categoryRows.map((c) => ({
        category: String(c.category),
        count: Number(c.count),
      })),
      hotspots,
      recent_sightings: recentSightings,
      urgent_tasks: urgentTasks,
      active_treatment_list: activeTreatmentList,
    };

    res.json(summary);
  } catch (err) {
    next(err);
  }
});

export default router;
