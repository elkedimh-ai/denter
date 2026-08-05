import { corsHeaders } from '../_shared/cors.ts';
import { createAdminClient } from '../_shared/supabaseClient.ts';
import { requireActiveUser, isAuthError } from '../_shared/authMiddleware.ts';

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
  // Enforce preflight OPTIONS response with corsHeaders
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  try {
    // Require active user (delegate or super_admin)
    const authResult = await requireActiveUser(req);
    if (isAuthError(authResult)) {
      return jsonResponse({ error: authResult.error }, authResult.status);
    }

    const supabaseAdmin = createAdminClient();
    const url = new URL(req.url);
    const route = url.pathname.replace(/^.*\/admin-notifications/, '');

    // POST /
    if (req.method === 'POST' && (route === '' || route === '/')) {
      const body = await req.json().catch(() => ({}));
      const { type, badge, title, details, is_important, is_active } = body;

      if (!badge || !title || !details) {
        return jsonResponse({ error: 'badge, title, and details are required' }, 400);
      }

      const validTypes = ['alert', 'warning', 'info'];
      const notificationType = type || 'info';
      if (!validTypes.includes(notificationType)) {
        return jsonResponse({ error: `Invalid notification type. Must be one of: ${validTypes.join(', ')}` }, 400);
      }

      const { data: notification, error: insertError } = await supabaseAdmin
        .from('notifications')
        .insert({
          type: notificationType,
          badge,
          title,
          details,
          is_important: is_important ?? false,
          is_active: is_active ?? true,
          updated_at: new Date().toISOString(),
        })
        .select()
        .single();

      if (insertError || !notification) {
        return jsonResponse({ error: insertError?.message || 'Failed to create notification' }, 400);
      }

      return jsonResponse(notification, 201);
    }

    // PATCH /:id/toggle
    const toggleMatch = route.match(/^\/([^/]+)\/toggle\/?$/);
    if (req.method === 'PATCH' && toggleMatch) {
      const notificationId = toggleMatch[1];

      // Fetch current is_active status
      const { data: existing, error: fetchErr } = await supabaseAdmin
        .from('notifications')
        .select('id, is_active')
        .eq('id', notificationId)
        .single();

      if (fetchErr || !existing) {
        return jsonResponse({ error: 'Notification not found' }, 404);
      }

      const { data: toggledNotification, error: toggleErr } = await supabaseAdmin
        .from('notifications')
        .update({
          is_active: !existing.is_active,
          updated_at: new Date().toISOString(),
        })
        .eq('id', notificationId)
        .select()
        .single();

      if (toggleErr || !toggledNotification) {
        return jsonResponse({ error: toggleErr?.message || 'Failed to toggle notification status' }, 400);
      }

      return jsonResponse(toggledNotification, 200);
    }

    // Single item routes: PUT /:id or DELETE /:id
    const idMatch = route.match(/^\/([^/]+)\/?$/);
    if (idMatch) {
      const notificationId = idMatch[1];

      // PUT /:id
      if (req.method === 'PUT') {
        const body = await req.json().catch(() => ({}));
        const { type, badge, title, details, is_important, is_active } = body;

        const updateData: Record<string, unknown> = {
          updated_at: new Date().toISOString(),
        };

        if (type !== undefined) {
          const validTypes = ['alert', 'warning', 'info'];
          if (!validTypes.includes(type)) {
            return jsonResponse({ error: `Invalid notification type. Must be one of: ${validTypes.join(', ')}` }, 400);
          }
          updateData.type = type;
        }
        if (badge !== undefined) updateData.badge = badge;
        if (title !== undefined) updateData.title = title;
        if (details !== undefined) updateData.details = details;
        if (is_important !== undefined) updateData.is_important = is_important;
        if (is_active !== undefined) updateData.is_active = is_active;

        const { data: updatedNotification, error: updateError } = await supabaseAdmin
          .from('notifications')
          .update(updateData)
          .eq('id', notificationId)
          .select()
          .single();

        if (updateError || !updatedNotification) {
          const isNotFound = updateError?.code === 'PGRST116';
          const statusCode = isNotFound ? 404 : 400;
          const errorMsg = isNotFound ? 'Notification not found' : (updateError?.message || 'Notification not found');
          return jsonResponse({ error: errorMsg }, statusCode);
        }

        return jsonResponse(updatedNotification, 200);
      }

      // DELETE /:id
      if (req.method === 'DELETE') {
        const { data: deletedNotification, error: deleteError } = await supabaseAdmin
          .from('notifications')
          .delete()
          .eq('id', notificationId)
          .select()
          .single();

        if (deleteError || !deletedNotification) {
          const isNotFound = deleteError?.code === 'PGRST116';
          const statusCode = isNotFound ? 404 : 400;
          const errorMsg = isNotFound ? 'Notification not found' : (deleteError?.message || 'Notification not found');
          return jsonResponse({ error: errorMsg }, statusCode);
        }

        return jsonResponse({ message: 'Notification deleted successfully', notification: deletedNotification }, 200);
      }
    }

    return jsonResponse({ error: 'Endpoint not found' }, 404);
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Internal server error';
    return jsonResponse({ error: message }, 500);
  }
});
