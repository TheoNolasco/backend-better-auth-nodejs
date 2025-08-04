import express from 'express';

const router = express.Router();

// Health check endpoint
router.get('/health', (req, res) => {
  res.json({
    status: 'OK',
    timestamp: new Date().toISOString()
  });
});

// Server info endpoint (basic info only)
router.get('/info', (req, res) => {
  res.json({
    name: 'Better Auth Backend API',
    version: '1.0.0',
    timestamp: new Date().toISOString()
  });
});

export default router;
