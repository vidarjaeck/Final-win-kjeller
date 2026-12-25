import { useState, type FormEvent } from 'react';
import { useApp } from '../store';
import { Icon } from './Icon';

export function AuthScreen() {
  const { login, signup } = useApp();
  const [mode, setMode] = useState<'login' | 'signup'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError('');
    setBusy(true);
    try {
      if (mode === 'login') {
        await login(email, password);
      } else {
        await signup(email, password, name);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Noe gikk galt. Prøv igjen.');
    } finally {
      setBusy(false);
    }
  }

  function switchMode(next: 'login' | 'signup') {
    setMode(next);
    setError('');
  }

  return (
    <div className="authWrap">
      <div className="authCard">
        <div className="brand">
          <Icon name="glass" />
          Min Vinkjeller
        </div>
        <span className="eyebrow">Château V2</span>
        <h1>{mode === 'login' ? 'Velkommen tilbake' : 'Opprett konto'}</h1>
        <p className="sub">
          {mode === 'login'
            ? 'Logg inn for å åpne din personlige vinkjeller.'
            : 'Kontoen og vinkjelleren lagres på din egen server.'}
        </p>

        <form className="authForm" onSubmit={submit}>
          {mode === 'signup' && (
            <label className="field">
              <span>Navn (valgfritt)</span>
              <input
                value={name}
                onChange={(e) => setName(e.target.value)}
                autoComplete="name"
                placeholder="Ditt navn"
              />
            </label>
          )}
          <label className="field">
            <span>E-post</span>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              autoComplete="email"
              placeholder="navn@eksempel.no"
            />
          </label>
          <label className="field">
            <span>Passord</span>
            <input
              type="password"
              required
              minLength={mode === 'signup' ? 8 : 1}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
              placeholder={mode === 'signup' ? 'Minst 8 tegn' : 'Ditt passord'}
            />
          </label>
          {error && (
            <p className="tag" role="alert" style={{ justifySelf: 'start' }}>
              {error}
            </p>
          )}
          <button className="primary" type="submit" disabled={busy}>
            {busy ? 'Vent litt…' : mode === 'login' ? 'Logg inn' : 'Opprett konto'}
          </button>
        </form>

        <div className="authSwitch">
          {mode === 'login' ? (
            <>
              Ny her?{' '}
              <button type="button" onClick={() => switchMode('signup')}>
                Opprett konto
              </button>
            </>
          ) : (
            <>
              Har du konto?{' '}
              <button type="button" onClick={() => switchMode('login')}>
                Logg inn
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
