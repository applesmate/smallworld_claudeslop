// Save your progress: create an account or sign in with a name and password.
import { useState } from 'react';

export function AccountPanel({ accounts, onSignedIn, toast }) {
  const { enabled, account } = accounts;
  const [mode, setMode] = useState('signin');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [nextPassword, setNextPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  if (!enabled) return null;

  const run = async (fn) => {
    setBusy(true); setError('');
    try { await fn(); } catch (e) { setError(e.message || String(e)); } finally { setBusy(false); }
  };

  if (account) {
    return (
      <div className="account">
        <div className="row nowrap">
          <span className="grow small">Signed in as <b>{account.username}</b>. Your XP is saved to this account on every device.</span>
          <button className="sm grow-0" onClick={() => run(accounts.signOut)} disabled={busy}>Sign out</button>
        </div>
        {mode === 'password' ? (
          <form className="account-form" onSubmit={(e) => { e.preventDefault(); run(async () => { await accounts.changePassword(password, nextPassword); setPassword(''); setNextPassword(''); setMode('signin'); toast('Password changed'); }); }}>
            <input type="password" autoComplete="current-password" placeholder="Current password" aria-label="Current password" value={password} onChange={(e) => setPassword(e.target.value)} />
            <input type="password" autoComplete="new-password" placeholder="New password (8+ characters)" aria-label="New password" value={nextPassword} onChange={(e) => setNextPassword(e.target.value)} />
            <div className="row"><button type="button" onClick={() => setMode('signin')}>Cancel</button><button className="pri" disabled={busy}>Change password</button></div>
          </form>
        ) : <button className="sm link-like" onClick={() => setMode('password')}>Change password</button>}
        {error && <div className="form-error" role="alert">{error}</div>}
      </div>
    );
  }

  const submit = (e) => {
    e.preventDefault();
    run(async () => {
      const session = mode === 'register' ? await accounts.register(username.trim(), password) : await accounts.signIn(username.trim(), password);
      setPassword('');
      onSignedIn(session);
      toast(mode === 'register' ? `Welcome, ${session.username}! Your progress is saved.` : `Welcome back, ${session.username}.`);
    });
  };
  return (
    <form className="account account-form" onSubmit={submit}>
      <div className="tabs compact" role="tablist">
        <button type="button" role="tab" aria-selected={mode === 'signin'} className={'sm' + (mode === 'signin' ? ' on' : '')} onClick={() => setMode('signin')}>Sign in</button>
        <button type="button" role="tab" aria-selected={mode === 'register'} className={'sm' + (mode === 'register' ? ' on' : '')} onClick={() => setMode('register')}>Create account</button>
      </div>
      <input autoComplete="username" placeholder="Account name" aria-label="Account name" maxLength={18} value={username} onChange={(e) => setUsername(e.target.value)} />
      <input type="password" autoComplete={mode === 'register' ? 'new-password' : 'current-password'} placeholder={mode === 'register' ? 'Password (8+ characters)' : 'Password'} aria-label="Password" value={password} onChange={(e) => setPassword(e.target.value)} />
      <button className="pri" disabled={busy || !username.trim() || !password}>{mode === 'register' ? 'Create account & save progress' : 'Sign in'}</button>
      <div className="small mut">{mode === 'register' ? 'XP you have earned in this browser moves into the new account.' : 'Sign in to keep your XP and unlocks on any device.'}</div>
      {error && <div className="form-error" role="alert">{error}</div>}
    </form>
  );
}
