import type { Request, Response, NextFunction } from 'express';
import bcrypt from 'bcryptjs';
import crypto from 'crypto';
import { authDb, type UserRecord } from './database.ts';

export interface AuthenticatedRequest extends Request {
  user?: UserRecord;
  sessionToken?: string;
}

const SALT_ROUNDS = 12;

export const auth = {
  /**
   * Hash a plaintext password with bcrypt (12 rounds)
   */
  async hashPassword(password: string): Promise<string> {
    const salt = await bcrypt.genSalt(SALT_ROUNDS);
    return bcrypt.hash(password, salt);
  },

  /**
   * Compare plaintext password with stored bcrypt hash
   */
  async comparePassword(password: string, hash: string): Promise<boolean> {
    return bcrypt.compare(password, hash);
  },

  /**
   * Validate password strength criteria
   */
  validatePasswordStrength(password: string): { isValid: boolean; message?: string } {
    if (!password || password.length < 8) {
      return { isValid: false, message: 'Password must be at least 8 characters long.' };
    }
    if (password.length > 128) {
      return { isValid: false, message: 'Password cannot exceed 128 characters.' };
    }
    // Check at least one uppercase or number or special character
    const hasNumber = /\d/.test(password);
    const hasUpperOrSpecial = /[A-Z!@#$%^&*()_+\-=[\]{};':"\\|,.<>/?]/.test(password);
    if (!hasNumber && !hasUpperOrSpecial) {
      return { isValid: false, message: 'Password must contain at least one number or special symbol.' };
    }
    return { isValid: true };
  },

  /**
   * Validate email format
   */
  validateEmail(email: string): boolean {
    const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return re.test(email);
  },

  /**
   * Hash token for safe password reset comparison
   */
  hashToken(token: string): string {
    return crypto.createHash('sha256').update(token).digest('hex');
  },

  /**
   * Check if outgoing email delivery (SMTP/Resend) is configured
   */
  isEmailDeliveryConfigured(): boolean {
    const hasSmtp = Boolean(process.env.SMTP_HOST && process.env.SMTP_USER);
    const hasSendGrid = Boolean(process.env.SENDGRID_API_KEY);
    const hasResend = Boolean(process.env.RESEND_API_KEY);
    return hasSmtp || hasSendGrid || hasResend;
  },

  /**
   * Get cookie options based on environment
   */
  getCookieOptions(rememberMe = false) {
    const isProd = process.env.NODE_ENV === 'production';
    const maxAge = rememberMe ? 7 * 24 * 60 * 60 * 1000 : 24 * 60 * 60 * 1000;
    return {
      httpOnly: true,
      secure: isProd,
      sameSite: 'lax' as const,
      maxAge,
      path: '/',
    };
  },

  /**
   * Extract session token from HttpOnly cookie or Authorization: Bearer header
   */
  extractToken(req: Request): string | null {
    // 1. Check cookies (cookie-parser populates req.cookies)
    if (req.cookies && req.cookies['sentinel_token']) {
      return req.cookies['sentinel_token'];
    }

    // 2. Check Authorization header
    const authHeader = req.headers.authorization;
    if (authHeader && authHeader.startsWith('Bearer ')) {
      return authHeader.substring(7).trim();
    }

    // 3. Check custom header x-sentinel-token
    const customHeader = req.headers['x-sentinel-token'];
    if (typeof customHeader === 'string' && customHeader) {
      return customHeader.trim();
    }

    return null;
  },

  /**
   * Express middleware to authenticate optional or required user
   */
  authenticate(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    const token = auth.extractToken(req);
    if (!token) {
      return next();
    }

    const session = authDb.getSession(token);
    if (!session) {
      return next();
    }

    const user = authDb.findUserById(session.user_id);
    if (!user || !user.is_active) {
      return next();
    }

    req.user = user;
    req.sessionToken = token;
    next();
  },

  /**
   * Middleware requiring an authenticated user
   */
  requireAuth(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    if (!req.user) {
      return res.status(401).json({
        error: 'UNAUTHORIZED',
        message: 'Authentication required. Please sign in to access this resource.',
      });
    }
    next();
  },

  /**
   * Middleware requiring admin role
   */
  requireAdmin(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    if (!req.user) {
      return res.status(401).json({
        error: 'UNAUTHORIZED',
        message: 'Authentication required.',
      });
    }

    if (req.user.role !== 'admin') {
      return res.status(403).json({
        error: 'FORBIDDEN',
        message: 'Administrator privileges are required for this action.',
      });
    }

    next();
  },
};
