import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import bcrypt from 'bcryptjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DATA_DIR = path.resolve(__dirname, '../data');
const DB_FILE = path.resolve(DATA_DIR, 'sentinel_auth_db.json');

export interface UserRecord {
  id: string;
  full_name: string;
  email: string;
  password_hash: string;
  role: 'admin' | 'user';
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface UserSessionRecord {
  token: string;
  user_id: string;
  expires_at: string;
  created_at: string;
  remember_me: boolean;
}

export interface PasswordResetRecord {
  id: string;
  email: string;
  token_hash: string;
  expires_at: string;
  used: boolean;
  created_at: string;
}

export interface LoginAttemptRecord {
  key: string; // ip + email
  attempts: number;
  last_attempt: number;
  locked_until?: number;
}

interface DatabaseSchema {
  version: number;
  users: UserRecord[];
  sessions: UserSessionRecord[];
  password_resets: PasswordResetRecord[];
  login_attempts: Record<string, LoginAttemptRecord>;
}

class SentinelDatabase {
  private data: DatabaseSchema;
  private saveTimeout: NodeJS.Timeout | null = null;

  constructor() {
    this.data = {
      version: 1,
      users: [],
      sessions: [],
      password_resets: [],
      login_attempts: {},
    };
    this.init();
  }

  private init() {
    try {
      if (!fs.existsSync(DATA_DIR)) {
        fs.mkdirSync(DATA_DIR, { recursive: true });
      }

      if (fs.existsSync(DB_FILE)) {
        const raw = fs.readFileSync(DB_FILE, 'utf-8');
        const parsed = JSON.parse(raw);
        this.data = {
          version: parsed.version || 1,
          users: parsed.users || [],
          sessions: parsed.sessions || [],
          password_resets: parsed.password_resets || [],
          login_attempts: parsed.login_attempts || {},
        };
      }
    } catch (err) {
      console.warn('[SentinelAuthDB] Failed to load existing auth database, initializing default schema:', err);
    }

    this.ensureDefaultSeedUsers();
  }

  public flushSync() {
    try {
      if (!fs.existsSync(DATA_DIR)) {
        fs.mkdirSync(DATA_DIR, { recursive: true });
      }
      const tempFile = `${DB_FILE}.tmp`;
      fs.writeFileSync(tempFile, JSON.stringify(this.data, null, 2), 'utf-8');
      fs.renameSync(tempFile, DB_FILE);
    } catch (err) {
      console.error('[SentinelAuthDB] Failed to persist auth database to disk:', err);
    }
  }

  private save(immediate = false) {
    if (immediate) {
      if (this.saveTimeout) clearTimeout(this.saveTimeout);
      this.flushSync();
      return;
    }
    if (this.saveTimeout) clearTimeout(this.saveTimeout);
    this.saveTimeout = setTimeout(() => {
      this.flushSync();
    }, 50);
  }

  private ensureDefaultSeedUsers() {
    const adminExists = this.data.users.some((u) => u.email.toLowerCase() === 'admin@sentinel.ai');
    if (!adminExists) {
      const adminSalt = bcrypt.genSaltSync(12);
      const adminHash = bcrypt.hashSync('SentinelAdmin2026!', adminSalt);
      this.data.users.push({
        id: 'usr_admin_001',
        full_name: 'Sentinel System Administrator',
        email: 'admin@sentinel.ai',
        password_hash: adminHash,
        role: 'admin',
        is_active: true,
        created_at: new Date('2026-01-01T00:00:00Z').toISOString(),
        updated_at: new Date('2026-01-01T00:00:00Z').toISOString(),
      });
    }

    const userExists = this.data.users.some((u) => u.email.toLowerCase() === 'analyst@sentinel.ai');
    if (!userExists) {
      const userSalt = bcrypt.genSaltSync(12);
      const userHash = bcrypt.hashSync('SentinelUser2026!', userSalt);
      this.data.users.push({
        id: 'usr_analyst_002',
        full_name: 'Clinical ML Reliability Analyst',
        email: 'analyst@sentinel.ai',
        password_hash: userHash,
        role: 'user',
        is_active: true,
        created_at: new Date('2026-02-15T00:00:00Z').toISOString(),
        updated_at: new Date('2026-02-15T00:00:00Z').toISOString(),
      });
    }

    this.save();
  }

  // --- USERS TABLE METHODS ---
  public findUserByEmail(email: string): UserRecord | undefined {
    const normalized = email.trim().toLowerCase();
    return this.data.users.find((u) => u.email.toLowerCase() === normalized);
  }

  public findUserById(id: string): UserRecord | undefined {
    return this.data.users.find((u) => u.id === id);
  }

