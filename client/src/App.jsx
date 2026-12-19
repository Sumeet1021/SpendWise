import { useAuth } from './context/AuthContext.jsx';
import AuthPage from './pages/AuthPage.jsx';
import DashboardPage from './pages/DashboardPage.jsx';

function LoadingMark() {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true">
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

export default function App() {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="centered" role="status" aria-live="polite">
        <div
          className="card"
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '0.85rem',
            padding: '1.1rem 1.5rem',
            borderRadius: 'var(--radius-md)',
          }}
        >
          <span className="brand-mark">
            <LoadingMark />
          </span>
          <div style={{ textAlign: 'left' }}>
            <div style={{ fontWeight: 700, color: 'var(--ink)' }}>SpendWise</div>
            <div className="muted" style={{ fontSize: '0.86rem' }}>
              Checking your session…
            </div>
          </div>
        </div>
      </div>
    );
  }

  return user ? <DashboardPage /> : <AuthPage />;
}