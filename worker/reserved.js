// Accounts that exist before anyone registers them: their names can't be registered, and the first
// successful sign-in creates the real account with the perks below.
// The salt and hash are placeholders so no password data lives in this repository. Put the real
// values in a Worker secret named RESERVED_ACCOUNTS (same JSON shape); it replaces this list.
// An entry whose salt or hash is still a placeholder stays reserved but cannot be signed in to.
export const RESERVED_ACCOUNTS = {
  dkc: {
    username: 'DKC',
    salt: 'REPLACE_WITH_SALT',
    hash: 'REPLACE_WITH_PASSWORD_HASH',
    iterations: 100000,
    perks: { unlockAll: true, nameColor: '#b026d9', title: 'Legend' },
  },
};

/** True when an entry has a real 32-hex salt and 64-hex PBKDF2 hash, not placeholders. */
export const isConfigured = (entry) => !!entry && /^[0-9a-f]{32}$/i.test(entry.salt || '') && /^[0-9a-f]{64}$/i.test(entry.hash || '');

export function reservedAccounts(env) {
  if (env && env.RESERVED_ACCOUNTS) {
    try { return JSON.parse(env.RESERVED_ACCOUNTS); } catch (e) { /* fall back to the defaults */ }
  }
  return RESERVED_ACCOUNTS;
}
