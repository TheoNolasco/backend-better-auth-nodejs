import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import * as schema from "../db/schema.js";
import { randomUUID } from "crypto";

// Create database connection
const connectionString = `postgresql://${process.env.DB_USER || 'app_user'}:${process.env.DB_PASSWORD || 'app_password'}@${process.env.DB_HOST || 'localhost'}:${process.env.DB_PORT || 5432}/${process.env.DB_NAME || 'app_db'}`;

const sql = postgres(connectionString);
const db = drizzle(sql, { schema });

export const auth = betterAuth({
  database: drizzleAdapter(db, {
    usePlural: false, // Use singular table names
    schema: schema,   // Pass the schema to the adapter
  }),
  emailAndPassword: {
    enabled: true,
    requireEmailVerification: false, // Set to true in production
  },
  session: {
    expiresIn: 60 * 60 * 24 * 7, // 7 days
    updateAge: 60 * 60 * 24, // 1 day
  },
  trustedOrigins: ["http://localhost:3000"], // Add trusted origins for CORS
  // Remove logger config for now to see if Better Auth has default logging
  // Optional: Add social providers later
  // socialProviders: {
  //   google: {
  //     clientId: process.env.GOOGLE_CLIENT_ID,
  //     clientSecret: process.env.GOOGLE_CLIENT_SECRET,
  //   },
  // },
  advanced: {
    database: {
      generateId: () => randomUUID(), // Generate UUID for IDs
    },
  },
});

// Add some manual logging to see what's happening
console.log('Better Auth initialized with config:', {
  emailAndPassword: true,
  trustedOrigins: ["http://localhost:3000"],
  sessionExpiresIn: '7 days'
});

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

export default auth;
