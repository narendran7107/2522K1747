import { createApp } from './app.js';
import { config } from './config.js';
import { closeDb, initDb } from './db/connection.js';
import { runMigrations } from './db/schema.js';
import { seedDatabase } from './db/seed.js';

const db = initDb(config.dbPath);
runMigrations(db);
seedDatabase(db, false);

const app = createApp();
const server = app.listen(config.port, () => {
  console.log(`PestPatrol API listening on http://localhost:${config.port}`);
  console.log(`SQLite database: ${config.dbPath}`);
});

function shutdown() {
  server.close(() => {
    closeDb();
    process.exit(0);
  });
}

process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
