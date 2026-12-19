import { useState } from 'react';
import { errorText } from '../services/api.js';

const today = () => new Date().toISOString().slice(0, 10);

export default function ExpenseForm({ categories, editing, onSave, onCancel }) {
  const [form, setForm] = useState({
    title: editing?.title || '',
    amount: editing?.amount || '',
    category: editing?.category || 'Food',
    date: editing ? editing.date.slice(0, 10) : today(),
    note: editing?.note || '',
  });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  async function submit(e) {
    e.preventDefault();
    setError('');
    setBusy(true);
    try {
      await onSave({ ...form, amount: Number(form.amount) });
      if (!editing) setForm({ ...form, title: '', amount: '', note: '' });
    } catch (err) {
      setError(errorText(err));
    } finally {
      setBusy(false);
    }
  }

  return (
    <form
      onSubmit={submit}
      className="stack expense-form-card"
      noValidate
      style={{
        background: 'var(--surface)',
        border: '1px solid var(--line)',
        borderRadius: 'var(--radius-md)',
        padding: '1.35rem 1.4rem',
        boxShadow: 'var(--shadow-sm)',
      }}
    >
      <div className="card-header" style={{ marginBottom: '0.25rem' }}>
        <div>
          <h2 style={{ fontSize: '1.12rem', fontWeight: 700, color: 'var(--ink)' }}>
            {editing ? 'Edit transaction' : 'Add a transaction'}
          </h2>
          <p className="card-subtitle">
            {editing ? 'Update the selected expense details.' : 'Log a new expense against your monthly budget.'}
          </p>
        </div>
      </div>

      <label>
        What was it for
        <input
          value={form.title}
          onChange={set('title')}
          maxLength={80}
          placeholder="e.g., Groceries, Metro pass"
          required
        />
      </label>

      <div className="two">
        <label>
          Amount (₹)
          <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
            <span
              aria-hidden="true"
              style={{
                position: 'absolute',
                left: '0.72rem',
                color: 'var(--muted)',
                fontWeight: 600,
                pointerEvents: 'none',
              }}
            >
              ₹
            </span>
            <input
              type="number"
              min="0.01"
              step="0.01"
              value={form.amount}
              onChange={set('amount')}
              placeholder="0.00"
              required
              style={{ width: '100%', paddingLeft: '1.85rem', fontVariantNumeric: 'tabular-nums' }}
            />
          </div>
        </label>

        <label>
          Date
          <input type="date" value={form.date} onChange={set('date')} required />
        </label>
      </div>

      <label>
        Category
        <select value={form.category} onChange={set('category')}>
          {categories.map((c) => (
            <option key={c}>{c}</option>
          ))}
        </select>
      </label>

      <label>
        Note (optional)
        <input
          value={form.note}
          onChange={set('note')}
          maxLength={300}
          placeholder="Add context or receipt reference"
        />
      </label>

      {error && (
        <p className="error" role="alert">
          {error}
        </p>
      )}

      <div className="row-gap" style={{ marginTop: '0.2rem' }}>
        <button className="btn primary" disabled={busy} style={{ flex: 1 }}>
          {busy ? 'Please wait…' : editing ? 'Save changes' : 'Add transaction'}
        </button>
        {editing && (
          <button type="button" className="btn" onClick={onCancel}>
            Cancel
          </button>
        )}
      </div>
    </form>
  );
}