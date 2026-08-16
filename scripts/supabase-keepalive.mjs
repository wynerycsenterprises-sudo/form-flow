#!/usr/bin/env node

/**
 * Performs one harmless authenticated read against Supabase.
 *
 * Required environment variables:
 *   SUPABASE_URL       e.g. https://your-project-ref.supabase.co
 *   SUPABASE_ANON_KEY  Supabase publishable/anonymous key
 *
 * Optional:
 *   SUPABASE_KEEPALIVE_TABLE  Defaults to forms
 *   SUPABASE_SERVICE_ROLE_KEY Optional fallback only when RLS blocks the anon key.
 *                             Store it only as a protected CI secret.
 */

const url = (process.env.SUPABASE_URL || '').replace(/\/$/, '');
const anonKey = process.env.SUPABASE_ANON_KEY || '';
const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY || '';
const table = process.env.SUPABASE_KEEPALIVE_TABLE || 'forms';

if (!url || !anonKey) {
  throw new Error('SUPABASE_URL and SUPABASE_ANON_KEY are required.');
}
if (!/^[A-Za-z_][A-Za-z0-9_]*$/.test(table)) {
  throw new Error('SUPABASE_KEEPALIVE_TABLE must be a simple table name.');
}

const endpoint = `${url}/rest/v1/${table}?select=id&limit=1`;

async function ping(key, label) {
  const response = await fetch(endpoint, {
    method: 'GET',
    headers: {
      apikey: key,
      Authorization: `Bearer ${key}`,
      Accept: 'application/json',
    },
  });

  const body = await response.text();
  if (!response.ok) {
    throw new Error(`${label} request failed (${response.status}): ${body.slice(0, 300)}`);
  }

  console.log(`Supabase keep-alive succeeded using ${label}; HTTP ${response.status}.`);
}

try {
  await ping(anonKey, 'anonymous key');
} catch (error) {
  if (!serviceRoleKey) {
    throw error;
  }
  console.warn(`Anonymous read was not permitted: ${error.message}`);
  console.warn('Retrying with the protected service-role secret.');
  await ping(serviceRoleKey, 'service-role key');
}
