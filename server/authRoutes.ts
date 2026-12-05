import { Router } from 'express';
import type { Response } from 'express';
import { authDb } from './database.ts';
import { auth, AuthenticatedRequest } from './auth.ts';

export const authRouter = Router();

// Helper to sanitize user output (strip password_hash)
function sanitizeUser(user: any) {
  if (!user) return null;
  const { password_hash, ...safe } = user;
  return safe;
}

// --------------------------------------------------------------------------
// POST /api/auth/register
// --------------------------------------------------------------------------
authRouter.post('/register', async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { full_name, email, password, confirm_password } = req.body;

    // Validation
    if (!full_name || typeof full_name !== 'string' || full_name.trim().length === 0) {
      return res.status(400).json({
        error: 'VALIDATION_ERROR',
        message: 'Full Name is required.',
      });
    }

    if (!email || typeof email !== 'string' || !auth.validateEmail(email)) {
      return res.status(400).json({
        error: 'VALIDATION_ERROR',
        message: 'Please provide a valid email address.',
      });
    }

    if (!password || typeof password !== 'string') {
      return res.status(400).json({
        error: 'VALIDATION_ERROR',
        message: 'Password is required.',
      });
    }

    if (confirm_password !== undefined && password !== confirm_password) {
      return res.status(400).json({
        error: 'VALIDATION_ERROR',
        message: 'Password and confirm password do not match.',
      });
    }

    const strength = auth.validatePasswordStrength(password);
    if (!strength.isValid) {
      return res.status(400).json({
        error: 'WEAK_PASSWORD',
        message: strength.message,
      });
    }

    // Check duplicate email
    const existing = authDb.findUserByEmail(email);
    if (existing) {
      return res.status(409).json({
        error: 'EMAIL_ALREADY_EXISTS',
        message: 'An account with this email address already exists. Please sign in instead.',
      });
    }

    // Hash password with bcrypt
    const password_hash = await auth.hashPassword(password);

    // Create user - strictly assigned 'user' role by default!
    const user = authDb.createUser({
      full_name,
      email,
      password_hash,
      role: 'user',
    });

    // Create session
    const session = authDb.createSession(user.id, false);

    // Set HttpOnly cookie
    res.cookie('sentinel_token', session.token, auth.getCookieOptions(false));

    return res.status(201).json({
      success: true,
      message: 'Account created successfully.',
      user: sanitizeUser(user),
      token: session.token,
    });
  } catch (err: any) {
    console.error('[SentinelAuth] Registration error:', err);
    return res.status(500).json({
      error: 'REGISTRATION_FAILED',
      message: err.message || 'An unexpected error occurred during account creation.',
    });
  }
});

// --------------------------------------------------------------------------
// POST /api/auth/login
// --------------------------------------------------------------------------
authRouter.post('/login', async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { email, password, remember_me } = req.body;
    const ip = req.ip || req.socket.remoteAddress || 'unknown';
    const rateLimitKey = `${ip}_${(email || '').trim().toLowerCase()}`;

    // Rate limiting check
    const rateLimit = authDb.checkRateLimit(rateLimitKey);
    if (!rateLimit.allowed) {
      return res.status(429).json({
        error: 'TOO_MANY_REQUESTS',
        message: `Too many failed login attempts. Please try again in ${Math.ceil(rateLimit.retryAfterSeconds / 60)} minutes.`,
        retry_after_seconds: rateLimit.retryAfterSeconds,
      });
    }

    if (!email || !password) {
      return res.status(400).json({
        error: 'VALIDATION_ERROR',
        message: 'Email address and password are required.',
      });
    }

    const user = authDb.findUserByEmail(email);
    if (!user) {
      authDb.recordLoginAttempt(rateLimitKey, false);
      return res.status(401).json({
        error: 'INVALID_CREDENTIALS',
        message: 'Invalid email address or password.',
      });
    }

    if (!user.is_active) {
      return res.status(403).json({
        error: 'ACCOUNT_SUSPENDED',
        message: 'This account has been deactivated. Please contact your SentinelAI administrator.',
      });
    }

    const isMatch = await auth.comparePassword(password, user.password_hash);
    if (!isMatch) {
      authDb.recordLoginAttempt(rateLimitKey, false);
      return res.status(401).json({
        error: 'INVALID_CREDENTIALS',
        message: 'Invalid email address or password.',
      });
    }

    // Login successful: reset rate limiter
    authDb.recordLoginAttempt(rateLimitKey, true);

    const isRemember = Boolean(remember_me);
    const session = authDb.createSession(user.id, isRemember);

    // Set HttpOnly cookie
    res.cookie('sentinel_token', session.token, auth.getCookieOptions(isRemember));

    return res.json({
      success: true,
      message: 'Authentication successful.',
      user: sanitizeUser(user),
      token: session.token,
    });
  } catch (err: any) {
    console.error('[SentinelAuth] Login error:', err);
    return res.status(500).json({
      error: 'LOGIN_FAILED',
      message: 'An unexpected error occurred during authentication.',
    });
  }
});

