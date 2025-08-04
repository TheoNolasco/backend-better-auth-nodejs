/**
 * Better Auth specific logging middleware
 * 
 * Provides detailed logging for Better Auth endpoints including:
 * - Request details (headers, body, cookies)
 * - Response details (status, body, set cookies)
 * - Auth-specific operations (user creation, session management, etc.)
 */
export const betterAuthLogging = (req, res, next) => {
  // Since this middleware is mounted on /api/auth, all requests reaching here are auth routes
  // req.path will be the sub-path after /api/auth (e.g., /sign-up/email)
  const fullPath = req.originalUrl;
  const authEndpoint = req.path.startsWith('/') ? req.path.substring(1) : req.path;

  const timestamp = new Date().toISOString(); console.log(`\n=== BETTER AUTH REQUEST [${timestamp}] ===`);
  console.log(`Endpoint: ${req.method} ${fullPath}`);
  console.log(`Auth Operation: ${authEndpoint}`);

  // Log relevant headers
  const relevantHeaders = {
    'content-type': req.headers['content-type'],
    'user-agent': req.headers['user-agent'],
    'origin': req.headers['origin'],
    'referer': req.headers['referer'],
    'cookie': req.headers['cookie'] ? '***PRESENT***' : 'none',
    'authorization': req.headers['authorization'] ? '***PRESENT***' : 'none'
  };
  console.log(`Headers:`, relevantHeaders);

  // Log request body for relevant endpoints (avoid logging passwords in plain text)
  if (req.body && Object.keys(req.body).length > 0) {
    const safeBody = { ...req.body };
    if (safeBody.password) {
      safeBody.password = '***HIDDEN***';
    }
    if (safeBody.confirmPassword) {
      safeBody.confirmPassword = '***HIDDEN***';
    }
    console.log(`Request Body:`, JSON.stringify(safeBody, null, 2));
  }

  // Override response methods to capture auth responses
  const originalSend = res.send;
  const originalJson = res.json;
  const originalEnd = res.end;

  const logAuthResponse = (method, body) => {
    console.log(`\n=== BETTER AUTH RESPONSE [${new Date().toISOString()}] ===`);
    console.log(`Endpoint: ${req.method} ${fullPath}`);
    console.log(`Status: ${res.statusCode}`);
    console.log(`Response Method: ${method}`);

    // Log response headers that are auth-relevant
    const authHeaders = res.getHeaders();
    const relevantResponseHeaders = {};

    Object.keys(authHeaders).forEach(key => {
      if (key.toLowerCase().includes('cookie') ||
        key.toLowerCase().includes('auth') ||
        key.toLowerCase().includes('access-control') ||
        key.toLowerCase().includes('content-type')) {
        if (key.toLowerCase().includes('cookie')) {
          relevantResponseHeaders[key] = '***SET-COOKIE-PRESENT***';
        } else {
          relevantResponseHeaders[key] = authHeaders[key];
        }
      }
    });

    if (Object.keys(relevantResponseHeaders).length > 0) {
      console.log(`Response Headers:`, relevantResponseHeaders);
    }

    // Parse and log response body
    let parsedBody;
    if (typeof body === 'string' && body.trim()) {
      try {
        parsedBody = JSON.parse(body);
      } catch (error) {
        parsedBody = body;
      }
    } else {
      parsedBody = body;
    }

    // Auth-specific response analysis
    if (parsedBody && typeof parsedBody === 'object') {
      console.log(`Response Body:`, JSON.stringify(parsedBody, null, 2));

      // Analyze auth operations
      analyzeAuthResponse(authEndpoint, parsedBody, res.statusCode);
    } else if (parsedBody) {
      console.log(`Response Body: ${parsedBody}`);
    }

    console.log(`=== END BETTER AUTH RESPONSE ===\n`);
  };

  // Override response methods
  res.send = function (body) {
    logAuthResponse('send', body);
    return originalSend.call(this, body);
  };

  res.json = function (body) {
    logAuthResponse('json', body);
    return originalJson.call(this, body);
  };

  res.end = function (body) {
    if (body) {
      logAuthResponse('end', body);
    }
    return originalEnd.call(this, body);
  };

  next();
};

/**
 * Protected endpoints logging middleware
 * 
 * Provides detailed logging for protected API endpoints including:
 * - Authentication verification details
 * - Request/response data
 * - User context information
 */
