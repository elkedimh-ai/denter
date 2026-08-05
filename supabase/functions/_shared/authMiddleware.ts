import { createAdminClient } from './supabaseClient.ts';

export interface UserProfile {
  id: string;
  email: string;
  full_name?: string | null;
  role: 'super_admin' | 'delegate';
  status: 'pending' | 'active' | 'rejected';
  created_at?: string;
  updated_at?: string;
}

export interface AuthContext {
  user: {
    id: string;
    email?: string;
    [key: string]: unknown;
  };
  profile: UserProfile;
}

export interface AuthError {
  error: string;
  status: 401 | 403;
}

export type AuthResult = AuthContext | AuthError;

/**
 * Type guard to check if an AuthResult is an AuthError.
 */
export function isAuthError(result: AuthResult): result is AuthError {
  return 'error' in result;
}

/**
 * Verifies Authorization header, authenticates user token via Supabase Auth,
 * and fetches the associated user_profile record from PostgreSQL.
 */
export async function verifyAuthHeader(req: Request): Promise<AuthResult> {
  const authHeader = req.headers.get('Authorization') || req.headers.get('authorization');
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return { error: 'Missing or invalid Authorization header', status: 401 };
  }

  const token = authHeader.substring(7).trim();
  if (!token) {
    return { error: 'Bearer token missing', status: 401 };
  }

  try {
    const supabase = createAdminClient();
    const { data: { user }, error: userError } = await supabase.auth.getUser(token);

    if (userError || !user) {
      return { error: userError?.message || 'Invalid authentication token', status: 401 };
    }

    const { data: profile, error: profileError } = await supabase
      .from('user_profiles')
      .select('id, email, full_name, role, status, created_at, updated_at')
      .eq('id', user.id)
      .single();

    if (profileError || !profile) {
      return { error: 'User profile not found', status: 401 };
    }

    return {
      user: {
        id: user.id,
        email: user.email,
        ...user,
      },
      profile: profile as UserProfile,
    };
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Authentication process failed';
    return { error: message, status: 401 };
  }
}

/**
 * Requires valid authenticated user profile.
 */
export async function requireAuth(req: Request): Promise<AuthResult> {
  return await verifyAuthHeader(req);
}

/**
 * Requires active user status ('active') and valid role ('super_admin' | 'delegate').
 */
export async function requireActiveUser(req: Request): Promise<AuthResult> {
  const authResult = await verifyAuthHeader(req);
  if (isAuthError(authResult)) {
    return authResult;
  }

  const { profile } = authResult;
  if (profile.status !== 'active') {
    return { error: `Account status is ${profile.status}. Active status required.`, status: 403 };
  }

  if (profile.role !== 'super_admin' && profile.role !== 'delegate') {
    return { error: 'Unauthorized role', status: 403 };
  }

  return authResult;
}

/**
 * Requires active user status ('active') and 'super_admin' role.
 */
export async function requireSuperAdmin(req: Request): Promise<AuthResult> {
  const authResult = await verifyAuthHeader(req);
  if (isAuthError(authResult)) {
    return authResult;
  }

  const { profile } = authResult;
  if (profile.status !== 'active') {
    return { error: `Account status is ${profile.status}. Active status required.`, status: 403 };
  }

  if (profile.role !== 'super_admin') {
    return { error: 'Super admin role required', status: 403 };
  }

  return authResult;
}
