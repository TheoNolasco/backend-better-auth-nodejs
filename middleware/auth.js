import { auth } from '../auth/auth.js';

/**
 * Middleware to verify authentication using Better Auth
 * Can be applied to any protected endpoint
 */
export const requireAuth = async (req, res, next) => {
  try {
    console.log('=== AUTH VERIFICATION ===');
    console.log('Headers:', {
      cookie: req.headers.cookie ? 'PRESENT' : 'NONE',
      authorization: req.headers.authorization ? 'PRESENT' : 'NONE'
    });

    // Use Better Auth to verify the session
    const session = await auth.api.getSession({
      headers: req.headers
    });

    console.log('Session result:', session ? 'VALID' : 'INVALID');

    if (!session) {
      console.log('Authentication failed - no valid session');
      return res.status(401).json({
        error: 'Unauthorized',
        message: 'Please log in to access this resource'
      });
    }

    console.log('Authentication successful');
    console.log('User:', session.user.email);
    console.log('Session ID:', session.session.id);

    // Add user and session to request object for use in route handlers
    req.user = session.user;
    req.session = session.session;

    next();
  } catch (error) {
    console.error('Auth verification error:', error);
    return res.status(401).json({
      error: 'Authentication Error',
      message: 'Failed to verify authentication'
    });
  }
};

/**
 * Optional: Role-based authentication middleware
 * Example for future use if you need role-based access
 */
export const requireRole = (role) => {
  return async (req, res, next) => {
    // This would run after requireAuth
    if (!req.user) {
      return res.status(401).json({
        error: 'Unauthorized',
        message: 'Authentication required'
      });
    }

    // Check if user has required role (if your auth system supports roles)
    if (req.user.role && req.user.role !== role) {
      return res.status(403).json({
        error: 'Forbidden',
        message: `Access denied. Required role: ${role}`
      });
    }

    next();
  };
};

/**
 * Optional: Admin-only access middleware
 */
export const requireAdmin = requireRole('admin');

export default { requireAuth, requireRole, requireAdmin };