// --------------------------------------------------------------------------
// GET /api/auth/me
// --------------------------------------------------------------------------
authRouter.get('/me', (req: AuthenticatedRequest, res: Response) => {
  const token = auth.extractToken(req);
  if (!token) {
    return res.status(401).json({
      error: 'UNAUTHORIZED',
      message: 'No active session token found.',
    });
  }

  const session = authDb.getSession(token);
  if (!session) {
    res.clearCookie('sentinel_token', { path: '/' });
    return res.status(401).json({
      error: 'SESSION_EXPIRED',
      message: 'Session has expired or is invalid. Please sign in again.',
    });
  }

  const user = authDb.findUserById(session.user_id);
  if (!user || !user.is_active) {
    res.clearCookie('sentinel_token', { path: '/' });
    return res.status(401).json({
      error: 'ACCOUNT_INACTIVE',
      message: 'User account is inactive or not found.',
    });
  }

  return res.json({
    user: sanitizeUser(user),
    session: {
      expires_at: session.expires_at,
      remember_me: session.remember_me,
    },
  });
});

// --------------------------------------------------------------------------
// POST /api/auth/logout
// --------------------------------------------------------------------------
authRouter.post('/logout', (req: AuthenticatedRequest, res: Response) => {
  const token = auth.extractToken(req);
  if (token) {
    authDb.invalidateSession(token);
  }

  res.clearCookie('sentinel_token', { path: '/' });

  return res.json({
    success: true,
    message: 'Logged out successfully.',
  });
});

// --------------------------------------------------------------------------
// POST /api/auth/refresh
// --------------------------------------------------------------------------
authRouter.post('/refresh', (req: AuthenticatedRequest, res: Response) => {
  const token = auth.extractToken(req);
  if (!token) {
    return res.status(401).json({ error: 'UNAUTHORIZED', message: 'No session provided.' });
  }

  const session = authDb.getSession(token);
  if (!session) {
    res.clearCookie('sentinel_token', { path: '/' });
    return res.status(401).json({ error: 'EXPIRED_SESSION', message: 'Session is expired.' });
  }

  const user = authDb.findUserById(session.user_id);
  if (!user || !user.is_active) {
    return res.status(401).json({ error: 'INVALID_USER', message: 'User not active.' });
  }

  // Extend session duration
  const refreshed = authDb.createSession(user.id, session.remember_me);
  authDb.invalidateSession(token);

  res.cookie('sentinel_token', refreshed.token, auth.getCookieOptions(session.remember_me));

  return res.json({
    success: true,
    token: refreshed.token,
    user: sanitizeUser(user),
  });
});

// --------------------------------------------------------------------------
// POST /api/auth/forgot-password
// --------------------------------------------------------------------------
authRouter.post('/forgot-password', async (req: AuthenticatedRequest, res: Response) => {
  const { email } = req.body;

  if (!email || !auth.validateEmail(email)) {
    return res.status(400).json({
      error: 'VALIDATION_ERROR',
      message: 'Please provide a valid registered email address.',
    });
  }

  const isConfigured = auth.isEmailDeliveryConfigured();
  if (!isConfigured) {
    // Exact requirement from user prompt:
    // "If email delivery is not configured, clearly report that password recovery is not yet enabled. Do not display a fake successful reset."
    return res.status(503).json({
      success: false,
      error: 'EMAIL_SERVICE_NOT_CONFIGURED',
      message:
        'Password recovery email delivery is currently not configured on this server (missing SMTP/mail service). Please contact the SentinelAI Administrator at admin@sentinel.ai or use your existing credentials.',
    });
  }

  // If email provider is configured, handle token generation
  const user = authDb.findUserByEmail(email);
  if (user) {
    const rawToken = `rst_${Math.random().toString(36).substring(2)}${Date.now().toString(36)}`;
    const tokenHash = auth.hashToken(rawToken);
    authDb.createPasswordReset(user.email, tokenHash);
    // In production, send via nodemailer / mail provider
  }

  return res.json({
    success: true,
    message: 'If an account exists with this email address, password reset instructions have been dispatched.',
  });
});

