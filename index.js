import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { initializeRoutes } from './routes/index.js';
import { middlewareResponseBodyLogging } from './utils/logging.js';
import { verifyDatabaseConnection } from './db/verify.js';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3001;

// Conditional CORS setup
if (process.env.CORS_ENABLED === 'true') {
  app.use(cors({
    origin: process.env.CORS_ORIGIN || 'http://localhost:3000',
    credentials: true, // Allow credentials (cookies, authorization headers)
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'Cookie'],
  }));
  console.log(`CORS enabled for origin: ${process.env.CORS_ORIGIN || 'http://localhost:3000'}`);
} else {
  console.log('CORS disabled');
}

// Add custom middleware to log response bodies (must be before routes)
app.use(middlewareResponseBodyLogging);

// Initialize all routes (Better Auth routes must come before express.json())
initializeRoutes(app);

// Apply express.json() middleware after Better Auth routes
app.use(express.json({ limit: process.env.MAX_REQUEST_SIZE || '10mb' }));
app.use(express.urlencoded({ extended: true, limit: process.env.MAX_REQUEST_SIZE || '10mb' }));

// Start server
const startServer = async () => {
  // Verify database connection (exits on failure)
  await verifyDatabaseConnection();

  app.listen(PORT, () => {
    console.log(`Better Auth Backend Server running on port ${PORT}`);
    console.log(`Database connected: Yes`);
    console.log(`Health check: http://localhost:${PORT}/api/status/health`);
    console.log(`API base: http://localhost:${PORT}/api/status`);
    console.log(`Auth endpoints: http://localhost:${PORT}/api/auth/*`);
  });
};

startServer();

export default app;