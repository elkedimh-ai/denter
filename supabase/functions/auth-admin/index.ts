import { corsHeaders } from '../_shared/cors.ts';
import { createAdminClient } from '../_shared/supabaseClient.ts';
import { requireSuperAdmin, isAuthError } from '../_shared/authMiddleware.ts';

declare const Deno: {
  serve: (handler: (req: Request) => Promise<Response> | Response) => void;
};

const jsonResponse = (data: unknown, status = 200) => {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      ...corsHeaders,
      'Content-Type': 'application/json',
    },
  });
};

Deno.serve(async (req: Request) => {
  // Handle CORS preflight
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  try {
    const supabaseAdmin = createAdminClient();
    const url = new URL(req.url);
    const route = url.pathname.replace(/^.*\/auth-admin/, '');

    // POST /register
    if (req.method === 'POST' && (route === '/register' || route === '/register/')) {
      const body = await req.json().catch(() => ({}));
      const { email, password, full_name } = body;

      if (!email || !password) {
        return jsonResponse({ error: 'Email and password are required' }, 400);
      }

      // Create user in Supabase Auth (admin mode)
      const { data: createData, error: createUserError } = await supabaseAdmin.auth.admin.createUser({
        email,
        password,
        email_confirm: true,
        user_metadata: { full_name },
      });

      if (createUserError || !createData.user) {
        return jsonResponse({ error: createUserError?.message || 'Failed to create user' }, 400);
      }

      // Create profile row in user_profiles
      const { error: profileError } = await supabaseAdmin
        .from('user_profiles')
        .insert({
          id: createData.user.id,
          email: createData.user.email,
          full_name: full_name || null,
          role: 'delegate',
          status: 'pending',
        });

      if (profileError) {
        // Roll back user creation to prevent orphaned auth user
        await supabaseAdmin.auth.admin.deleteUser(createData.user.id);
        return jsonResponse({ error: profileError.message }, 400);
      }

      return jsonResponse({ message: 'Registration submitted. Account pending admin approval.' }, 200);
    }

    // POST /login
    if (req.method === 'POST' && (route === '/login' || route === '/login/')) {
      const body = await req.json().catch(() => ({}));
      const { email, password } = body;

      if (!email || !password) {
        return jsonResponse({ error: 'Email and password are required' }, 400);
      }

      const { data: signInData, error: signInError } = await supabaseAdmin.auth.signInWithPassword({
        email,
        password,
      });

      if (signInError || !signInData.user) {
        return jsonResponse({ error: signInError?.message || 'Invalid credentials' }, 400);
      }

      // Check user_profiles status
      const { data: profile, error: profileError } = await supabaseAdmin
        .from('user_profiles')
        .select('*')
        .eq('id', signInData.user.id)
        .single();

      if (profileError || !profile) {
        return jsonResponse({ error: 'User profile not found' }, 404);
      }

      if (profile.status !== 'active') {
        const errorMsg = profile.status === 'rejected'
          ? 'Account has been rejected'
          : 'Account is pending admin approval';
        return jsonResponse({ error: errorMsg }, 403);
      }

      return jsonResponse({
        session: signInData.session,
        user: signInData.user,
        profile: {
          id: profile.id,
          email: profile.email,
          full_name: profile.full_name,
          role: profile.role,
          status: profile.status,
          created_at: profile.created_at,
          updated_at: profile.updated_at,
        },
      }, 200);
    }

    // GET /delegates
    if (req.method === 'GET' && (route === '/delegates' || route === '/delegates/')) {
      const authResult = await requireSuperAdmin(req);
      if (isAuthError(authResult)) {
        return jsonResponse({ error: authResult.error }, authResult.status);
      }

      const { data: delegates, error: fetchError } = await supabaseAdmin
        .from('user_profiles')
        .select('*')
        .eq('role', 'delegate')
        .order('created_at', { ascending: false });

      if (fetchError) {
        return jsonResponse({ error: fetchError.message }, 500);
      }

      return jsonResponse({ delegates }, 200);
    }

    // PATCH /delegates/:id/approve
    const approveMatch = route.match(/^\/delegates\/([^/]+)\/approve\/?$/);
    if (req.method === 'PATCH' && approveMatch) {
      const authResult = await requireSuperAdmin(req);
      if (isAuthError(authResult)) {
        return jsonResponse({ error: authResult.error }, authResult.status);
      }

      const delegateId = approveMatch[1];
      const { data: updatedProfile, error: updateError } = await supabaseAdmin
        .from('user_profiles')
        .update({ status: 'active', updated_at: new Date().toISOString() })
        .eq('id', delegateId)
        .eq('role', 'delegate')
        .select()
        .single();

      if (updateError) {
        return jsonResponse({ error: updateError.message }, 400);
      }

      return jsonResponse({ message: 'Delegate approved successfully', profile: updatedProfile }, 200);
    }

    // PATCH /delegates/:id/reject
    const rejectMatch = route.match(/^\/delegates\/([^/]+)\/reject\/?$/);
    if (req.method === 'PATCH' && rejectMatch) {
      const authResult = await requireSuperAdmin(req);
      if (isAuthError(authResult)) {
        return jsonResponse({ error: authResult.error }, authResult.status);
      }

      const delegateId = rejectMatch[1];
      const { data: updatedProfile, error: updateError } = await supabaseAdmin
        .from('user_profiles')
        .update({ status: 'rejected', updated_at: new Date().toISOString() })
        .eq('id', delegateId)
        .eq('role', 'delegate')
        .select()
        .single();

      if (updateError) {
        return jsonResponse({ error: updateError.message }, 400);
      }

      return jsonResponse({ message: 'Delegate rejected successfully', profile: updatedProfile }, 200);
    }

    return jsonResponse({ error: 'Endpoint not found' }, 404);
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Internal server error';
    return jsonResponse({ error: message }, 500);
  }
});
