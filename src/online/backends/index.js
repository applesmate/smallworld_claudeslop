// Picks the room service: claude.ai's shared database when hosted there, otherwise our own /api.
import { connectClaudeArtifact } from './claudeArtifact.js';
import { connectHttp } from './http.js';
import { deviceIdentity } from '../identity.js';

export async function connectBackend() {
  const identity = deviceIdentity();
  try {
    const claude = await connectClaudeArtifact();
    if (claude) return { ...claude, uid: claude.uid || identity.uid };
  } catch (e) { /* fall through */ }
  const http = await connectHttp(identity);
  if (http) return http;
  return { kind: 'none', db: null, uid: identity.uid, account: false };
}
