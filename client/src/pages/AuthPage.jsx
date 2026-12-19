import { useState } from 'react';
import { useAuth } from '../context/AuthContext.jsx';
import { errorText } from '../services/api.js';

function BrandMark() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M4 16.5L9.5 11L13.5 15L20 7.5"
        stroke="currentColor"
        strokeWidth="2.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M15.5 7.5H20V12"
        stroke="currentColor"
        strokeWidth="2.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function FinanceIllustration() {
  return (
    <svg
      className="auth-illustration"
      viewBox="0 0 420 190"
      fill="none"
      role="img"
      aria-label="SpendWise budget and cashflow illustration"
    >
      <rect
        x="12"
        y="16"
        width="396"
        height="158"
        rx="18"
        fill="rgba(255, 255, 255, 0.14)"
        stroke="rgba(255, 255, 255, 0.28)"
      />
      <rect x="34" y="42" width="142" height="106" rx="12" fill="rgba(255, 255, 255, 0.96)" />
      <circle cx="58" cy="66" r="10" fill="#d1fae5" />
      <path
        d="M54 66L57 69L63 63"
        stroke="#047857"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <rect x="76" y="61" width="76" height="8" rx="4" fill="#121d18" opacity="0.82" />
      <rect x="76" y="74" width="50" height="6" rx="3" fill="#586961" opacity="0.55" />
      <rect x="48" y="98" width="114" height="8" rx="4" fill="#e2ece7" />
      <rect x="48" y="98" width="78" height="8" rx="4" fill="#059669" />
      <rect x="48" y="116" width="114" height="8" rx="4" fill="#e2ece7" />
      <rect x="48" y="116" width="96" height="8" rx="4" fill="#10b981" />

      <rect x="196" y="42" width="190" height="106" rx="12" fill="rgba(255, 255, 255, 0.96)" />
      <path
        d="M216 122L252 100L288 110L326 76L364 60"
        stroke="#059669"
        strokeWidth="3.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M216 122L252 100L288 110L326 76L364 60V132H216V122Z"
        fill="url(#spendwiseLightArea)"
      />
      <circle cx="326" cy="76" r="5" fill="#047857" stroke="#ffffff" strokeWidth="2" />
      <circle cx="364" cy="60" r="5.5" fill="#059669" stroke="#ffffff" strokeWidth="2" />
      <defs>
        <linearGradient id="spendwiseLightArea" x1="290" y1="60" x2="290" y2="132" gradientUnits="userSpaceOnUse">
          <stop stopColor="#059669" stopOpacity="0.28" />
          <stop offset="1" stopColor="#059669" stopOpacity="0.02" />
        </linearGradient>
      </defs>
    </svg>
  );
}

