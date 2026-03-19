import 'dotenv/config';
import express from 'express';
import helmet from 'helmet';
import cors from 'cors';
import morgan from 'morgan';
import path from 'path';

import { config } from './src/config/env.js';
import router from './src/routes/index.js';
import { notFound, errorHandler } from './src/middleware/errorHandler.js';
import { rateLimiter } from './src/middleware/rateLimiter.js';

const app = express();

const corsOptions = {
  origin: config.cors.allowedOrigins,
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
};

// Pre-flight must come before helmet and other middleware
app.options('*', cors(corsOptions));
app.use(cors(corsOptions));

app.use(helmet({
  contentSecurityPolicy: false, // disabled for local dev — enable in production
  crossOriginResourcePolicy: { policy: 'cross-origin' },
}));

app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: true, limit: '1mb' }));

// Serve uploaded files statically
app.use('/uploads', express.static(path.resolve(config.upload.localDir)));

// Logging
if (config.env !== 'test') {
  app.use(morgan('dev'));
}

// Rate limiting
app.use(rateLimiter);

// Test route — confirms backend is reachable
app.get('/api/test', (_req, res) => {
  res.json({ status: 'ok', message: 'Backend is running', port: config.port });
});

// All API routes
app.use(config.apiPrefix, router);

// 404 + global error handler
app.use(notFound);
app.use(errorHandler);

app.listen(config.port, () => {
  console.log(`[${config.env}] Backend running on http://localhost:${config.port}`);
  console.log(`[${config.env}] API available at http://localhost:${config.port}${config.apiPrefix}`);
}).on('error', (err) => {
  if (err.code === 'EADDRINUSE') {
    console.error(`\n❌ Port ${config.port} is already in use.`);
    console.error(`   Run: lsof -ti :${config.port} | xargs kill -9\n`);
  } else {
    console.error('Server error:', err);
  }
  process.exit(1);
});

export default app;
