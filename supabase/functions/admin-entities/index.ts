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

const getCleanString = (val: unknown): string => {
  if (typeof val === 'string') return val.trim();
  if (typeof val === 'number') return String(val).trim();
  return '';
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
    const route = url.pathname.replace(/^.*\/admin-entities/, '');

    const collectionMatch = route.match(/^\/(groups|professors|locations)\/?$/);
    const itemMatch = route.match(/^\/(groups|professors|locations)\/([^/]+)\/?$/);

    // Collection endpoints: GET /:entity or POST /:entity
    if (collectionMatch) {
      const entity = collectionMatch[1];

      if (req.method === 'GET') {
        const orderColumn = entity === 'groups' ? 'code' : 'name';
        const { data, error } = await supabaseAdmin
          .from(entity)
          .select('*')
          .order(orderColumn);

        if (error) {
          return jsonResponse({ error: error.message }, 400);
        }
        return jsonResponse(data, 200);
      }

      if (req.method === 'POST') {
        const body = await req.json().catch(() => ({}));

        if (entity === 'groups') {
          const { code, name } = body;
          const cleanCode = getCleanString(code);
          const cleanName = getCleanString(name);
          if (!cleanCode || !cleanName) {
            return jsonResponse({ error: 'code and name are required' }, 400);
          }

          const { data, error } = await supabaseAdmin
            .from('groups')
            .insert({
              code: cleanCode,
              name: cleanName,
              updated_at: new Date().toISOString(),
            })
            .select()
            .single();

          if (error || !data) {
            return jsonResponse({ error: error?.message || 'Failed to create group' }, 400);
          }
          return jsonResponse(data, 201);
        }

        if (entity === 'professors') {
          const { name, department } = body;
          const cleanName = getCleanString(name);
          if (!cleanName) {
            return jsonResponse({ error: 'name is required' }, 400);
          }

          const cleanDept = getCleanString(department) || 'General';

          const { data, error } = await supabaseAdmin
            .from('professors')
            .insert({
              name: cleanName,
              department: cleanDept,
              updated_at: new Date().toISOString(),
            })
            .select()
            .single();

          if (error || !data) {
            return jsonResponse({ error: error?.message || 'Failed to create professor' }, 400);
          }
          return jsonResponse(data, 201);
        }

        if (entity === 'locations') {
          const { name } = body;
          const cleanName = getCleanString(name);
          if (!cleanName) {
            return jsonResponse({ error: 'name is required' }, 400);
          }

          const { data, error } = await supabaseAdmin
            .from('locations')
            .insert({
              name: cleanName,
              updated_at: new Date().toISOString(),
            })
            .select()
            .single();

          if (error || !data) {
            return jsonResponse({ error: error?.message || 'Failed to create location' }, 400);
          }
          return jsonResponse(data, 201);
        }
      }
    }

    // Single item endpoints: GET /:entity/:id, PUT /:entity/:id, or DELETE /:entity/:id
    if (itemMatch) {
      const entity = itemMatch[1];
      const id = itemMatch[2];

      const notFoundMessage = entity === 'groups'
        ? 'Group not found'
        : entity === 'professors'
        ? 'Professor not found'
        : 'Location not found';

      if (req.method === 'GET') {
        const { data, error } = await supabaseAdmin
          .from(entity)
          .select('*')
          .eq('id', id)
          .single();

        if (error || !data) {
          const isNotFound = error?.code === 'PGRST116';
          const statusCode = isNotFound ? 404 : 400;
          const errorMsg = isNotFound ? notFoundMessage : (error?.message || notFoundMessage);
          return jsonResponse({ error: errorMsg }, statusCode);
        }
        return jsonResponse(data, 200);
      }

      if (req.method === 'PUT') {
        const body = await req.json().catch(() => ({}));
        const updateData: Record<string, unknown> = {
          updated_at: new Date().toISOString(),
        };

        if (entity === 'groups') {
          const { code, name } = body;
          if (code !== undefined) {
            const cleanCode = getCleanString(code);
            if (!cleanCode) {
              return jsonResponse({ error: 'code cannot be empty' }, 400);
            }
            updateData.code = cleanCode;
          }
          if (name !== undefined) {
            const cleanName = getCleanString(name);
            if (!cleanName) {
              return jsonResponse({ error: 'name cannot be empty' }, 400);
            }
            updateData.name = cleanName;
          }
        } else if (entity === 'professors') {
          const { name, department } = body;
          if (name !== undefined) {
            const cleanName = getCleanString(name);
            if (!cleanName) {
              return jsonResponse({ error: 'name cannot be empty' }, 400);
            }
            updateData.name = cleanName;
          }
          if (department !== undefined) {
            const cleanDept = getCleanString(department);
            if (!cleanDept) {
              return jsonResponse({ error: 'department cannot be empty' }, 400);
            }
            updateData.department = cleanDept;
          }
        } else if (entity === 'locations') {
          const { name } = body;
          if (name !== undefined) {
            const cleanName = getCleanString(name);
            if (!cleanName) {
              return jsonResponse({ error: 'name cannot be empty' }, 400);
            }
            updateData.name = cleanName;
          }
        }

        const { data, error } = await supabaseAdmin
          .from(entity)
          .update(updateData)
          .eq('id', id)
          .select()
          .single();

        if (error || !data) {
          const isNotFound = error?.code === 'PGRST116';
          const statusCode = isNotFound ? 404 : 400;
          const errorMsg = isNotFound ? notFoundMessage : (error?.message || notFoundMessage);
          return jsonResponse({ error: errorMsg }, statusCode);
        }
        return jsonResponse(data, 200);
      }

      if (req.method === 'DELETE') {
        const { data, error } = await supabaseAdmin
          .from(entity)
          .delete()
          .eq('id', id)
          .select()
          .single();

        if (error || !data) {
          const isNotFound = error?.code === 'PGRST116';
          const statusCode = isNotFound ? 404 : 400;
          const errorMsg = isNotFound ? notFoundMessage : (error?.message || notFoundMessage);
          return jsonResponse({ error: errorMsg }, statusCode);
        }

        const singularEntityName = entity === 'groups'
          ? 'Group'
          : entity === 'professors'
          ? 'Professor'
          : 'Location';

        return jsonResponse({
          message: `${singularEntityName} deleted successfully`,
          [entity.slice(0, -1)]: data,
        }, 200);
      }
    }

    return jsonResponse({ error: 'Endpoint not found' }, 404);
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Internal server error';
    return jsonResponse({ error: message }, 500);
  }
});
