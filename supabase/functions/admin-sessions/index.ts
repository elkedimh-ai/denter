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
    const route = url.pathname.replace(/^.*\/admin-sessions/, '');

    // POST /
    if (req.method === 'POST' && (route === '' || route === '/')) {
      const body = await req.json().catch(() => ({}));
      const {
        title,
        type,
        start_time,
        end_time,
        location_id,
        professor_id,
        description,
        materials_needed,
        status,
        group_ids,
      } = body;

      if (!title || !type || !start_time || !end_time) {
        return jsonResponse({ error: 'title, type, start_time, and end_time are required' }, 400);
      }

      const validTypes = ['tp', 'td', 'lecture', 'exam'];
      if (!validTypes.includes(type)) {
        return jsonResponse({ error: `Invalid session type. Must be one of: ${validTypes.join(', ')}` }, 400);
      }

      if (status) {
        const validStatuses = ['upcoming', 'ongoing', 'completed'];
        if (!validStatuses.includes(status)) {
          return jsonResponse({ error: `Invalid status. Must be one of: ${validStatuses.join(', ')}` }, 400);
        }
      }

      // Generate unique code SES-XXXX (SES- + 4 random digits)
      let session = null;
      let attempts = 0;
      const baseSessionData = {
        title,
        type,
        start_time,
        end_time,
        location_id: location_id || null,
        professor_id: professor_id || null,
        description: description || null,
        materials_needed: materials_needed || null,
        status: status || 'upcoming',
        updated_at: new Date().toISOString(),
      };

      while (attempts < 5) {
        const code = `SES-${Math.floor(1000 + Math.random() * 9000)}`;
        const { data, error } = await supabaseAdmin
          .from('sessions')
          .insert({ ...baseSessionData, code })
          .select()
          .single();

        if (!error && data) {
          session = data;
          break;
        }

        if (error && error.code !== '23505') {
          return jsonResponse({ error: error.message }, 400);
        }

        attempts++;
      }

      if (!session) {
        return jsonResponse({ error: 'Failed to generate unique session code after multiple attempts' }, 500);
      }

      // Atomically map group targets in session_groups if group_ids provided
      if (Array.isArray(group_ids) && group_ids.length > 0) {
        const groupRows = group_ids.map((gId: string) => ({
          session_id: session.id,
          group_id: gId,
        }));

        const { error: groupError } = await supabaseAdmin
          .from('session_groups')
          .insert(groupRows);

        if (groupError) {
          // Cleanup session on group mapping failure
          await supabaseAdmin.from('sessions').delete().eq('id', session.id);
          return jsonResponse({ error: `Failed to map groups: ${groupError.message}` }, 400);
        }
      }

      return jsonResponse({ ...session, group_ids: group_ids || [] }, 201);
    }

    // Single item routes: PUT /:id or DELETE /:id
    const idMatch = route.match(/^\/([^/]+)\/?$/);
    if (idMatch) {
      const sessionId = idMatch[1];

      // PUT /:id
      if (req.method === 'PUT') {
        const body = await req.json().catch(() => ({}));
        const {
          title,
          type,
          start_time,
          end_time,
          location_id,
          professor_id,
          description,
          materials_needed,
          status,
          group_ids,
        } = body;

        const updateData: Record<string, unknown> = {
          updated_at: new Date().toISOString(),
        };

        if (title !== undefined) updateData.title = title;
        if (type !== undefined) {
          const validTypes = ['tp', 'td', 'lecture', 'exam'];
          if (!validTypes.includes(type)) {
            return jsonResponse({ error: `Invalid session type. Must be one of: ${validTypes.join(', ')}` }, 400);
          }
          updateData.type = type;
        }
        if (start_time !== undefined) updateData.start_time = start_time;
        if (end_time !== undefined) updateData.end_time = end_time;
        if (location_id !== undefined) updateData.location_id = location_id || null;
        if (professor_id !== undefined) updateData.professor_id = professor_id || null;
        if (description !== undefined) updateData.description = description || null;
        if (materials_needed !== undefined) updateData.materials_needed = materials_needed || null;
        if (status !== undefined) {
          const validStatuses = ['upcoming', 'ongoing', 'completed'];
          if (!validStatuses.includes(status)) {
            return jsonResponse({ error: `Invalid status. Must be one of: ${validStatuses.join(', ')}` }, 400);
          }
          updateData.status = status;
        }

        const { data: updatedSession, error: updateError } = await supabaseAdmin
          .from('sessions')
          .update(updateData)
          .eq('id', sessionId)
          .select()
          .single();

        if (updateError || !updatedSession) {
          const isNotFound = updateError?.code === 'PGRST116';
          const statusCode = isNotFound ? 404 : 400;
          const errorMsg = isNotFound ? 'Session not found' : (updateError?.message || 'Session not found');
          return jsonResponse({ error: errorMsg }, statusCode);
        }

        // Replace records in session_groups if group_ids is provided
        if (group_ids !== undefined && Array.isArray(group_ids)) {
          // Fetch existing group mappings for rollback if insert fails
          const { data: existingGroups } = await supabaseAdmin
            .from('session_groups')
            .select('group_id')
            .eq('session_id', sessionId);

          const oldGroupIds = existingGroups ? existingGroups.map((g: { group_id: string }) => g.group_id) : [];

          // Delete existing group mappings
          const { error: deleteGroupError } = await supabaseAdmin
            .from('session_groups')
            .delete()
            .eq('session_id', sessionId);

          if (deleteGroupError) {
            return jsonResponse({ error: `Failed to clear previous groups: ${deleteGroupError.message}` }, 400);
          }

          // Insert new group mappings
          if (group_ids.length > 0) {
            const groupRows = group_ids.map((gId: string) => ({
              session_id: sessionId,
              group_id: gId,
            }));

            const { error: insertGroupError } = await supabaseAdmin
              .from('session_groups')
              .insert(groupRows);

            if (insertGroupError) {
              // Rollback: re-insert original group mappings
              if (oldGroupIds.length > 0) {
                await supabaseAdmin
                  .from('session_groups')
                  .insert(oldGroupIds.map((gId: string) => ({ session_id: sessionId, group_id: gId })));
              }
              return jsonResponse({ error: `Failed to set new groups: ${insertGroupError.message}` }, 400);
            }
          }
        }

        // Fetch active group_ids to return complete payload
        const { data: currentGroups } = await supabaseAdmin
          .from('session_groups')
          .select('group_id')
          .eq('session_id', sessionId);

        const assignedGroupIds = currentGroups ? currentGroups.map((g: { group_id: string }) => g.group_id) : [];

        return jsonResponse({ ...updatedSession, group_ids: assignedGroupIds }, 200);
      }

      // DELETE /:id
      if (req.method === 'DELETE') {
        const { data: deletedSession, error: deleteError } = await supabaseAdmin
          .from('sessions')
          .delete()
          .eq('id', sessionId)
          .select()
          .single();

        if (deleteError || !deletedSession) {
          const isNotFound = deleteError?.code === 'PGRST116';
          const statusCode = isNotFound ? 404 : 400;
          const errorMsg = isNotFound ? 'Session not found' : (deleteError?.message || 'Session not found');
          return jsonResponse({ error: errorMsg }, statusCode);
        }

        return jsonResponse({ message: 'Session deleted successfully', session: deletedSession }, 200);
      }
    }

    return jsonResponse({ error: 'Endpoint not found' }, 404);
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Internal server error';
    return jsonResponse({ error: message }, 500);
  }
});
