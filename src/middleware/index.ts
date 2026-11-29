/**
 * Security Middleware Index
 * Centralized exports for all security middleware components
 */

// Rate Limiting
import {
  rateLimiters,
  createCustomRateLimiter,
  createUserRateLimiter,
  createExponentialBackoffRateLimiter,
  createSlidingWindowRateLimiter,
  rateLimiterHealthCheck,
  closeRedisConnection,
  redisClient
} from './rateLimiter';
export {
  rateLimiters,
  createCustomRateLimiter,
  createUserRateLimiter,
  rateLimiterHealthCheck,
  closeRedisConnection,
  redisClient
};

// CSRF Protection
import {
  generateCSRFToken,
  validateCSRFToken,
  generateCSRFMiddleware,
  validateCSRFMiddleware,
  getCSRFTokenEndpoint,
  cleanupExpiredCSRFTokens,
  csrfProtection
} from './csrfProtection';
export {
  generateCSRFToken,
  validateCSRFToken,
  generateCSRFMiddleware,
  validateCSRFMiddleware,
  getCSRFTokenEndpoint,
  cleanupExpiredCSRFTokens,
  csrfProtection
};
export type { CSRFConfig } from './csrfProtection';

// Input Validation
import {
  validate,
  validateBody,
  validateQuery,
  validateParams,
  validateHeaders,
  sanitizeInput,
  validateAndSanitize,
  validationSchemas,
  isValidEmail,
  isStrongPassword
} from './validation';
export {
  validate,
  validateBody,
  validateQuery,
  validateParams,
  validateHeaders,
  sanitizeInput,
  validateAndSanitize,
  validationSchemas,
  isValidEmail,
  isStrongPassword
};
export type { ValidationTarget, ValidationOptions } from './validation';

// XSS Protection
import {
  sanitizeString,
  sanitizeObject,
  xssProtection,
  strictXSSProtection,
  xssProtectFields,
  contentSecurityPolicy,
  escapeHtml,
  sanitizeUrl,
  safeJsonParse,
  detectXSS,
  xssDetection
} from './xssProtection';
export {
  sanitizeString,
  sanitizeObject,
  xssProtection,
  strictXSSProtection,
  xssProtectFields,
  contentSecurityPolicy,
  escapeHtml,
  sanitizeUrl,
  safeJsonParse,
  detectXSS,
  xssDetection
};
export type { XSSProtectionConfig } from './xssProtection';

// SQL Injection Prevention
import {
  sqlInjectionPrevention,
  sqlInjectionSanitization,
  sqlInjectionDetectionFields,
  detectSQLInjection,
  sanitizeSQLInput,
  sanitizeObjectSQL,
  createParameterizedQuery,
  buildSafeQuery,
  validateIdentifier,
  escapeIdentifier
} from './sqlInjectionPrevention';
export {
  sqlInjectionPrevention,
  sqlInjectionSanitization,
  sqlInjectionDetectionFields,
  detectSQLInjection,
  sanitizeSQLInput,
  sanitizeObjectSQL,
  createParameterizedQuery,
  buildSafeQuery,
  validateIdentifier,
  escapeIdentifier
};
export type { SQLInjectionConfig } from './sqlInjectionPrevention';

// Authentication Middleware
export {
  authenticateToken,
  optionalAuth,
  requireRole,
  handleAuthErrors
} from './auth';

/**
 * Combined security middleware stacks
 * Note: These are provided as examples. In your application, you can create
 * similar middleware stacks by importing the individual middleware functions.
 * 
 * Example:
 * ```typescript
 * import { rateLimiters, csrfProtection, xssProtection, sqlInjectionPrevention, sanitizeInput } from '@paulweezydesign/add-auth';
 * 
 * const authStack = [
 *   rateLimiters.auth,
 *   csrfProtection(),
 *   xssProtection(),
 *   sqlInjectionPrevention(),
 *   sanitizeInput('body')
 * ];
 * 
 * app.post('/api/login', authStack, loginController);
 * ```
 */

export const securityMiddleware = {
  basic: [
    rateLimiters.general,
    xssProtection(),
    sqlInjectionPrevention()
  ],
  auth: [
    rateLimiters.auth,
    csrfProtection(),
    xssProtection(),
    sqlInjectionPrevention(),
    sanitizeInput('body')
  ],
  admin: [
    rateLimiters.general,
    csrfProtection(),
    strictXSSProtection(),
    sqlInjectionPrevention({ strict: true }),
    sanitizeInput('body'),
    sanitizeInput('query')
  ],
  passwordReset: [
    enhancedRateLimiters.passwordResetWithBackoff,
    rateLimiters.passwordReset,
    csrfProtection(),
    xssProtection(),
    sqlInjectionPrevention(),
    sanitizeInput('body')
  ],
  registration: [
    enhancedRateLimiters.registrationSlidingWindow,
    rateLimiters.registration,
    csrfProtection(),
    xssProtection(),
    sqlInjectionPrevention(),
    sanitizeInput('body')
  ]
};

/**
 * Security configuration presets
 */