export const protectedEndpointLogging = (req, res, next) => {
  const fullPath = req.originalUrl;
  const timestamp = new Date().toISOString();

  console.log(`\n=== PROTECTED ENDPOINT REQUEST [${timestamp}] ===`);
  console.log(`Endpoint: ${req.method} ${fullPath}`);

  // Log relevant headers
  const relevantHeaders = {
    'content-type': req.headers['content-type'],
    'user-agent': req.headers['user-agent'],
    'origin': req.headers['origin'],
    'referer': req.headers['referer'],
    'cookie': req.headers['cookie'] ? '***PRESENT***' : 'none',
    'authorization': req.headers['authorization'] ? '***PRESENT***' : 'none'
  };
  console.log(`Headers:`, relevantHeaders);

  // Log request body if present
  if (req.body && Object.keys(req.body).length > 0) {
    console.log(`Request Body:`, JSON.stringify(req.body, null, 2));
  }

  // Log query parameters if present
  if (req.query && Object.keys(req.query).length > 0) {
    console.log(`Query Parameters:`, JSON.stringify(req.query, null, 2));
  }

  // Override response methods to capture responses
  const originalSend = res.send;
  const originalJson = res.json;

  const logProtectedResponse = (method, body) => {
    console.log(`\n=== PROTECTED ENDPOINT RESPONSE [${new Date().toISOString()}] ===`);
    console.log(`Endpoint: ${req.method} ${fullPath}`);
    console.log(`Status: ${res.statusCode}`);
    console.log(`Response Method: ${method}`);

    // Log user context if available (set by requireAuth middleware)
    if (req.user) {
      console.log(`Authenticated User: ${req.user.email || req.user.id}`);
    }

    // Parse and log response body
    let parsedBody;
    if (typeof body === 'string' && body.trim()) {
      try {
        parsedBody = JSON.parse(body);
      } catch (error) {
        parsedBody = body;
      }
    } else {
      parsedBody = body;
    }

    if (parsedBody && typeof parsedBody === 'object') {
      // For successful responses, show summary
      if (res.statusCode >= 200 && res.statusCode < 300) {
        console.log(`Response Summary:`);
        if (parsedBody.data && Array.isArray(parsedBody.data)) {
          console.log(`- Returned ${parsedBody.data.length} items`);
        }
        if (parsedBody.meta) {
          console.log(`- Meta:`, JSON.stringify(parsedBody.meta, null, 2));
        }
        if (parsedBody.success !== undefined) {
          console.log(`- Success: ${parsedBody.success}`);
        }
      }

      // For errors, show full details
      if (res.statusCode >= 400) {
        console.log(`Error Response:`, JSON.stringify(parsedBody, null, 2));
      }

      // For debug mode, always show full response
      if (process.env.ENVIRONMENT === 'development') {
        console.log(`Full Response Body:`, JSON.stringify(parsedBody, null, 2));
      }
    } else if (parsedBody) {
      console.log(`Response Body: ${parsedBody}`);
    }

    console.log(`=== END PROTECTED ENDPOINT RESPONSE ===\n`);
  };

  // Override response methods
  res.send = function (body) {
    logProtectedResponse('send', body);
    return originalSend.call(this, body);
  };

  res.json = function (body) {
    logProtectedResponse('json', body);
    return originalJson.call(this, body);
  };

  next();
};

/**
 * Analyze auth response and provide human-readable insights
 */
function analyzeAuthResponse(endpoint, responseBody, statusCode) {
  console.log(`\n=== AUTH OPERATION ANALYSIS ===`);

  // Success responses
  if (statusCode >= 200 && statusCode < 300) {
    console.log(`Operation: ${endpoint} - SUCCESS`);

    if (responseBody.user) {
      console.log(`User: ${responseBody.user.email || responseBody.user.id || 'unknown'}`);
      if (responseBody.user.id) {
        console.log(`User ID: ${responseBody.user.id}`);
      }
      if (responseBody.user.name) {
        console.log(`User Name: ${responseBody.user.name}`);
      }
      if (responseBody.user.createdAt) {
        console.log(`Created: ${responseBody.user.createdAt}`);
      }
    }

    if (responseBody.session) {
      console.log(`Session: ${responseBody.session.id || 'created'}`);
      if (responseBody.session.expiresAt) {
        console.log(`Session Expires: ${responseBody.session.expiresAt}`);
      }
    }

    // Specific endpoint analysis
    switch (endpoint) {
      case 'sign-up/email':
        console.log(`NEW USER REGISTRATION SUCCESSFUL`);
        break;
      case 'sign-in/email':
        console.log(`USER LOGIN SUCCESSFUL`);
        break;
      case 'sign-out':
        console.log(`USER LOGOUT SUCCESSFUL`);
        break;
      case 'get-session':
        if (responseBody.session) {
          console.log(`ACTIVE SESSION FOUND`);
        } else {
          console.log(`NO ACTIVE SESSION`);
        }
        break;
      default:
        console.log(`AUTH OPERATION: ${endpoint.toUpperCase()}`);
    }
  } else {
    // Error responses
    console.log(`Operation: ${endpoint} - FAILED (${statusCode})`);

    if (responseBody.error) {
      console.log(`Error: ${responseBody.error}`);
    }
    if (responseBody.message) {
      console.log(`Message: ${responseBody.message}`);
    }
    if (responseBody.details) {
      console.log(`Details:`, responseBody.details);
    }
  }

  console.log(`=== END ANALYSIS ===`);
}

export default { betterAuthLogging, protectedEndpointLogging };