function UserIcon() {
  return (
    <svg width="17" height="17" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <circle cx="12" cy="8" r="4" stroke="currentColor" strokeWidth="2" />
      <path d="M5 20C5.8 16.7 8.6 15 12 15C15.4 15 18.2 16.7 19 20" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

function MailIcon() {
  return (
    <svg width="17" height="17" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <rect x="3" y="5" width="18" height="14" rx="2.5" stroke="currentColor" strokeWidth="2" />
      <path d="M4 7L12 13L20 7" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function LockIcon() {
  return (
    <svg width="17" height="17" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <rect x="5" y="11" width="14" height="10" rx="2.5" stroke="currentColor" strokeWidth="2" />
      <path d="M8 11V7.5C8 5.3 9.8 3.5 12 3.5C14.2 3.5 16 5.3 16 7.5V11" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

function EyeIcon({ visible }) {
  if (visible) {
    return (
      <svg width="17" height="17" viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <path d="M3 3L21 21" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
        <path d="M10.6 10.6A2 2 0 0 0 13.4 13.4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
        <path d="M6.4 6.7C4.5 8 3.1 9.8 2.3 12C4 16.1 7.7 18.8 12 18.8C14.1 18.8 16 18.2 17.6 17.2" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
        <path d="M9.9 5.4C10.6 5.2 11.3 5.2 12 5.2C16.3 5.2 20 7.9 21.7 12C21.1 13.4 20.3 14.7 19.2 15.7" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
      </svg>
    );
  }
  return (
    <svg width="17" height="17" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M2.3 12C4 7.9 7.7 5.2 12 5.2C16.3 5.2 20 7.9 21.7 12C20 16.1 16.3 18.8 12 18.8C7.7 18.8 4 16.1 2.3 12Z" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" />
      <circle cx="12" cy="12" r="3" stroke="currentColor" strokeWidth="2" />
    </svg>
  );
}

export default function AuthPage() {
  const { authenticate } = useAuth();
  const [mode, setMode] = useState('login');
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const switchMode = (nextMode) => {
    setMode(nextMode);
    setError('');
  };

  async function submit(e) {
    e.preventDefault();
    setError('');
    setBusy(true);
    try {
      await authenticate(mode, form);
    } catch (err) {
      setError(errorText(err));
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="auth" style={{ maxWidth: '1160px', gap: '0', padding: '1.25rem' }}>
      <section
        className="auth-intro"
        style={{
          background: 'linear-gradient(155deg, #065f46 0%, #059669 52%, #10b981 100%)',
          color: '#ffffff',
          borderRadius: '20px',
          padding: '2.25rem',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          minHeight: '540px',
          boxShadow: '0 18px 40px rgba(5, 150, 105, 0.22)',
        }}
      >
        <div>
          <div
            className="auth-brand"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.6rem',
              padding: '0.45rem 0.85rem',
              borderRadius: '999px',
              background: 'rgba(255, 255, 255, 0.16)',
              border: '1px solid rgba(255, 255, 255, 0.25)',
              fontWeight: 700,
              fontSize: '0.95rem',
            }}
          >
            <BrandMark />
            <span>SpendWise</span>
          </div>

          <h1
            style={{
              color: '#ffffff',
              marginTop: '1.5rem',
              fontSize: 'clamp(2rem, 3.6vw, 2.85rem)',
            }}
          >
            Clarity for every rupee you spend.
          </h1>
          <p
            style={{
              color: 'rgba(255, 255, 255, 0.9)',
              marginTop: '0.85rem',
              maxWidth: '38ch',
            }}
          >
            Set category budgets, log daily transactions in seconds, and spot overruns before they add up.
          </p>
        </div>

        <div style={{ marginTop: '1.5rem' }}>
          <FinanceIllustration />
          <div
            className="sample-bar"
            aria-hidden="true"
            style={{
              width: '100%',
              background: 'rgba(255, 255, 255, 0.22)',
              marginTop: '1rem',
            }}
          >
            <span className="sample-fill" style={{ background: '#ffffff' }} />
            <span className="sample-over" />
          </div>
        </div>
      </section>

      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '0.5rem 0 0.5rem 1.75rem',
        }}
      >
        <form
          className="card auth-form"
          onSubmit={submit}
          noValidate
          style={{ width: '100%', maxWidth: '440px' }}
        >
          <div
            className="auth-tabs"
            role="tablist"
            aria-label="Authentication mode"
            style={{
              display: 'grid',
              gridTemplateColumns: '1fr 1fr',
              gap: '0.35rem',
              padding: '0.3rem',
              borderRadius: '10px',
              background: 'var(--bg-subtle)',
              border: '1px solid var(--line)',
            }}
          >
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'login'}
              className={`btn small auth-tab${mode === 'login' ? ' primary is-active' : ''}`}
              style={mode === 'login' ? undefined : { background: 'transparent', borderColor: 'transparent' }}
              onClick={() => switchMode('login')}
            >
              Log in
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'register'}
              className={`btn small auth-tab${mode === 'register' ? ' primary is-active' : ''}`}
              style={mode === 'register' ? undefined : { background: 'transparent', borderColor: 'transparent' }}
              onClick={() => switchMode('register')}
            >
              Create account
            </button>
          </div>

          <div>
            <h2 style={{ fontSize: '1.35rem', fontWeight: 700 }}>
              {mode === 'login' ? 'Welcome back' : 'Create your account'}
            </h2>
            <p className="card-subtitle" style={{ marginTop: '0.25rem' }}>
              {mode === 'login'
                ? 'Sign in to view your monthly budgets and expenses.'
                : 'Start tracking monthly budgets and spending in one place.'}
            </p>
          </div>

          {mode === 'register' && (
            <label className="field-group">
              Full name
              <div className="input-wrap" style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
                <span
                  className="input-icon"
                  style={{
                    position: 'absolute',
                    left: '0.75rem',
                    color: 'var(--muted)',
                    display: 'inline-flex',
                    pointerEvents: 'none',
                  }}
                >
                  <UserIcon />
                </span>
                <input
                  value={form.name}
                  onChange={set('name')}
                  autoComplete="name"
                  placeholder="Your name"
                  required
                  style={{ width: '100%', paddingLeft: '2.35rem' }}
                />
              </div>
            </label>
          )}

          <label className="field-group">
            Email address
            <div className="input-wrap" style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
              <span
                className="input-icon"
                style={{
                  position: 'absolute',
                  left: '0.75rem',
                  color: 'var(--muted)',
                  display: 'inline-flex',
                  pointerEvents: 'none',
                }}
              >
                <MailIcon />
              </span>
              <input
                type="email"
                value={form.email}
                onChange={set('email')}
                autoComplete="email"
                placeholder="you@example.com"
                required
                style={{ width: '100%', paddingLeft: '2.35rem' }}
              />
            </div>
          </label>

          <label className="field-group">
            Password
            <div className="input-wrap" style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
              <span
                className="input-icon"
                style={{
                  position: 'absolute',
                  left: '0.75rem',
                  color: 'var(--muted)',
                  display: 'inline-flex',
                  pointerEvents: 'none',
                }}
              >
                <LockIcon />
              </span>
              <input
                type={showPassword ? 'text' : 'password'}
                value={form.password}
                onChange={set('password')}
                autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
                placeholder={mode === 'register' ? 'At least 8 characters' : 'Enter your password'}
                required
                style={{ width: '100%', paddingLeft: '2.35rem', paddingRight: '2.6rem' }}
              />
              <button
                type="button"
                className="input-toggle"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                aria-pressed={showPassword}
                style={{
                  position: 'absolute',
                  right: '0.5rem',
                  background: 'none',
                  border: 0,
                  color: 'var(--muted)',
                  cursor: 'pointer',
                  padding: '0.25rem',
                  borderRadius: '6px',
                  display: 'inline-flex',
                  alignItems: 'center',
                }}
              >
                <EyeIcon visible={showPassword} />
              </button>
            </div>
          </label>

          {error && <p className="error" role="alert">{error}</p>}

          <button className="btn primary auth-submit" disabled={busy} style={{ width: '100%', marginTop: '0.25rem' }}>
            {busy ? 'Please wait…' : mode === 'login' ? 'Log in' : 'Create account'}
          </button>

          <button
            type="button"
            className="link"
            onClick={() => switchMode(mode === 'login' ? 'register' : 'login')}
            style={{ alignSelf: 'center' }}
          >
            {mode === 'login' ? 'New here? Create an account' : 'Have an account? Log in'}
          </button>
        </form>
      </div>
    </main>
  );
}