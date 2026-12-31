import assert from 'node:assert/strict';
import type { AddressInfo } from 'node:net';
import { after, before, describe, it } from 'node:test';
import { createApp } from './app.js';
import { closeDb, initDb } from './db/connection.js';
import { runMigrations } from './db/schema.js';
import { seedDatabase } from './db/seed.js';

let baseUrl = '';
let server: ReturnType<ReturnType<typeof createApp>['listen']>;

before(async () => {
  const db = initDb(':memory:');
  runMigrations(db);
  seedDatabase(db, false);

  const app = createApp();
  await new Promise<void>((resolve) => {
    server = app.listen(0, '127.0.0.1', () => resolve());
  });
  const addr = server.address() as AddressInfo;
  baseUrl = `http://127.0.0.1:${addr.port}`;
});

after(async () => {
  await new Promise<void>((resolve) => server.close(() => resolve()));
  closeDb();
});

async function jsonFetch<T>(path: string, init?: RequestInit): Promise<{ status: number; data: T }> {
  const res = await fetch(`${baseUrl}${path}`, {
    ...init,
    headers: {
      'Content-Type': 'application/json',
      ...(init?.headers ?? {}),
    },
  });
  const data = res.status === 204 ? (undefined as T) : ((await res.json()) as T);
  return { status: res.status, data };
}

describe('PestPatrol API Integration Tests', () => {
  it('returns healthy status and seeded dashboard summary', async () => {
    const health = await jsonFetch<{ status: string }>('/api/health');
    assert.equal(health.status, 200);
    assert.equal(health.data.status, 'ok');

    const dash = await jsonFetch<{
      protection_score: number;
      open_sightings: number;
      monthly_trend: unknown[];
      hotspots: unknown[];
    }>('/api/dashboard');
    assert.equal(dash.status, 200);
    assert.ok(dash.data.protection_score >= 12 && dash.data.protection_score <= 100);
    assert.ok(dash.data.open_sightings >= 1);
    assert.equal(dash.data.monthly_trend.length, 6);
    assert.ok(dash.data.hotspots.length >= 1);
  });

  it('ranks House Mouse highest when matching rodent traits', async () => {
    const res = await jsonFetch<{ matches: Array<{ pest: { slug: string }; confidence: number }> }>(
      '/api/pests/identify',
      {
        method: 'POST',
        body: JSON.stringify({
          body_type: 'furry_rodent',
          size_band: 'large',
          color: 'gray',
          has_wings: false,
          location: 'pantry',
          signs: ['droppings', 'gnaw_marks'],
        }),
      }
    );
    assert.equal(res.status, 200);
    assert.equal(res.data.matches[0].pest.slug, 'house-mouse');
    assert.ok(res.data.matches[0].confidence >= 85);
  });

  it('performs full CRUD on rooms, sightings, and treatments with safety warnings', async () => {
    const room = await jsonFetch<{ id: number; name: string }>('/api/rooms', {
      method: 'POST',
      body: JSON.stringify({ name: 'Sunroom', floor: 'Ground Floor', zone_type: 'Living' }),
    });
    assert.equal(room.status, 201);
    assert.equal(room.data.name, 'Sunroom');

    const sighting = await jsonFetch<{ id: number; status: string }>('/api/sightings', {
      method: 'POST',
      body: JSON.stringify({
        room_id: room.data.id,
        title: 'Ant scouts near sliding glass door',
        severity: 'moderate',
        quantity: 6,
      }),
    });
    assert.equal(sighting.status, 201);
    assert.equal(sighting.data.status, 'open');

    // Creating active treatment should auto-advance sighting to 'treating' and emit safety warning
    const treatment = await jsonFetch<{ id: number; safety_warnings: string[] }>('/api/treatments', {
      method: 'POST',
      body: JSON.stringify({
        room_id: room.data.id,
        sighting_id: sighting.data.id,
        name: 'Perimeter spray test',
        method: 'spray_chemical',
        status: 'active',
        pet_safe: false,
        child_safe: false,
        cost: 24.5,
      }),
    });
    assert.equal(treatment.status, 201);
    assert.equal(treatment.data.safety_warnings.length, 2);

    const updatedSighting = await jsonFetch<{ status: string }>(`/api/sightings/${sighting.data.id}`);
    assert.equal(updatedSighting.data.status, 'treating');

    // CSV export works
    const csvRes = await fetch(`${baseUrl}/api/sightings/export/csv`);
    assert.equal(csvRes.status, 200);
    const csvText = await csvRes.text();
    assert.ok(csvText.includes('Ant scouts near sliding glass door'));

    // Cleanup
    assert.equal((await jsonFetch(`/api/treatments/${treatment.data.id}`, { method: 'DELETE' })).status, 204);
    assert.equal((await jsonFetch(`/api/sightings/${sighting.data.id}`, { method: 'DELETE' })).status, 204);
    assert.equal((await jsonFetch(`/api/rooms/${room.data.id}`, { method: 'DELETE' })).status, 204);
  });

  it('completes a recurring prevention task and advances due date', async () => {
    const due = new Date().toISOString().slice(0, 10);
    const created = await jsonFetch<{ id: number; due_date: string; completed_count: number }>('/api/prevention', {
      method: 'POST',
      body: JSON.stringify({
        title: 'Test weekly sink check',
        category: 'moisture',
        frequency: 'weekly',
        season: 'year_round',
        priority: 'moderate',
        due_date: due,
      }),
    });
    assert.equal(created.status, 201);

    const completed = await jsonFetch<{ due_date: string; completed_count: number }>(
      `/api/prevention/${created.data.id}/complete`,
      {
        method: 'POST',
        body: JSON.stringify({ notes: 'Dry and sealed' }),
      }
    );
    assert.equal(completed.status, 200);
    assert.equal(completed.data.completed_count, 1);
    assert.ok(completed.data.due_date > due);

    const logs = await jsonFetch<Array<{ task_id: number; notes: string }>>('/api/prevention/logs');
    assert.ok(logs.data.some((l) => l.task_id === created.data.id && l.notes === 'Dry and sealed'));

    assert.equal((await jsonFetch(`/api/prevention/${created.data.id}`, { method: 'DELETE' })).status, 204);
  });

  it('updates household settings and validates bad payloads', async () => {
    const bad = await jsonFetch<{ error: string }>('/api/settings', {
      method: 'PUT',
      body: JSON.stringify({ square_feet: -50 }),
    });
    assert.equal(bad.status, 400);

    const updated = await jsonFetch<{ home_name: string; has_pets: boolean }>('/api/settings', {
      method: 'PUT',
      body: JSON.stringify({ home_name: 'Cedar Lane Cottage', has_pets: false }),
    });
    assert.equal(updated.status, 200);
    assert.equal(updated.data.home_name, 'Cedar Lane Cottage');
    assert.equal(updated.data.has_pets, false);
  });
});
