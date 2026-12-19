import { useState } from 'react';
import { api, errorText, money } from '../services/api.js';

const clampPct = (n) => Math.max(0, Math.min(100, Number.isFinite(n) ? n : 0));

function getBudgetStatus(row) {
  if (row.limit === null || row.limit === undefined) {
    return { state: 'unset', label: 'No limit set', isOver: false, ratio: 0 };
  }
  const limit = Number(row.limit) || 0;
  const spent = Number(row.spent) || 0;
  const ratio = limit > 0 ? spent / limit : 0;
  const isOver = Boolean(row.overBudget) || (limit > 0 && spent > limit);
  if (isOver) {
    return { state: 'over', label: 'Over budget', isOver: true, ratio };
  }
  if (ratio >= 0.8) {
    return { state: 'near', label: 'Nearly exhausted', isOver: false, ratio };
  }
  return { state: 'healthy', label: 'On track', isOver: false, ratio };
}

function StatusBadge({ status }) {
  const styles = {
    healthy: {
      background: 'var(--accent-soft)',
      color: 'var(--accent-active)',
      borderColor: 'var(--accent-border)',
    },
    near: {
      background: 'var(--warn-bg)',
      color: 'var(--warn)',
      borderColor: '#fde68a',
    },
    over: {
      background: 'var(--over-bg)',
      color: 'var(--over)',
      borderColor: 'var(--over-border)',
    },
    unset: {
      background: 'var(--bg-subtle)',
      color: 'var(--muted)',
      borderColor: 'var(--line)',
    },
  };

  return (
    <span
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: '0.32rem',
        padding: '0.18rem 0.55rem',
        borderRadius: '999px',
        fontSize: '0.74rem',
        fontWeight: 600,
        border: '1px solid',
        ...styles[status.state],
      }}
    >
      <span
        aria-hidden="true"
        style={{
          width: '6px',
          height: '6px',
          borderRadius: '999px',
          background: 'currentColor',
        }}
      />
      {status.label}
    </span>
  );
}

// One row per category: a bar showing spend against the limit, plus an inline budget editor.
function BudgetRow({ row, month, onChange, onError }) {
  const [editing, setEditing] = useState(false);
  const [value, setValue] = useState(row.limit ?? '');

  const status = getBudgetStatus(row);
  const hasLimit = row.limit !== null && row.limit !== undefined;
  const limitNum = Number(row.limit) || 0;
  const spentNum = Number(row.spent) || 0;
  const overAmount = Math.max(0, spentNum - limitNum);
  const remainingAmount = hasLimit ? Math.max(0, Number(row.remaining ?? limitNum - spentNum)) : 0;

  const pct = hasLimit && limitNum > 0 ? clampPct((spentNum / limitNum) * 100) : 0;
  const overPct = status.isOver && spentNum > 0 ? clampPct((overAmount / spentNum) * 100) : 0;
  const fillPct = status.isOver ? clampPct(100 - overPct) : pct;

  const fillColor =
    status.state === 'near'
      ? 'linear-gradient(90deg, #d97706, #f59e0b)'
      : 'linear-gradient(90deg, var(--accent), var(--accent-hover))';

  async function save(e) {
    e.preventDefault();
    try {
      await api.setBudget({ category: row.category, month, limit: Number(value) });
      setEditing(false);
      onChange();
    } catch (err) {
      onError(errorText(err));
    }
  }

  async function clear() {
    try {
      await api.deleteBudget(row.budgetId);
      setValue('');
      setEditing(false);
      onChange();
    } catch (err) {
      onError(errorText(err));
    }
  }

  return (
    <li
      className="b-row"
      style={{
        background: 'var(--surface)',
        border: '1px solid var(--line)',
        borderRadius: 'var(--radius-md)',
        padding: '0.95rem 1.05rem',
        boxShadow: 'var(--shadow-xs)',
      }}
    >
      <div className="b-head">
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.55rem', flexWrap: 'wrap' }}>
          <span
            aria-hidden="true"
            style={{
              width: '26px',
              height: '26px',
              borderRadius: '8px',
              display: 'inline-grid',
              placeItems: 'center',
              fontSize: '0.78rem',
              fontWeight: 700,
              background: status.isOver ? 'var(--over-bg)' : status.state === 'near' ? 'var(--warn-bg)' : 'var(--accent-soft)',
              color: status.isOver ? 'var(--over)' : status.state === 'near' ? 'var(--warn)' : 'var(--accent-active)',
            }}
          >
            {row.category.slice(0, 1).toUpperCase()}
          </span>
          <strong>{row.category}</strong>
          <StatusBadge status={status} />
        </div>

        <span className={status.isOver ? 'over-text' : 'muted'}>
          {!hasLimit
            ? spentNum > 0 ? `${money(spentNum)} spent` : 'No spending yet'
            : status.isOver
              ? `${money(overAmount)} over`
              : `${money(remainingAmount)} left`}
        </span>
      </div>

      {hasLimit && (
        <div
          className="bar"
          role="img"
          aria-label={`${row.category}: ${money(spentNum)} of ${money(limitNum)}`}
          style={{ margin: '0.65rem 0 0.55rem' }}
        >
          <span
            className="bar-fill"
            style={{
              width: `${fillPct}%`,
              background: fillColor,
            }}
          />
          {status.isOver && <span className="bar-over" style={{ width: `${overPct}%` }} />}
        </div>
      )}

      <div className="b-foot">
        {editing ? (
          <form className="inline" onSubmit={save}>
            <input
              type="number"
              min="1"
              step="1"
              value={value}
              onChange={(e) => setValue(e.target.value)}
              aria-label={`${row.category} monthly budget`}
              autoFocus
              required
            />
            <button className="btn small primary">Save</button>
            <button type="button" className="btn small" onClick={() => setEditing(false)}>
              Cancel
            </button>
          </form>
        ) : (
          <>
            <span className="muted">
              {!hasLimit
                ? 'No monthly limit configured'
                : status.isOver
                  ? `Limit: ${money(limitNum)} · Spent: ${money(spentNum)} · Exceeded by ${money(overAmount)}`
                  : `Limit: ${money(limitNum)} · Spent: ${money(spentNum)} · Remaining: ${money(remainingAmount)}`}
            </span>
            <button
              type="button"
              className="link"
              onClick={() => {
                setValue(row.limit ?? '');
                setEditing(true);
              }}
            >
              {hasLimit ? 'Change budget' : 'Set budget'}
            </button>
            {hasLimit && (
              <button type="button" className="link danger" onClick={clear}>
                Remove
              </button>
            )}
          </>
        )}
      </div>
    </li>
  );
}

export default function BudgetPanel({ month, rows, onChange, onError }) {
  const safeRows = Array.isArray(rows) ? rows : [];

  return (
    <section aria-label="Your budgets">
      <div className="card-header" style={{ marginBottom: '0.55rem' }}>
        <div>
          <h2 style={{ fontSize: '1.12rem', fontWeight: 700 }}>Your budgets</h2>
          <p className="card-subtitle">Track category limits, spend velocity, and remaining balance.</p>
        </div>
      </div>

      {safeRows.length === 0 ? (
        <p className="muted empty">No budget categories available for this month yet.</p>
      ) : (
        <ul className="budget-list" style={{ gap: '0.65rem' }}>
          {safeRows.map((r) => (
            <BudgetRow
              key={r.category + (r.limit ?? '')}
              row={r}
              month={month}
              onChange={onChange}
              onError={onError}
            />
          ))}
        </ul>
      )}
    </section>
  );
}