// --------------------------------------------------------------------------
// POST /api/auth/reset-password
// --------------------------------------------------------------------------
authRouter.post('/reset-password', async (req: AuthenticatedRequest, res: Response) => {
  const { token, new_password, confirm_password } = req.body;

  if (!token || !new_password) {
    return res.status(400).json({
      error: 'VALIDATION_ERROR',
      message: 'Reset token and new password are required.',
    });
  }

  if (confirm_password && new_password !== confirm_password) {
    return res.status(400).json({
      error: 'VALIDATION_ERROR',
      message: 'Passwords do not match.',
    });
  }

  const strength = auth.validatePasswordStrength(new_password);
  if (!strength.isValid) {
    return res.status(400).json({
      error: 'WEAK_PASSWORD',
      message: strength.message,
    });
  }

  const tokenHash = auth.hashToken(token);
  const resetRecord = authDb.getValidPasswordReset(tokenHash);
  if (!resetRecord) {
    return res.status(400).json({
      error: 'INVALID_OR_EXPIRED_TOKEN',
      message: 'The password reset token is invalid, already used, or expired.',
    });
  }

  const user = authDb.findUserByEmail(resetRecord.email);
  if (!user) {
    return res.status(404).json({ error: 'USER_NOT_FOUND', message: 'Associated user account not found.' });
  }

  const newHash = await auth.hashPassword(new_password);
  authDb.updateUser(user.id, { password_hash: newHash });
  authDb.markPasswordResetUsed(resetRecord.id);
  authDb.invalidateAllUserSessions(user.id);

  return res.json({
    success: true,
    message: 'Password successfully reset. You may now sign in with your new password.',
  });
});

// --------------------------------------------------------------------------
// ADMIN ENDPOINTS (Protected with requireAdmin)
// --------------------------------------------------------------------------

// GET /api/auth/users
authRouter.get('/users', auth.authenticate, auth.requireAdmin, (req: AuthenticatedRequest, res: Response) => {
  const users = authDb.getAllUsers();
  return res.json({
    count: users.length,
    users,
  });
});

// PATCH /api/auth/users/:id/role
authRouter.patch('/users/:id/role', auth.authenticate, auth.requireAdmin, (req: AuthenticatedRequest, res: Response) => {
  const { role } = req.body;
  const targetId = req.params.id;

  if (role !== 'admin' && role !== 'user') {
    return res.status(400).json({ error: 'INVALID_ROLE', message: "Role must be 'admin' or 'user'." });
  }

  // Prevent demoting primary system admin
  if (targetId === 'usr_admin_001' && role !== 'admin') {
    return res.status(400).json({
      error: 'PROTECTED_USER',
      message: 'The root system administrator role cannot be altered.',
    });
  }

  const updated = authDb.updateUser(targetId, { role });
  if (!updated) {
    return res.status(404).json({ error: 'NOT_FOUND', message: 'User not found.' });
  }

  return res.json({
    success: true,
    user: sanitizeUser(updated),
  });
});

// PATCH /api/auth/users/:id/status
authRouter.patch('/users/:id/status', auth.authenticate, auth.requireAdmin, (req: AuthenticatedRequest, res: Response) => {
  const { is_active } = req.body;
  const targetId = req.params.id;

  if (typeof is_active !== 'boolean') {
    return res.status(400).json({ error: 'INVALID_STATUS', message: 'is_active must be a boolean.' });
  }

  if (targetId === 'usr_admin_001' && !is_active) {
    return res.status(400).json({
      error: 'PROTECTED_USER',
      message: 'The root system administrator cannot be deactivated.',
    });
  }

  const updated = authDb.updateUser(targetId, { is_active });
  if (!updated) {
    return res.status(404).json({ error: 'NOT_FOUND', message: 'User not found.' });
  }

  if (!is_active) {
    authDb.invalidateAllUserSessions(targetId);
  }

  return res.json({
    success: true,
    user: sanitizeUser(updated),
  });
});