export const securityConfigs = {
  // Production configuration
  production: {
    csrf: {
      saltLength: 32,
      secretLength: 64,
      tokenExpiry: 60 * 60 * 1000, // 1 hour
      skipOnSameSite: false,
      exemptMethods: ['GET', 'HEAD', 'OPTIONS']
    },
    xss: {
      stripIgnoreTag: true,
      stripIgnoreTagBody: true,
      css: false,
      allowCommentTag: false
    },
    sqlInjection: {
      strict: true,
      logAttempts: true,
      blockRequests: true
    }
  },

  // Development configuration
  development: {
    csrf: {
      saltLength: 16,
      secretLength: 32,
      tokenExpiry: 2 * 60 * 60 * 1000, // 2 hours
      skipOnSameSite: true,
      exemptMethods: ['GET', 'HEAD', 'OPTIONS']
    },
    xss: {
      stripIgnoreTag: true,
      stripIgnoreTagBody: ['script', 'style'],
      css: false,
      allowCommentTag: false
    },
    sqlInjection: {
      strict: false,
      logAttempts: true,
      blockRequests: false
    }
  },

  // Testing configuration
  testing: {
    csrf: {
      saltLength: 8,
      secretLength: 16,
      tokenExpiry: 10 * 60 * 1000, // 10 minutes
      skipOnSameSite: true,
      exemptMethods: ['GET', 'HEAD', 'OPTIONS', 'POST']
    },
    xss: {
      stripIgnoreTag: false,
      stripIgnoreTagBody: false,
      css: false,
      allowCommentTag: true
    },
    sqlInjection: {
      strict: false,
      logAttempts: false,
      blockRequests: false
    }
  }
};

/**
 * Apply security middleware based on environment
 * 
 * Note: This is a helper function that users can replicate in their own code
 * using the individual middleware exports to avoid module loading issues.
 * 
 * Example:
 * ```typescript
 * import { rateLimiters, csrfProtection, xssProtection, sqlInjectionPrevention, sanitizeInput, securityConfigs } from '@paulweezydesign/add-auth';
 * 
 * function applySecurityMiddleware(environment = 'production') {
 *   const config = securityConfigs[environment];
 *   return [
 *     rateLimiters.general,
 *     csrfProtection(config.csrf),
 *     xssProtection(config.xss),
 *     sqlInjectionPrevention(config.sqlInjection),
 *     sanitizeInput('body'),
 *     sanitizeInput('query'),
 *     sanitizeInput('params')
 *   ];
 * }
 * ```
 */

export const applySecurityMiddleware = (environment: 'production' | 'development' | 'testing' = 'production') => {
  const config = securityConfigs[environment];
  
  return [
    rateLimiters.general,
    csrfProtection(config.csrf),
    xssProtection(config.xss),
    sqlInjectionPrevention(config.sqlInjection),
    sanitizeInput('body'),
    sanitizeInput('query'),
    sanitizeInput('params')
  ];
};

/**
 * Health check for all security middleware
 * 
 * Note: This is a helper function that users can replicate in their own code
 * using the individual middleware exports to avoid module loading issues.
 * 
 * Example:
 * ```typescript
 * import { redisClient, generateCSRFToken, validationSchemas, sanitizeString, detectSQLInjection } from '@paulweezydesign/add-auth';
 * 
 * async function securityHealthCheck() {
 *   const results = { redis: false, csrf: false, validation: false, xss: false, sqlInjection: false };
 *   
 *   try {
 *     await redisClient.ping();
 *     results.redis = true;
 *   } catch (error) {
 *     results.redis = false;
 *   }
 *   
 *   // ... more checks
 *   return results;
 * }
 * ```
 */

export const securityHealthCheck = async () => {
  const results = {
    redis: false,
    csrf: false,
    validation: false,
    xss: false,
    sqlInjection: false
  };

  try {
    await redisClient.ping();
    results.redis = true;
  } catch (error) {
    results.redis = false;
  }

  try {
    await generateCSRFToken('test-session');
    results.csrf = true;
  } catch (error) {
    results.csrf = false;
  }

  try {
    const testData = { email: 'test@example.com' };
    const { error } = validationSchemas.passwordResetRequest.validate(testData);
    results.validation = !error;
  } catch (error) {
    results.validation = false;
  }

  try {
    const testInput = '<script>alert("test")</script>';
    const sanitized = sanitizeString(testInput);
    results.xss = !sanitized.includes('<script>');
  } catch (error) {
    results.xss = false;
  }

  try {
    const testInput = "'; DROP TABLE users; --";
    const detection = detectSQLInjection(testInput);
    results.sqlInjection = detection.detected;
  } catch (error) {
    results.sqlInjection = false;
  }

  return results;
};

// Auth middleware
export {
  authenticate,
  authenticateToken,
  optionalAuth,
  optionalAuthenticate,
} from './authenticate';
export { handleAuthErrors } from './auth';
export { globalErrorHandler } from './errorHandler';
export {
  authorize,
  requireAuth,
  requireRole,
  requirePermission,
  requireRoleOrPermission,
  requireOwnership,
  requireAdmin,
  requireModerator,
  requireTrustScore,
  hasPermission,
  getUserRoles,
  getUserPermissions,
} from './authorize';

/**
 * Default export with common utilities
 * Note: Prefer named imports for better tree-shaking
 */
export default {
  // Individual exports are preferred over this default export
  // Use: import { rateLimiters, csrfProtection } from '@paulweezydesign/add-auth';
};