  public createUser(params: {
    full_name: string;
    email: string;
    password_hash: string;
    role?: 'admin' | 'user';
  }): UserRecord {
    const normalizedEmail = params.email.trim().toLowerCase();
    if (this.findUserByEmail(normalizedEmail)) {
      throw new Error('A user with this email address already exists.');
    }

    const now = new Date().toISOString();
    const newUser: UserRecord = {
      id: `usr_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
      full_name: params.full_name.trim(),
      email: normalizedEmail,
      password_hash: params.password_hash,
      role: params.role || 'user', // Default is strictly 'user'
      is_active: true,
      created_at: now,
      updated_at: now,
    };

    this.data.users.push(newUser);
    this.save(true);
    return newUser;
  }

  public updateUser(id: string, updates: Partial<Omit<UserRecord, 'id' | 'created_at'>>): UserRecord | null {
    const idx = this.data.users.findIndex((u) => u.id === id);
    if (idx === -1) return null;

    const current = this.data.users[idx];
    const updated: UserRecord = {
      ...current,
      ...updates,
      email: updates.email ? updates.email.trim().toLowerCase() : current.email,
      updated_at: new Date().toISOString(),
    };

    this.data.users[idx] = updated;
    this.save(true);
    return updated;
  }

  public getAllUsers(): Omit<UserRecord, 'password_hash'>[] {
    return this.data.users.map(({ password_hash, ...rest }) => rest);
  }

  // --- SESSIONS TABLE METHODS ---
  public createSession(userId: string, rememberMe = false): UserSessionRecord {
    const now = Date.now();
    const durationMs = rememberMe ? 7 * 24 * 60 * 60 * 1000 : 24 * 60 * 60 * 1000;
    const expiresAt = new Date(now + durationMs).toISOString();

    const token = `stnl_${Math.random().toString(36).substring(2)}${Date.now().toString(36)}${Math.random().toString(36).substring(2)}`;

    const session: UserSessionRecord = {
      token,
      user_id: userId,
      expires_at: expiresAt,
      created_at: new Date(now).toISOString(),
      remember_me: rememberMe,
    };

    this.data.sessions.push(session);
    // Housekeeping: remove expired sessions
    this.cleanupExpiredSessions();
    this.save();
    return session;
  }

  public getSession(token: string): UserSessionRecord | null {
    const session = this.data.sessions.find((s) => s.token === token);
    if (!session) return null;

    if (new Date(session.expires_at).getTime() < Date.now()) {
      this.invalidateSession(token);
      return null;
    }
    return session;
  }

  public invalidateSession(token: string): boolean {
    const initialLen = this.data.sessions.length;
    this.data.sessions = this.data.sessions.filter((s) => s.token !== token);
    if (this.data.sessions.length !== initialLen) {
      this.save();
      return true;
    }
    return false;
  }

  public invalidateAllUserSessions(userId: string): void {
    this.data.sessions = this.data.sessions.filter((s) => s.user_id !== userId);
    this.save();
  }

  private cleanupExpiredSessions() {
    const now = Date.now();
    this.data.sessions = this.data.sessions.filter(
      (s) => new Date(s.expires_at).getTime() > now
    );
  }

  // --- RATE LIMITING ---
  public checkRateLimit(key: string): { allowed: boolean; remainingAttempts: number; retryAfterSeconds: number } {
    const now = Date.now();
    const lockDurationMs = 15 * 60 * 1000; // 15 minutes lockout
    const maxAttempts = 5;

    const record = this.data.login_attempts[key];
    if (!record) {
      return { allowed: true, remainingAttempts: maxAttempts, retryAfterSeconds: 0 };
    }

    if (record.locked_until && record.locked_until > now) {
      const retryAfterSeconds = Math.ceil((record.locked_until - now) / 1000);
      return { allowed: false, remainingAttempts: 0, retryAfterSeconds };
    }

    // Reset attempts if last attempt was over 15 minutes ago
    if (now - record.last_attempt > lockDurationMs) {
      delete this.data.login_attempts[key];
      return { allowed: true, remainingAttempts: maxAttempts, retryAfterSeconds: 0 };
    }

    if (record.attempts >= maxAttempts) {
      record.locked_until = now + lockDurationMs;
      this.save();
      return {
        allowed: false,
        remainingAttempts: 0,
        retryAfterSeconds: Math.ceil(lockDurationMs / 1000),
      };
    }

    return {
      allowed: true,
      remainingAttempts: maxAttempts - record.attempts,
      retryAfterSeconds: 0,
    };
  }

  public recordLoginAttempt(key: string, success: boolean): void {
    const now = Date.now();
    if (success) {
      delete this.data.login_attempts[key];
    } else {
      const existing = this.data.login_attempts[key] || {
        key,
        attempts: 0,
        last_attempt: now,
      };
      existing.attempts += 1;
      existing.last_attempt = now;
      if (existing.attempts >= 5) {
        existing.locked_until = now + 15 * 60 * 1000;
      }
      this.data.login_attempts[key] = existing;
    }
    this.save();
  }

  // --- PASSWORD RESETS ---
  public createPasswordReset(email: string, tokenHash: string): PasswordResetRecord {
    const record: PasswordResetRecord = {
      id: `rst_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
      email: email.trim().toLowerCase(),
      token_hash: tokenHash,
      expires_at: new Date(Date.now() + 60 * 60 * 1000).toISOString(), // 1 hour
      used: false,
      created_at: new Date().toISOString(),
    };
    this.data.password_resets.push(record);
    this.save();
    return record;
  }

  public getValidPasswordReset(tokenHash: string): PasswordResetRecord | null {
    const now = Date.now();
    const rst = this.data.password_resets.find(
      (r) => r.token_hash === tokenHash && !r.used && new Date(r.expires_at).getTime() > now
    );
    return rst || null;
  }

  public markPasswordResetUsed(id: string): void {
    const rst = this.data.password_resets.find((r) => r.id === id);
    if (rst) {
      rst.used = true;
      this.save();
    }
  }
}

export const authDb = new SentinelDatabase();
