import express from 'express';
import cors from 'cors';
import applicationRoutes from './routes/applicationRoutes.js';
import { getDBStatus } from './config/db.js';
import { errorHandler, notFoundHandler } from './middleware/errorHandler.js';

const app = express();

function getAllowedOrigins() {
  const raw = process.env.CLIENT_URL || 'http://localhost:5173';
  return raw
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean);
}

app.use(
  cors({
    origin(origin, callback) {
      // Allow requests with no Origin header (e.g., curl, Postman, supertest)
      if (!origin) return callback(null, true);

      const allowed = getAllowedOrigins();
      if (allowed.includes(origin)) {
        return callback(null, true);
      }
      return callback(null, false);
    },
    methods: ['GET', 'POST', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type'],
  })
);

app.use(express.json({ limit: '100kb' }));

app.get('/api/health', (_req, res) => {
  res.status(200).json({
    status: 'ok',
    service: 'ResearchTrack API',
    database: getDBStatus(),
    timestamp: new Date().toISOString(),
  });
});

app.use('/api/applications', applicationRoutes);

app.use(notFoundHandler);
app.use(errorHandler);

export default app;
