// Routes /api/* requests. Storage is the D1 database bound as DB.
import { json, HttpError } from './http.js';
import { ensureSchema } from './schema.js';
import { handleDoc, listSeats } from './docs.js';
import { handleAccount } from './accounts.js';

export async function handleApi(request, env) {
  const url = new URL(request.url);
  const route = url.pathname.replace(/^\/api\/?/, '').split('/').filter(Boolean);
  if (!env.DB) return json({ error: 'No D1 database is bound as "DB". Add the binding in wrangler.toml, then redeploy.' }, 500);
  try {
    await ensureSchema(env);
    if (route[0] === 'health') return json({ ok: true, accounts: true });
    if (route[0] === 'doc') return await handleDoc(env, request, url);
    if (route[0] === 'list' && request.method === 'GET') return await listSeats(env, url);
    if (route[0] === 'account') return await handleAccount(env, request, url, route[1]);
    return json({ error: 'Not found' }, 404);
  } catch (e) {
    if (e instanceof HttpError) return json({ error: e.message }, e.status);
    return json({ error: 'Server error' }, 500);
  }
}
