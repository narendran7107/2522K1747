import fs from 'node:fs';
import path from 'node:path';
import cors from 'cors';
import express from 'express';
import { config } from './config.js';
import { errorHandler, notFoundHandler } from './middleware/errorHandler.js';
import dashboardRoutes from './modules/dashboard/dashboard.routes.js';
import pestsRoutes from './modules/pests/pests.routes.js';
import preventionRoutes from './modules/prevention/prevention.routes.js';
import roomsRoutes from './modules/rooms/rooms.routes.js';
import settingsRoutes from './modules/settings/settings.routes.js';
import sightingsRoutes from './modules/sightings/sightings.routes.js';
import treatmentsRoutes from './modules/treatments/treatments.routes.js';

export function createApp() {
  const app = express();

  app.disable('x-powered-by');
  app.use(cors());
  app.use(express.json({ limit: '2mb' }));

  // Ensure upload directory exists and serve uploaded evidence images
  fs.mkdirSync(config.uploadDir, { recursive: true });
  app.use('/uploads', express.static(config.uploadDir, { maxAge: '7d' }));

  app.get('/api/health', (_req, res) => {
    res.json({ status: 'ok', service: 'pestpatrol-api', timestamp: new Date().toISOString() });
  });

  app.use('/api/dashboard', dashboardRoutes);
  app.use('/api/pests', pestsRoutes);
  app.use('/api/rooms', roomsRoutes);
  app.use('/api/sightings', sightingsRoutes);
  app.use('/api/treatments', treatmentsRoutes);
  app.use('/api/prevention', preventionRoutes);
  app.use('/api/settings', settingsRoutes);

  app.use('/api/*', notFoundHandler);

  // Serve built React app in production
  if (fs.existsSync(config.clientDistDir)) {
    app.use(express.static(config.clientDistDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(config.clientDistDir, 'index.html'));
    });
  }

  app.use(errorHandler);
  return app;
}
