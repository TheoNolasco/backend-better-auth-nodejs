import statusRoutes from './status.js';
import { auth, requireAuth } from '../auth/auth.js';
import { toNodeHandler } from 'better-auth/node';
import { betterAuthLogging, protectedEndpointLogging } from '../utils/better-auth-logging.js';
import { getProperties, getPropertyById } from './properties.js';
import express from 'express';

export const initializeRoutes = (app) => {
  // Better Auth specific logging middleware (only for auth routes)
  app.use('/api/auth', betterAuthLogging);

  // Better Auth routes - handle all auth endpoints
  app.all("/api/auth/*splat", toNodeHandler(auth));

  // Protected properties endpoints with logging
  app.get('/api/properties', protectedEndpointLogging, requireAuth, getProperties);
  app.get('/api/properties/:id', protectedEndpointLogging, requireAuth, getPropertyById);

  // Example POST route (uncomment and implement createProperty when needed)
  // app.post('/api/properties', 
  //   express.json({ limit: process.env.MAX_REQUEST_SIZE || '10mb' }), // JSON parsing for this route
  //   protectedEndpointLogging, 
  //   requireAuth, 
  //   createProperty
  // );

  // Health and status routes
  app.use('/api/status', statusRoutes);  // Error handling middleware (must be after all routes)
  app.use((err, req, res, next) => {
    console.error(err.stack);
    res.status(500).json({
      error: 'Something went wrong!',
      message: process.env.ENVIRONMENT === 'development' ? err.message : 'Internal server error'
    });
  });

  // 404 handler (must be last)
  app.use((req, res) => {
    res.status(404).json({
      error: 'Route not found',
      path: req.originalUrl
    });
  });
}

export default initializeRoutes;
