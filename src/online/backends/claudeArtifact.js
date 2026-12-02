// Room storage when the game is hosted as a claude.ai artifact (shared database + account ids).
export async function connectClaudeArtifact() {
  const host = typeof window !== 'undefined' ? window.claude : null;
  if (!host || !host.use) return null;
  const [db, user] = await Promise.all([host.use('db'), host.use('user')]);
  if (!db) return null;
  let uid = null;
  try { uid = user && user.id ? String(await user.id()) : null; } catch (e) { uid = null; }
  return { kind: 'claude', db, uid, account: !!uid, profileLabel: 'your account', shareHint: 'Friends need access to this page that lets them interact, not view only.' };
}
