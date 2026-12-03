// Cloudflare Worker entry: /api/* is the room and account service, everything else is the built game in dist/.
import { handleApi } from './api.js';

export default {
  async fetch(request, env) {
    if (new URL(request.url).pathname.startsWith('/api/')) return handleApi(request, env);
    return env.ASSETS.fetch(request);
  },
};
