import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import { supabase } from '../lib/supabase';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || 'https://wrefqavkhpgxmspkyidg.supabase.co';
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || '';
const functionsUrl = `${supabaseUrl}/functions/v1`;

const TEST_EMAIL = 'test.delegate.test@example.com';
const TEST_PASSWORD = 'TestPassword123!';

describe('Supabase Edge Functions Integration Tests', () => {
  beforeAll(async () => {
    await supabase.auth.signOut();
    await supabase.rpc('cleanup_test_user' as any, { p_email: TEST_EMAIL });
  });

  afterAll(async () => {
    await supabase.auth.signOut();
    await supabase.rpc('cleanup_test_user' as any, { p_email: TEST_EMAIL });
  });

  it('1. auth-admin POST /register: Registers a test delegate account and returns approval pending message', async () => {
    const response = await fetch(`${functionsUrl}/auth-admin/register`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        apikey: supabaseAnonKey,
      },
      body: JSON.stringify({
        email: TEST_EMAIL,
        password: TEST_PASSWORD,
        full_name: 'Test Delegate',
      }),
    });

    const data = await response.json();
    expect(response.status).toBe(200);
    expect(data.message).toBe('Registration submitted. Account pending admin approval.');
  });

  it('2. auth-admin POST /login: Logs in with a pending user account and returns HTTP 403 Forbidden', async () => {
    const response = await fetch(`${functionsUrl}/auth-admin/login`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        apikey: supabaseAnonKey,
      },
      body: JSON.stringify({
        email: TEST_EMAIL,
        password: TEST_PASSWORD,
      }),
    });

    const data = await response.json();
    expect(response.status).toBe(403);
    expect(data.error).toBe('Account is pending admin approval');
  });

  it('3. admin-sessions POST /: Sends unauthenticated request and asserts HTTP 401 Unauthorized', async () => {
    const response = await fetch(`${functionsUrl}/admin-sessions`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        apikey: supabaseAnonKey,
      },
      body: JSON.stringify({
        title: 'Unauthenticated Session',
        type: 'lecture',
        start_time: new Date().toISOString(),
        end_time: new Date().toISOString(),
      }),
    });

    const data = await response.json();
    expect(response.status).toBe(401);
    expect(data.error).toMatch(/Missing or invalid Authorization header|Bearer token missing/);
  });

  it('4. admin-sessions OPTIONS /: Sends HTTP OPTIONS preflight request and returns 200 with Access-Control-Allow-Origin: *', async () => {
    const response = await fetch(`${functionsUrl}/admin-sessions`, {
      method: 'OPTIONS',
      headers: {
        apikey: supabaseAnonKey,
      },
    });

    expect(response.status).toBe(200);
    const allowOrigin = response.headers.get('access-control-allow-origin');
    expect(allowOrigin).toBe('*');
  });

  it('5. admin-notifications POST /: Sends unauthenticated request and asserts HTTP 401 Unauthorized', async () => {
    const response = await fetch(`${functionsUrl}/admin-notifications`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        apikey: supabaseAnonKey,
      },
      body: JSON.stringify({
        badge: 'URGENT',
        title: 'Unauthenticated Notification',
        details: 'Testing 401 error response',
      }),
    });

    const data = await response.json();
    expect(response.status).toBe(401);
    expect(data.error).toBeDefined();
  });

  it('6. admin-entities GET /groups: Sends GET request to /admin-entities/groups and returns HTTP 200 with array of group objects', async () => {
    // Sign in directly via Supabase Auth to obtain an authenticated session
    const { data: authData } = await supabase.auth.signInWithPassword({
      email: TEST_EMAIL,
      password: TEST_PASSWORD,
    });

    expect(authData.session).not.toBeNull();
    expect(authData.user).not.toBeNull();

    if (authData.user) {
      // Update profile status to active so requireActiveUser middleware succeeds
      await supabase
        .from('user_profiles')
        .update({ status: 'active' })
        .eq('id', authData.user.id);
    }

    const response = await fetch(`${functionsUrl}/admin-entities/groups`, {
      method: 'GET',
      headers: {
        Authorization: `Bearer ${authData.session?.access_token}`,
        apikey: supabaseAnonKey,
      },
    });

    const data = await response.json();
    expect(response.status).toBe(200);
    expect(Array.isArray(data)).toBe(true);
    expect(data.length).toBeGreaterThan(0);
    expect(data[0]).toHaveProperty('code');
    expect(data[0]).toHaveProperty('name');
  });
});
