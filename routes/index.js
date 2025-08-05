import propertiesRoutes from './properties.js';
import statusRoutes from './status.js';
import { auth } from '../auth/auth.js';
import { toNodeHandler } from 'better-auth/node';
import { betterAuthLogging } from '../utils/better-auth-logging.js';

export const initializeRoutes = (app) => {
  // Auth routes - Better Auth requires direct app mounting (not through routers)
  app.use('/api/auth', betterAuthLogging);
  app.all("/api/auth/*splat", toNodeHandler(auth));

  // Properties routes - using dedicated properties router
  app.use('/api/properties', propertiesRoutes);

  // Status and health routes - using dedicated status router
  app.use('/api/status', statusRoutes);

  // Error handling middleware (must be after all routes)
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
