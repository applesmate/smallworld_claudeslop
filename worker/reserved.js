// Accounts that exist before anyone registers them. Only a salted PBKDF2 hash is stored here;
// the first successful sign-in creates the real account row, after which its password can be changed.
// To keep these out of a public repository, set a RESERVED_ACCOUNTS secret (same JSON shape) instead.
export const RESERVED_ACCOUNTS = {
  dkc: {
    username: 'DKC',
    salt: '8582f5fa2d7853d1f7082cb0dc965767',
    hash: 'dc4b41527d21330b83a50e238fb64dc90cb83ca44ec515c64eb17771247458e0',
    iterations: 100000,
    perks: { unlockAll: true, nameColor: '#b026d9', title: 'Legend' },
  },
};

export function reservedAccounts(env) {
  if (env && env.RESERVED_ACCOUNTS) {
    try { return JSON.parse(env.RESERVED_ACCOUNTS); } catch (e) { /* fall back to the defaults */ }
  }
  return RESERVED_ACCOUNTS;
}
