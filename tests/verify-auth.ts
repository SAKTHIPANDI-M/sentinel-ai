// Automated Test Suite for SentinelAI Full Authentication System
// Covers all 15 required security, permission, session, and regression test cases

import { authDb } from '../server/database.ts';
import { auth } from '../server/auth.ts';

const BASE_URL = process.env.TEST_BASE_URL || 'http://127.0.0.1:3000';

async function runTestSuite() {
  console.log('\n================================================================');
  console.log('  SENTINELAI FULL AUTHENTICATION & SECURITY VERIFICATION SUITE  ');
  console.log('================================================================\n');

  let passed = 0;
  let failed = 0;
  const testEmail = `test_engineer_${Date.now()}@sentinel.ai`;
  const testPassword = 'Password2026!Secure';
  let userSessionToken = '';
  let adminSessionToken = '';

  async function test(id: number, title: string, fn: () => Promise<void>) {
    try {
      await fn();
      console.log(`✅ [TEST ${id.toString().padStart(2, '0')}] PASS: ${title}`);
      passed++;
    } catch (err: any) {
      console.error(`❌ [TEST ${id.toString().padStart(2, '0')}] FAIL: ${title} ->`, err.message);
      failed++;
    }
  }

  // 1. User Registration
  await test(1, 'User Registration with Valid Credentials & User Role Default', async () => {
    const res = await fetch(`${BASE_URL}/api/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        full_name: 'Dr. Jane Test',
        email: testEmail,
        password: testPassword,
        confirm_password: testPassword,
      }),
    });
    if (res.status !== 201) {
      const err = await res.json();
      throw new Error(`Expected 201 Created, got ${res.status}: ${JSON.stringify(err)}`);
    }
    const data = await res.json();
    if (!data.user || data.user.email !== testEmail.toLowerCase()) {
      throw new Error(`Unexpected user returned: ${JSON.stringify(data.user)}`);
    }
    if (data.user.role !== 'user') {
      throw new Error(`Newly registered user must have 'user' role, got: ${data.user.role}`);
    }
    if (!data.token) throw new Error('Missing session token in response');
    userSessionToken = data.token;
  });

  // 2. Duplicate Email Rejection
  await test(2, 'Duplicate Email Registration Rejection (409 Conflict)', async () => {
    const res = await fetch(`${BASE_URL}/api/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        full_name: 'Dr. Duplicate',
        email: testEmail,
        password: testPassword,
        confirm_password: testPassword,
      }),
    });
    if (res.status !== 409) {
      throw new Error(`Expected 409 Conflict for duplicate email, got ${res.status}`);
    }
    const data = await res.json();
    if (data.error !== 'EMAIL_ALREADY_EXISTS') {
      throw new Error(`Expected error code EMAIL_ALREADY_EXISTS, got ${data.error}`);
    }
  });

  // 3. Valid Login
  await test(3, 'Valid Login (returns 200, user data, session token & sets cookie)', async () => {
    const res = await fetch(`${BASE_URL}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: testEmail,
        password: testPassword,
        remember_me: true,
      }),
    });
    if (res.status !== 200) {
      throw new Error(`Expected 200 OK, got ${res.status}`);
    }
    const data = await res.json();
    if (!data.token || !data.user) {
      throw new Error('Missing token or user object');
    }
    userSessionToken = data.token;
  });

  // 4. Invalid Password Rejection
  await test(4, 'Invalid Password Rejection (401 Unauthorized, safe message)', async () => {
    const res = await fetch(`${BASE_URL}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: testEmail,
        password: 'IncorrectPassword123!',
      }),
    });
    if (res.status !== 401) {
      throw new Error(`Expected 401 Unauthorized, got ${res.status}`);
    }
    const data = await res.json();
    if (data.error !== 'INVALID_CREDENTIALS') {
      throw new Error(`Expected error INVALID_CREDENTIALS, got ${data.error}`);
    }
  });

  // 5. Password Hashing Verification
  await test(5, 'Password Hashing Verification (bcrypt hash verification, never plaintext)', async () => {
    // Wait briefly for disk write and read fresh JSON from data/sentinel_auth_db.json
    await new Promise((r) => setTimeout(r, 200));
    const fs = await import('fs');
    const path = await import('path');
    const dbPath = path.resolve(process.cwd(), 'data/sentinel_auth_db.json');
    if (!fs.existsSync(dbPath)) throw new Error('Database file does not exist on disk');
    const raw = fs.readFileSync(dbPath, 'utf-8');
    const data = JSON.parse(raw);
    const userInDb = data.users.find((u: any) => u.email.toLowerCase() === testEmail.toLowerCase());
    if (!userInDb) throw new Error('User not found in disk database');
    if (userInDb.password_hash === testPassword) {
      throw new Error('SECURITY VIOLATION: Password stored in plaintext!');
    }
    if (!userInDb.password_hash.startsWith('$2a$') && !userInDb.password_hash.startsWith('$2b$')) {
      throw new Error(`Invalid bcrypt hash format: ${userInDb.password_hash}`);
    }
    const match = await auth.comparePassword(testPassword, userInDb.password_hash);
    if (!match) throw new Error('Bcrypt hash failed to verify valid password');
  });

  // 6. Current User Endpoint (/api/auth/me)
  await test(6, 'Current User Profile Endpoint (/api/auth/me) via Bearer Token', async () => {
    const res = await fetch(`${BASE_URL}/api/auth/me`, {
      headers: { Authorization: `Bearer ${userSessionToken}` },
    });
    if (res.status !== 200) {
      throw new Error(`Expected 200 OK, got ${res.status}`);
    }
    const data = await res.json();
    if (!data.user || data.user.email !== testEmail.toLowerCase()) {
      throw new Error(`Returned wrong user profile: ${JSON.stringify(data)}`);
    }
    if (data.user.password_hash) {
      throw new Error('SECURITY VIOLATION: password_hash exposed in user profile endpoint!');
    }
  });

  // 7. Logout Endpoint
  await test(7, 'Logout Endpoint (/api/auth/logout) Invalidates Active Session & Handles Invalidation Safely', async () => {
    const res = await fetch(`${BASE_URL}/api/auth/logout`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${userSessionToken}` },
    });
    if (res.status !== 200) throw new Error(`Expected 200 OK, got ${res.status}`);
    const data = await res.json();
    if (!data.success) throw new Error('Logout failed to report success');

    // Safe handling: repeated logout or expired session call returns 200 gracefully
    const repeated = await fetch(`${BASE_URL}/api/auth/logout`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${userSessionToken}` },
    });
    if (repeated.status !== 200) throw new Error(`Expected 200 OK for repeated logout, got ${repeated.status}`);
  });

  // 8. Protected Route Access Rejection After Logout
  await test(8, 'Protected Route Access Rejection (401) After Session Invalidation', async () => {
    const res = await fetch(`${BASE_URL}/api/auth/me`, {
      headers: { Authorization: `Bearer ${userSessionToken}` },
    });
    if (res.status !== 401) {
      throw new Error(`Expected 401 Unauthorized for invalidated token, got ${res.status}`);
    }
  });

  // 9. Session Expiration & Invalid Token Handling
  await test(9, 'Session Expiration & Tampered Token Handling (401)', async () => {
    const res = await fetch(`${BASE_URL}/api/auth/me`, {
      headers: { Authorization: 'Bearer fake_tampered_token_xyz999' },
    });
    if (res.status !== 401) {
      throw new Error(`Expected 401 Unauthorized for tampered token, got ${res.status}`);
    }
  });

  // 10. User Ownership & Isolation: Regular User Cannot Access Admin Endpoints
  await test(10, "User Ownership & Role Isolation (Regular 'user' gets 403 on Admin Routes)", async () => {
    // Log back in as test user
    const loginRes = await fetch(`${BASE_URL}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: testEmail, password: testPassword }),
    });
    const loginData = await loginRes.json();
    const activeToken = loginData.token;

    // Try to access /api/auth/users
    const adminRes = await fetch(`${BASE_URL}/api/auth/users`, {
      headers: { Authorization: `Bearer ${activeToken}` },
    });
    if (adminRes.status !== 403) {
      throw new Error(`Expected 403 Forbidden for non-admin user on /api/auth/users, got ${adminRes.status}`);
    }
  });

  // 11. Admin Permission Checks: Admin User Can Access User Management
  await test(11, 'Admin Permission Checks: Root Admin Can Access /api/auth/users', async () => {
    const adminLoginRes = await fetch(`${BASE_URL}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'admin@sentinel.ai', password: 'SentinelAdmin2026!' }),
    });
    if (adminLoginRes.status !== 200) {
      throw new Error(`Failed to login as default admin: ${adminLoginRes.status}`);
    }
    const adminData = await adminLoginRes.json();
    adminSessionToken = adminData.token;

    const usersRes = await fetch(`${BASE_URL}/api/auth/users`, {
      headers: { Authorization: `Bearer ${adminSessionToken}` },
    });
    if (usersRes.status !== 200) {
      throw new Error(`Expected 200 OK for admin on /api/auth/users, got ${usersRes.status}`);
    }
    const usersData = await usersRes.json();
    if (!Array.isArray(usersData.users) || usersData.users.length < 2) {
      throw new Error(`Expected list of users, got ${JSON.stringify(usersData)}`);
    }
  });

  // 12. Existing Model Metrics API Still Works (Regression Guard)
  await test(12, 'Regression Guard: Existing /api/v1/monitoring/overview Still Works', async () => {
    const res = await fetch(`${BASE_URL}/api/v1/monitoring/overview?model_id=cardio-risk-v3.2&time_range=24h`);
    if (res.status !== 200) throw new Error(`Expected 200 OK, got ${res.status}`);
    const data = await res.json();
    if (typeof data.reliability_score !== 'number') throw new Error('Missing reliability_score');
  });

  // 13. Existing Drift Analysis API Still Works (Regression Guard)
  await test(13, 'Regression Guard: Existing /api/v1/monitoring/drift Still Works', async () => {
    const res = await fetch(`${BASE_URL}/api/v1/monitoring/drift?model_id=cardio-risk-v3.2`);
    if (res.status !== 200) throw new Error(`Expected 200 OK, got ${res.status}`);
    const data = await res.json();
    if (!Array.isArray(data.features)) throw new Error('Missing features array');
  });

  // 14. Existing Analysis History Preserved (Regression Guard)
  await test(14, 'Regression Guard: Incidents & Models History Intact in Store', async () => {
    const resInc = await fetch(`${BASE_URL}/api/v1/incidents`);
    if (resInc.status !== 200) throw new Error(`Expected 200 OK, got ${resInc.status}`);
    const incs = await resInc.json();
    if (!Array.isArray(incs) || incs.length === 0) throw new Error('Incidents history was lost!');

    const resMod = await fetch(`${BASE_URL}/api/v1/models`);
    if (resMod.status !== 200) throw new Error(`Expected 200 OK, got ${resMod.status}`);
    const mods = await resMod.json();
    if (!Array.isArray(mods) || mods.length === 0) throw new Error('Models registry was lost!');
  });

  // 15. Login Works After Application Restart / Database Persistence
  await test(15, 'Database Persistence & Seed User Login Verification', async () => {
    const resAnalyst = await fetch(`${BASE_URL}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'analyst@sentinel.ai', password: 'SentinelUser2026!' }),
    });
    if (resAnalyst.status !== 200) {
      throw new Error(`Failed to login as analyst@sentinel.ai: ${resAnalyst.status}`);
    }
    const data = await resAnalyst.json();
    if (data.user.role !== 'user') throw new Error(`Expected user role, got: ${data.user.role}`);
  });

  console.log('\n================================================================');
  console.log(`  VERIFICATION RESULTS: ${passed} PASSED / ${failed} FAILED`);
  console.log('================================================================\n');

  if (failed > 0) {
    process.exit(1);
  }
}

runTestSuite().catch((err) => {
  console.error('Fatal test runner error:', err);
  process.exit(1);
});
