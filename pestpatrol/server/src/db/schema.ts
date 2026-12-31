import type { DatabaseSync } from 'node:sqlite';

export function runMigrations(db: DatabaseSync): void {
  db.exec(`
    CREATE TABLE IF NOT EXISTS settings (
      id INTEGER PRIMARY KEY CHECK (id = 1),
      home_name TEXT NOT NULL DEFAULT 'Maple Street Home',
      home_type TEXT NOT NULL DEFAULT 'Single-Family House',
      climate_zone TEXT NOT NULL DEFAULT 'Temperate',
      square_feet INTEGER NOT NULL DEFAULT 1850,
      has_pets INTEGER NOT NULL DEFAULT 1,
      has_children INTEGER NOT NULL DEFAULT 1,
      currency TEXT NOT NULL DEFAULT 'USD',
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS rooms (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL UNIQUE,
      floor TEXT NOT NULL DEFAULT 'Ground Floor',
      zone_type TEXT NOT NULL DEFAULT 'Living',
      notes TEXT NOT NULL DEFAULT '',
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS pests (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      slug TEXT NOT NULL UNIQUE,
      common_name TEXT NOT NULL,
      scientific_name TEXT NOT NULL DEFAULT '',
      category TEXT NOT NULL,
      risk_level TEXT NOT NULL,
      description TEXT NOT NULL,
      body_type TEXT NOT NULL,
      size_mm_min REAL NOT NULL DEFAULT 1,
      size_mm_max REAL NOT NULL DEFAULT 10,
      size_label TEXT NOT NULL,
      colors_json TEXT NOT NULL DEFAULT '[]',
      has_wings INTEGER NOT NULL DEFAULT 0,
      legs_label TEXT NOT NULL DEFAULT '6 legs',
      active_time_json TEXT NOT NULL DEFAULT '[]',
      common_locations_json TEXT NOT NULL DEFAULT '[]',
      signs_json TEXT NOT NULL DEFAULT '[]',
      damage_summary TEXT NOT NULL DEFAULT '',
      health_risks TEXT NOT NULL DEFAULT '',
      diy_treatments_json TEXT NOT NULL DEFAULT '[]',
      prevention_tips_json TEXT NOT NULL DEFAULT '[]',
      when_to_call_pro TEXT NOT NULL DEFAULT '',
      is_custom INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS sightings (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      pest_id INTEGER REFERENCES pests(id) ON DELETE SET NULL,
      room_id INTEGER REFERENCES rooms(id) ON DELETE SET NULL,
      title TEXT NOT NULL,
      severity TEXT NOT NULL DEFAULT 'moderate',
      status TEXT NOT NULL DEFAULT 'open',
      quantity INTEGER NOT NULL DEFAULT 1,
      exact_spot TEXT NOT NULL DEFAULT '',
      notes TEXT NOT NULL DEFAULT '',
      photo_path TEXT,
      spotted_at TEXT NOT NULL,
      resolved_at TEXT,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE INDEX IF NOT EXISTS idx_sightings_status ON sightings(status);
    CREATE INDEX IF NOT EXISTS idx_sightings_room ON sightings(room_id);
    CREATE INDEX IF NOT EXISTS idx_sightings_pest ON sightings(pest_id);
    CREATE INDEX IF NOT EXISTS idx_sightings_spotted_at ON sightings(spotted_at);

    CREATE TABLE IF NOT EXISTS treatments (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      pest_id INTEGER REFERENCES pests(id) ON DELETE SET NULL,
      room_id INTEGER REFERENCES rooms(id) ON DELETE SET NULL,
      sighting_id INTEGER REFERENCES sightings(id) ON DELETE SET NULL,
      name TEXT NOT NULL,
      method TEXT NOT NULL,
      product_name TEXT NOT NULL DEFAULT '',
      active_ingredient TEXT NOT NULL DEFAULT '',
      status TEXT NOT NULL DEFAULT 'planned',
      pet_safe INTEGER NOT NULL DEFAULT 1,
      child_safe INTEGER NOT NULL DEFAULT 1,
      cost REAL NOT NULL DEFAULT 0,
      applied_at TEXT,
      follow_up_date TEXT,
      effectiveness_rating INTEGER,
      instructions TEXT NOT NULL DEFAULT '',
      outcome_notes TEXT NOT NULL DEFAULT '',
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE INDEX IF NOT EXISTS idx_treatments_status ON treatments(status);
    CREATE INDEX IF NOT EXISTS idx_treatments_room ON treatments(room_id);

    CREATE TABLE IF NOT EXISTS prevention_tasks (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      room_id INTEGER REFERENCES rooms(id) ON DELETE SET NULL,
      target_pest_id INTEGER REFERENCES pests(id) ON DELETE SET NULL,
      title TEXT NOT NULL,
      description TEXT NOT NULL DEFAULT '',
      category TEXT NOT NULL DEFAULT 'sanitation',
      frequency TEXT NOT NULL DEFAULT 'monthly',
      season TEXT NOT NULL DEFAULT 'year_round',
      priority TEXT NOT NULL DEFAULT 'moderate',
      due_date TEXT NOT NULL,
      last_completed_at TEXT,
      completed_count INTEGER NOT NULL DEFAULT 0,
      is_active INTEGER NOT NULL DEFAULT 1,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE INDEX IF NOT EXISTS idx_prevention_due ON prevention_tasks(due_date);

    CREATE TABLE IF NOT EXISTS prevention_logs (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      task_id INTEGER NOT NULL REFERENCES prevention_tasks(id) ON DELETE CASCADE,
      completed_at TEXT NOT NULL DEFAULT (datetime('now')),
      notes TEXT NOT NULL DEFAULT ''
    );

    INSERT OR IGNORE INTO settings (id, home_name, home_type, climate_zone, square_feet, has_pets, has_children, currency)
    VALUES (1, 'Oakridge Family Home', 'Single-Family House', 'Temperate', 2100, 1, 1, 'USD');
  `);
}
