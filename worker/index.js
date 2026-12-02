// Cloudflare Worker entry: /api/* goes to the room service, everything else is the built game in dist/.
import { onRequest as api } from '../functions/api/[[path]].js';

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname.startsWith('/api/')) {
      return api({ request, env, params: { path: url.pathname.slice('/api/'.length).split('/').filter(Boolean) } });
    }
    return env.ASSETS.fetch(request);
  },
};
