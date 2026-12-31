import { config } from '../config.js';
import { initDb, closeDb } from './connection.js';
import { runMigrations } from './schema.js';
import { seedDatabase } from './seed.js';

const force = process.argv.includes('--force');
const db = initDb(config.dbPath);
runMigrations(db);
seedDatabase(db, force);
console.log(`PestPatrol database seeded at ${config.dbPath}${force ? ' (forced reset)' : ''}`);
closeDb();
