import { money } from '../services/api.js';

const fmtDate = (iso) =>
  new Date(iso).toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    timeZone: 'UTC',
  });

const CATEGORY_SWATCHES = [
  { bg: '#ecfdf5', color: '#047857', border: '#a7f3d0' },
  { bg: '#eff6ff', color: '#1d4ed8', border: '#bfdbfe' },
  { bg: '#fef3c7', color: '#b45309', border: '#fde68a' },
  { bg: '#f5f3ff', color: '#6d28d9', border: '#ddd6fe' },
  { bg: '#fdf2f8', color: '#be185d', border: '#fbcfe8' },
  { bg: '#f0fdfa', color: '#0f766e', border: '#99f6e4' },
];

function getCategorySwatch(category = '') {
  let hash = 0;
  for (let i = 0; i < category.length; i += 1) {
    hash = (hash * 31 + category.charCodeAt(i)) % CATEGORY_SWATCHES.length;
  }
  return CATEGORY_SWATCHES[Math.abs(hash) % CATEGORY_SWATCHES.length];
}

function EditIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M16.862 4.487a2.1 2.1 0 1 1 2.97 2.97L8.68 18.61 4.5 19.5l.89-4.18L16.862 4.487Z"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function DeleteIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M4 7h16M9 7V5a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2m-7 4v6m4-6v6m5-10-.7 11.2A2 2 0 0 1 16.3 20H7.7a2 2 0 0 1-2-1.8L5 7"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function EmptyReceiptIcon() {
  return (
    <svg width="28" height="28" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M6 3h12v18l-2.4-1.5L13.2 21 12 20.2 10.8 21l-2.4-1.5L6 21V3Z"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
      <path d="M9.5 8.5h5M9.5 12.5h5M9.5 16.5h3" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  );
}

export default function ExpenseList({ expenses, categories, filter, onFilter, onEdit, onDelete }) {
  const safeExpenses = Array.isArray(expenses) ? expenses : [];
  const safeCategories = Array.isArray(categories) ? categories : [];

  return (
    <>
      <div className="list-head">
        <div>
          <h2 style={{ fontSize: '1.12rem', fontWeight: 700 }}>Recent transactions</h2>
          <p className="card-subtitle">
            {safeExpenses.length === 0
              ? 'No matching expenses in this view'
              : `${safeExpenses.length} ${safeExpenses.length === 1 ? 'transaction' : 'transactions'} logged`}
          </p>
        </div>

        <label className="inline-label">
          Category
          <select value={filter} onChange={(e) => onFilter(e.target.value)} aria-label="Filter expenses by category">
            <option value="">All</option>
            {safeCategories.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </label>
      </div>

      {safeExpenses.length === 0 ? (
        <div className="empty" style={{ display: 'grid', justifyItems: 'center', gap: '0.45rem' }}>
          <span
            style={{
              width: '52px',
              height: '52px',
              borderRadius: '14px',
              display: 'grid',
              placeItems: 'center',
              background: 'var(--accent-soft)',
              color: 'var(--accent-active)',
              border: '1px solid var(--accent-border)',
            }}
          >
            <EmptyReceiptIcon />
          </span>
          <strong style={{ color: 'var(--ink)', fontSize: '0.98rem' }}>No transactions found</strong>
          <p className="muted" style={{ margin: 0, maxWidth: '42ch' }}>
            Nothing logged for this month{filter ? ` in ${filter}` : ''}. Add your first expense using the form above.
          </p>
        </div>
      ) : (
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Expense</th>
                <th>Category</th>
                <th>Date</th>
                <th className="num">Amount</th>
                <th className="actions">Actions</th>
              </tr>
            </thead>
            <tbody>
              {safeExpenses.map((x) => {
                const swatch = getCategorySwatch(x.category);
                return (
                  <tr key={x._id}>
                    <td>
                      <div style={{ fontWeight: 600, color: 'var(--ink)' }}>{x.title}</div>
                      {x.note && (
                        <div className="muted note" style={{ marginLeft: 0, marginTop: '0.12rem' }}>
                          {x.note}
                        </div>
                      )}
                    </td>
                    <td>
                      <span
                        className="category-pill"
                        style={{
                          background: swatch.bg,
                          color: swatch.color,
                          borderColor: swatch.border,
                        }}
                      >
                        {x.category}
                      </span>
                    </td>
                    <td style={{ whiteSpace: 'nowrap', color: 'var(--muted)' }}>{fmtDate(x.date)}</td>
                    <td className="num" style={{ color: 'var(--ink)', whiteSpace: 'nowrap' }}>
                      {money(x.amount)}
                    </td>
                    <td className="actions">
                      <div className="row-gap" style={{ justifyContent: 'flex-end', gap: '0.35rem' }}>
                        <button
                          type="button"
                          className="btn small"
                          onClick={() => onEdit(x)}
                          aria-label={`Edit ${x.title}`}
                        >
                          <EditIcon />
                          <span>Edit</span>
                        </button>
                        <button
                          type="button"
                          className="btn small"
                          onClick={() => onDelete(x._id)}
                          aria-label={`Delete ${x.title}`}
                          style={{
                            color: 'var(--over)',
                            borderColor: 'var(--over-border)',
                            background: 'var(--over-bg)',
                          }}
                        >
                          <DeleteIcon />
                          <span>Delete</span>
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}