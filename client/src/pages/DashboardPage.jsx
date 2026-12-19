import { useCallback, useEffect, useMemo, useState } from 'react';
import { useAuth } from '../context/AuthContext.jsx';
import { api, errorText, money } from '../services/api.js';
import BudgetPanel from '../components/BudgetPanel.jsx';
import ExpenseForm from '../components/ExpenseForm.jsx';
import ExpenseList from '../components/ExpenseList.jsx';

const EXPENSE_QUERY_LIMIT = 100;
const DONUT_COLORS = ['#8b5cf6', '#22d3ee', '#6366f1', '#38bdf8', '#c084fc', '#2dd4bf', '#fb7185', '#fbbf24'];

const pad2 = (n) => String(n).padStart(2, '0');

const localTodayParts = () => {
  const now = new Date();
  return { year: now.getFullYear(), monthIndex: now.getMonth(), day: now.getDate() };
};

const thisMonth = () => {
  const { year, monthIndex } = localTodayParts();
  return `${year}-${pad2(monthIndex + 1)}`;
};

const lastDay = (month) => {
  const [y, m] = month.split('-').map(Number);
  return pad2(new Date(y, m, 0).getDate());
};

const shiftMonth = (month, deltaMonths) => {
  const [y, m] = month.split('-').map(Number);
  const d = new Date(y, m - 1 + deltaMonths, 1);
  return `${d.getFullYear()}-${pad2(d.getMonth() + 1)}`;
};

const formatMonthLabel = (month) => {
  const [y, m] = month.split('-').map(Number);
  return new Date(y, m - 1, 1).toLocaleDateString('en-IN', { month: 'long', year: 'numeric' });
};

const formatShortMonth = (month) => {
  const [y, m] = month.split('-').map(Number);
  return new Date(y, m - 1, 1).toLocaleDateString('en-IN', { month: 'short' });
};

const formatShortDay = (dayStr) => {
  const [y, m, d] = dayStr.split('-').map(Number);
  return new Date(y, m - 1, d).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });
};

function parseExpenseDayInMonth(dateValue, month) {
  if (typeof dateValue !== 'string') return null;
  const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(dateValue.trim());
  if (!match) return null;
  const [, yStr, mStr, dStr] = match;
  const year = Number(yStr);
  const monthNum = Number(mStr);
  const day = Number(dStr);
  const daysInMonth = Number(lastDay(month));
  if (`${yStr}-${mStr}` !== month || day < 1 || day > daysInMonth) return null;

  const check = new Date(Date.UTC(year, monthNum - 1, day));
  if (
    check.getUTCFullYear() !== year ||
    check.getUTCMonth() !== monthNum - 1 ||
    check.getUTCDate() !== day
  ) {
    return null;
  }
  return { isoDay: `${yStr}-${mStr}-${dStr}`, day };
}

function getDayDenominator(month) {
  const { year, monthIndex, day } = localTodayParts();
  const [y, m] = month.split('-').map(Number);
  const daysInMonth = Number(lastDay(month));
  const selectedKey = y * 100 + m;
  const currentKey = year * 100 + (monthIndex + 1);

  if (selectedKey === currentKey) {
    const elapsed = Math.max(1, day);
    return { days: elapsed, label: `over ${elapsed} elapsed local ${elapsed === 1 ? 'day' : 'days'}` };
  }
  if (selectedKey > currentKey) {
    return { days: null, label: 'Future month — no elapsed days yet' };
  }
  return { days: Math.max(1, daysInMonth), label: `over ${daysInMonth} calendar days` };
}

function getExpensePageState(response, loadedCount) {
  const meta = response?.meta || response?.pagination || null;
  const totalFromMeta =
    typeof meta?.total === 'number' ? meta.total : typeof response?.total === 'number' ? response.total : null;

  if (typeof meta?.hasMore === 'boolean') return { hasMore: meta.hasMore, uncertainCap: false, totalCount: totalFromMeta };
  if (totalFromMeta !== null) return { hasMore: loadedCount < totalFromMeta, uncertainCap: false, totalCount: totalFromMeta };
  if (loadedCount >= EXPENSE_QUERY_LIMIT) return { hasMore: false, uncertainCap: true, totalCount: null };
  return { hasMore: false, uncertainCap: false, totalCount: null };
}

function BrandIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M4 16.5L9.5 11L13.5 15L20 7.5" stroke="currentColor" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M15.5 7.5H20V12" stroke="currentColor" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function MenuIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M4 7H20M4 12H20M4 17H20" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

function CollapseIcon({ collapsed }) {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d={collapsed ? 'M9 6L15 12L9 18' : 'M15 6L9 12L15 18'} stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function NavIcon({ name }) {
  if (name === 'analytics') {
    return (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <path d="M5 19V11M12 19V5M19 19V14" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
      </svg>
    );
  }
  if (name === 'budgets') {
    return (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <rect x="3" y="5" width="18" height="14" rx="3" stroke="currentColor" strokeWidth="2" />
        <path d="M3 10H21" stroke="currentColor" strokeWidth="2" />
      </svg>
    );
  }
  if (name === 'transactions') {
    return (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <path d="M7 7H20M7 12H20M7 17H14" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
        <circle cx="4" cy="7" r="1" fill="currentColor" />
        <circle cx="4" cy="12" r="1" fill="currentColor" />
        <circle cx="4" cy="17" r="1" fill="currentColor" />
      </svg>
    );
  }
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <rect x="3" y="3" width="8" height="8" rx="2" stroke="currentColor" strokeWidth="2" />
      <rect x="13" y="3" width="8" height="5" rx="2" stroke="currentColor" strokeWidth="2" />
      <rect x="13" y="10" width="8" height="11" rx="2" stroke="currentColor" strokeWidth="2" />
      <rect x="3" y="13" width="8" height="8" rx="2" stroke="currentColor" strokeWidth="2" />
    </svg>
  );
}

function LogoutIcon() {
  return (
    <svg width="17" height="17" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M10 17L15 12L10 7M15 12H4M14 4H18C19.1 4 20 4.9 20 6V18C20 19.1 19.1 20 18 20H14" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function SpendingTrendChart({ points, pageState }) {
  if (!points.length) return <p className="muted empty">No spending entries in this month yet.</p>;

  const width = 620;
  const height = 225;
  const padX = 36;
  const padY = 24;
  const plotW = width - padX * 2;
  const plotH = height - padY * 2;
  const maxVal = Math.max(...points.map((p) => p.total), 1);

  const coords = points.map((p, i) => ({
    ...p,
    x: points.length === 1 ? width / 2 : padX + (i / (points.length - 1)) * plotW,
    y: padY + plotH - (p.total / maxVal) * plotH,
  }));

  const linePath = coords.map((c, i) => `${i === 0 ? 'M' : 'L'} ${c.x} ${c.y}`).join(' ');
  const areaPath =
    coords.length > 1
      ? `${linePath} L ${coords[coords.length - 1].x} ${padY + plotH} L ${coords[0].x} ${padY + plotH} Z`
      : '';
  const tickIndices =
    coords.length <= 2 ? coords.map((_, i) => i) : [0, Math.floor((coords.length - 1) / 2), coords.length - 1];

  return (
    <>
      <svg className="chart-svg" viewBox={`0 0 ${width} ${height}`} role="img" aria-label="Daily spending trend chart">
        <defs>
          <linearGradient id="swTrendFill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#8b5cf6" stopOpacity="0.4" />
            <stop offset="65%" stopColor="#22d3ee" stopOpacity="0.12" />
            <stop offset="100%" stopColor="#22d3ee" stopOpacity="0" />
          </linearGradient>
          <linearGradient id="swTrendStroke" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#6366f1" />
            <stop offset="55%" stopColor="#a78bfa" />
            <stop offset="100%" stopColor="#22d3ee" />
          </linearGradient>
        </defs>
        {[0, 0.25, 0.5, 0.75, 1].map((step) => {
          const y = padY + plotH - step * plotH;
          return <line key={step} x1={padX} y1={y} x2={width - padX} y2={y} stroke="rgba(148,163,184,0.16)" strokeDasharray={step === 0 ? undefined : '4 4'} />;
        })}
        {areaPath && <path d={areaPath} fill="url(#swTrendFill)" />}
        {coords.length > 1 && <path d={linePath} fill="none" stroke="url(#swTrendStroke)" strokeWidth="2.9" strokeLinecap="round" strokeLinejoin="round" />}
        {coords.map((c) => (
          <circle key={c.date} cx={c.x} cy={c.y} r="4.5" fill="#10192d" stroke="#22d3ee" strokeWidth="2.4">
            <title>{`${formatShortDay(c.date)}: ${money(c.total)}`}</title>
          </circle>
        ))}
        {tickIndices.map((idx) => {
          const c = coords[idx];
          const anchor = idx === 0 ? 'start' : idx === coords.length - 1 ? 'end' : 'middle';
          return <text key={c.date} x={c.x} y={height - 5} fontSize="11" textAnchor={anchor} fill="#94a3b8">{formatShortDay(c.date)}</text>;
        })}
        <text x={padX} y={14} fontSize="11" fill="#94a3b8">Peak loaded day: {money(maxVal)}</text>
      </svg>
      <p className="muted analytics-five-note">
        All categories for the selected month.
        {pageState.hasMore
          ? ` Partial data — showing ${pageState.totalCount ? `loaded subset of ${pageState.totalCount}` : 'first page of'} records.`
          : pageState.uncertainCap
            ? ` Partial data — query capped at ${EXPENSE_QUERY_LIMIT} records; completeness uncertain.`
            : ''}
      </p>
    </>
  );
}

function CategoryDonutChart({ slices, categorySum, summaryTotalSpent }) {
  if (!slices.length || categorySum <= 0) return <p className="muted empty">No category spending recorded for this month yet.</p>;

  const radius = 64;
  const circumference = 2 * Math.PI * radius;
  let offset = 0;
  const hasMismatch = Math.abs(categorySum - summaryTotalSpent) >= 0.01;

  return (
    <>
      <div className="donut-layout">
        <div className="donut-chart">
          <svg viewBox="0 0 176 176" width="176" height="176" role="img" aria-label="Category spending donut chart">
            <circle cx="88" cy="88" r={radius} fill="none" stroke="rgba(148,163,184,0.14)" strokeWidth="18" />
            {slices.map((slice) => {
              const dash = (slice.share / 100) * circumference;
              const el = (
                <circle key={slice.category} cx="88" cy="88" r={radius} fill="none" stroke={slice.color} strokeWidth="18" strokeDasharray={`${dash} ${circumference}`} strokeDashoffset={-offset} transform="rotate(-90 88 88)">
                  <title>{`${slice.category}: ${money(slice.spent)} (${slice.share.toFixed(1)}%)`}</title>
                </circle>
              );
              offset += dash;
              return el;
            })}
          </svg>
          <div className="donut-center">
            <span className="kpi-label" style={{ fontSize: '0.68rem' }}>Categories Sum</span>
            <strong style={{ fontSize: '0.96rem', fontVariantNumeric: 'tabular-nums' }}>{money(categorySum)}</strong>
          </div>
        </div>
        <ul className="donut-legend">
          {slices.map((slice) => (
            <li className="donut-legend-item" key={slice.category}>
              <span className="donut-swatch" style={{ background: slice.color }} aria-hidden="true" />
              <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                {slice.category}{slice.unbudgeted ? ' · No budget' : ''}
              </span>
              <span style={{ textAlign: 'right' }}><strong>{slice.share.toFixed(0)}%</strong> <span className="muted">({money(slice.spent)})</span></span>
            </li>
          ))}
        </ul>
      </div>
      {hasMismatch && (
        <p className="muted analytics-five-note">
          Category total ({money(categorySum)}) differs from summary total ({money(summaryTotalSpent)}); shares use the category sum.
        </p>
      )}
    </>
  );
}

function BudgetComparisonChart({ rows, unbudgetedWithSpend }) {
  const budgeted = rows.filter((r) => r.limit !== null && r.limit !== undefined && Number(r.limit) > 0);
  if (!budgeted.length) return <p className="muted empty">No category budgets configured yet.</p>;
  const maxAmount = Math.max(...budgeted.map((r) => Math.max(Number(r.limit) || 0, Number(r.spent) || 0)), 1);

  return (
    <div className="budget-comparison">
      {budgeted.map((row) => {
        const limit = Number(row.limit) || 0;
        const spent = Number(row.spent) || 0;
        const isOver = Boolean(row.overBudget) || spent > limit;
        const utilPct = ((spent / limit) * 100).toFixed(1).replace(/\.0$/, '');
        return (
          <div className="budget-compare-row" key={row.category}>
            <div className="budget-compare-head">
              <strong>{row.category}</strong>
              <span className={isOver ? 'over-text' : 'muted'}>{money(spent)} / {money(limit)} ({utilPct}%)</span>
            </div>
            <div className="budget-compare-tracks">
              <div className="budget-compare-track" title={`Budget limit: ${money(limit)}`}>
                <div className="budget-compare-limit" style={{ width: `${Math.min(100, (limit / maxAmount) * 100)}%` }} />
              </div>
              <div className="budget-compare-track" title={`Actual spend: ${money(spent)}`}>
                <div className={`budget-compare-actual${isOver ? ' is-over' : ''}`} style={{ width: `${Math.min(100, (spent / maxAmount) * 100)}%` }} />
              </div>
            </div>
          </div>
        );
      })}
      {unbudgetedWithSpend.length > 0 && (
        <p className="muted" style={{ fontSize: '0.8rem', margin: 0 }}>
          Unbudgeted spending excluded from limit bars &amp; budget balance:{' '}
          <strong className="over-text">{unbudgetedWithSpend.map((r) => `${r.category} (${money(r.spent)})`).join(', ')}</strong>
        </p>
      )}
    </div>
  );
}

function WeeklySpendingChart({ weeks, month, pageState }) {
  const hasAny = weeks.some((w) => w.total > 0);
  if (!hasAny) return <p className="muted empty">No weekly expenses recorded in this month yet.</p>;

  const width = 580;
  const height = 220;
  const padX = 28;
  const padY = 24;
  const baseY = height - 34;
  const plotH = baseY - padY;
  const maxVal = Math.max(...weeks.map((w) => w.total), 1);
  const slotW = (width - padX * 2) / weeks.length;
  const shortMonth = formatShortMonth(month);

  return (
    <>
      <svg className="chart-svg" viewBox={`0 0 ${width} ${height}`} role="img" aria-label="Weekly spending analysis bar chart">
        <defs>
          <linearGradient id="swWeeklyGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#22d3ee" stopOpacity="0.95" />
            <stop offset="100%" stopColor="#7c3aed" stopOpacity="0.72" />
          </linearGradient>
        </defs>
        {[0, 0.5, 1].map((t) => {
          const y = baseY - t * plotH;
          return <line key={t} x1={padX} y1={y} x2={width - padX} y2={y} stroke="rgba(148,163,184,0.15)" strokeDasharray="3 3" />;
        })}
        {weeks.map((w, idx) => {
          const barH = (w.total / maxVal) * plotH;
          const barW = Math.min(68, slotW * 0.58);
          const x = padX + idx * slotW + (slotW - barW) / 2;
          const y = baseY - barH;
          const axisLabel = `${w.label} (${w.range})`;
          return (
            <g key={w.label}>
              <rect x={x} y={y} width={barW} height={barH} rx="7" fill="url(#swWeeklyGrad)">
                <title>{`${w.label} · ${shortMonth} ${w.range}: ${money(w.total)} (${w.count} tx)`}</title>
              </rect>
              <text x={x + barW / 2} y={Math.max(14, y - 6)} fontSize="10.5" textAnchor="middle" fill="#e2e8f0">
                {w.total > 0 ? money(w.total) : ''}
              </text>
              <text x={x + barW / 2} y={height - 11} fontSize="10.5" textAnchor="middle" fill="#94a3b8">
                {axisLabel}
              </text>
            </g>
          );
        })}
      </svg>
      <p className="muted analytics-five-note">
        All categories in {formatMonthLabel(month)} grouped into 7-day date ranges.
        {pageState.hasMore
          ? ' Partial data — additional records exist beyond this page.'
          : pageState.uncertainCap
            ? ` Partial data — capped at ${EXPENSE_QUERY_LIMIT} records; totals may be incomplete.`
            : ''}
      </p>
    </>
  );
}

function SixMonthComparisonChart({ series, selectedMonth }) {
  if (!series.length) return <p className="muted empty">No historical monthly summary data available.</p>;

  const availableValues = series.filter((s) => s.available && typeof s.spent === 'number').map((s) => s.spent);
  const hasAnySpend = availableValues.some((v) => v > 0);
  const hasUnavailable = series.some((s) => !s.available);
  const maxVal = Math.max(...availableValues, 1);
  const width = 580;
  const height = 220;
  const padX = 28;
  const padY = 24;
  const baseY = height - 34;
  const plotH = baseY - padY;
  const slotW = (width - padX * 2) / series.length;

  return (
    <>
      <svg className="chart-svg" viewBox={`0 0 ${width} ${height}`} role="img" aria-label="Last 6 months spending comparison chart">
        <defs>
          <linearGradient id="swMonthActive" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#22d3ee" />
            <stop offset="100%" stopColor="#6366f1" />
          </linearGradient>
          <linearGradient id="swMonthBase" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#a78bfa" stopOpacity="0.88" />
            <stop offset="100%" stopColor="#4c1d95" stopOpacity="0.72" />
          </linearGradient>
        </defs>
        {[0, 0.5, 1].map((t) => {
          const y = baseY - t * plotH;
          return <line key={t} x1={padX} y1={y} x2={width - padX} y2={y} stroke="rgba(148,163,184,0.15)" strokeDasharray="3 3" />;
        })}
        {series.map((item, idx) => {
          const barW = Math.min(64, slotW * 0.58);
          const x = padX + idx * slotW + (slotW - barW) / 2;
          const isCurrent = item.month === selectedMonth;

          if (!item.available || typeof item.spent !== 'number') {
            const placeholderH = 14;
            const y = baseY - placeholderH;
            return (
              <g key={item.month}>
                <rect
                  x={x}
                  y={y}
                  width={barW}
                  height={placeholderH}
                  rx="5"
                  fill="rgba(148,163,184,0.08)"
                  stroke="rgba(148,163,184,0.45)"
                  strokeWidth="1.2"
                  strokeDasharray="4 3"
                >
                  <title>{`${formatMonthLabel(item.month)}: Summary unavailable (request failed)`}</title>
                </rect>
                <text x={x + barW / 2} y={Math.max(14, y - 6)} fontSize="10" textAnchor="middle" fill="#94a3b8">
                  N/A
                </text>
                <text x={x + barW / 2} y={height - 11} fontSize="11" textAnchor="middle" fill="#94a3b8">
                  {formatShortMonth(item.month)}
                </text>
              </g>
            );
          }

          const barH = (item.spent / maxVal) * plotH;
          const y = baseY - barH;
          return (
            <g key={item.month}>
              <rect
                x={x}
                y={y}
                width={barW}
                height={barH}
                rx="7"
                fill={isCurrent ? 'url(#swMonthActive)' : 'url(#swMonthBase)'}
                stroke={isCurrent ? '#22d3ee' : 'none'}
                strokeWidth={isCurrent ? '1.5' : '0'}
              >
                <title>{`${formatMonthLabel(item.month)}: ${money(item.spent)}`}</title>
              </rect>
              <text x={x + barW / 2} y={Math.max(14, y - 6)} fontSize="10.5" textAnchor="middle" fill="#e2e8f0">
                {item.spent > 0 ? money(item.spent) : money(0)}
              </text>
              <text x={x + barW / 2} y={height - 11} fontSize="11" textAnchor="middle" fill={isCurrent ? '#f3f6fc' : '#94a3b8'} fontWeight={isCurrent ? '700' : '400'}>
                {formatShortMonth(item.month)}
              </text>
            </g>
          );
        })}
      </svg>
      <p className="muted analytics-five-note">
        {hasUnavailable
          ? 'Dashed N/A bars indicate months whose summary request failed; they are not confirmed zero spending.'
          : hasAnySpend
            ? `Actual MongoDB monthly totals for the 6 months ending ${formatMonthLabel(selectedMonth)} (highlighted = selected month).`
            : 'Confirmed zero spending across the last 6 calendar months.'}
      </p>
    </>
  );
}

export default function DashboardPage() {
  const { user, logout } = useAuth();
  const [month, setMonth] = useState(thisMonth());
  const [categoryFilter, setCategoryFilter] = useState('');
  const [categories, setCategories] = useState([]);
  const [summary, setSummary] = useState(null);
  const [sixMonthSeries, setSixMonthSeries] = useState([]);
  const [allMonthExpenses, setAllMonthExpenses] = useState([]);
  const [allMonthResponse, setAllMonthResponse] = useState(null);
  const [expenses, setExpenses] = useState([]);
  const [expenseResponse, setExpenseResponse] = useState(null);
  const [editing, setEditing] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [activeNav, setActiveNav] = useState('overview');

  const load = useCallback(async () => {
    setError('');
    const from = `${month}-01`;
    const to = `${month}-${lastDay(month)}`;
    const trailingMonths = [-5, -4, -3, -2, -1, 0].map((d) => shiftMonth(month, d));
    const priorMonths = trailingMonths.filter((m) => m !== month);

    try {
      const [s, fullMonthExp, filteredExp, priorSummaries] = await Promise.all([
        api.summary(month),
        api.expenses({ from, to, limit: EXPENSE_QUERY_LIMIT }),
        categoryFilter
          ? api.expenses({ from, to, category: categoryFilter, limit: EXPENSE_QUERY_LIMIT })
          : Promise.resolve(null),
        Promise.all(priorMonths.map((m) => api.summary(m).catch(() => null))),
      ]);

      const priorMap = new Map();
      priorMonths.forEach((m, idx) => {
        priorMap.set(m, priorSummaries[idx]?.data ?? null);
      });

      const fullRows = Array.isArray(fullMonthExp?.data) ? fullMonthExp.data : [];
      const tableSource = categoryFilter ? filteredExp : fullMonthExp;
      const tableRows = categoryFilter && Array.isArray(filteredExp?.data) ? filteredExp.data : fullRows;

      setSummary(s.data);
      setAllMonthExpenses(fullRows);
      setAllMonthResponse(fullMonthExp || null);
      setExpenses(tableRows);
      setExpenseResponse(tableSource || null);
      setSixMonthSeries(
        trailingMonths.map((m) => {
          const data = m === month ? s.data : priorMap.get(m);
          const spentNum = Number(data?.totalSpent);
          const available = Boolean(data) && Number.isFinite(spentNum);
          return {
            month: m,
            spent: available ? spentNum : null,
            available,
          };
        })
      );
    } catch (err) {
      setError(errorText(err));
    } finally {
      setLoading(false);
    }
  }, [month, categoryFilter]);

  useEffect(() => {
    api.categories().then((r) => setCategories(r.data)).catch((e) => setError(errorText(e)));
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  useEffect(() => {
    if (loading) return;
    const sections = [
      { id: 'section-overview', key: 'overview' },
      { id: 'section-analytics', key: 'analytics' },
      { id: 'section-budgets', key: 'budgets' },
      { id: 'section-transactions', key: 'transactions' },
    ];
    const elements = sections.map((s) => ({ ...s, el: document.getElementById(s.id) })).filter((i) => i.el);
    if (!elements.length || typeof IntersectionObserver === 'undefined') return;

    const visible = new Map();
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          const match = elements.find((i) => i.el === entry.target);
          if (!match) continue;
          if (entry.isIntersecting) visible.set(match.key, entry.boundingClientRect.top);
          else visible.delete(match.key);
        }
        if (visible.size > 0) {
          const nearest = Array.from(visible.entries()).sort((a, b) => Math.abs(a[1]) - Math.abs(b[1]))[0];
          setActiveNav(nearest[0]);
        }
      },
      { rootMargin: '-18% 0px -55% 0px', threshold: [0, 0.25] }
    );
    for (const item of elements) observer.observe(item.el);
    return () => observer.disconnect();
  }, [loading, month, categoryFilter]);

  async function saveExpense(form) {
    if (editing) await api.updateExpense(editing._id, form);
    else await api.addExpense(form);
    setEditing(null);
    await load();
  }

  async function removeExpense(id) {
    if (!window.confirm('Delete this expense?')) return;
    try {
      await api.deleteExpense(id);
      await load();
    } catch (err) {
      setError(errorText(err));
    }
  }

  const jumpTo = (sectionId, navKey) => {
    setActiveNav(navKey);
    setSidebarOpen(false);
    document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const fullMonthPageState = useMemo(
    () => getExpensePageState(allMonthResponse, allMonthExpenses.length),
    [allMonthResponse, allMonthExpenses.length]
  );

  const tablePageState = useMemo(
    () => getExpensePageState(expenseResponse, expenses.length),
    [expenseResponse, expenses.length]
  );

  const dailyTrend = useMemo(() => {
    const map = new Map();
    for (const item of allMonthExpenses) {
      const parsed = parseExpenseDayInMonth(item?.date, month);
      if (!parsed) continue;
      const amount = Number(item?.amount);
      if (!Number.isFinite(amount)) continue;
      map.set(parsed.isoDay, (map.get(parsed.isoDay) || 0) + amount);
    }
    return Array.from(map.entries()).sort(([a], [b]) => a.localeCompare(b)).map(([date, total]) => ({ date, total }));
  }, [allMonthExpenses, month]);

  const weeklySeries = useMemo(() => {
    const daysInMonth = Number(lastDay(month));
    const ranges = [
      { label: 'W1', start: 1, end: Math.min(7, daysInMonth) },
      { label: 'W2', start: 8, end: Math.min(14, daysInMonth) },
      { label: 'W3', start: 15, end: Math.min(21, daysInMonth) },
      { label: 'W4', start: 22, end: Math.min(28, daysInMonth) },
      ...(daysInMonth >= 29 ? [{ label: 'W5', start: 29, end: daysInMonth }] : []),
    ];
    const buckets = ranges.map((r) => ({ ...r, month, range: `${r.start}–${r.end}`, total: 0, count: 0 }));

    for (const item of allMonthExpenses) {
      const parsed = parseExpenseDayInMonth(item?.date, month);
      if (!parsed) continue;
      const amount = Number(item?.amount);
      if (!Number.isFinite(amount)) continue;
      const idx = Math.min(buckets.length - 1, Math.floor((parsed.day - 1) / 7));
      buckets[idx].total += amount;
      buckets[idx].count += 1;
    }
    return buckets;
  }, [allMonthExpenses, month]);

  const loadedExpenseSum = useMemo(
    () => expenses.reduce((acc, x) => acc + (Number.isFinite(Number(x?.amount)) ? Number(x.amount) : 0), 0),
    [expenses]
  );
  const summaryCategories = summary?.categories || [];
  const totalSpent = Number(summary?.totalSpent ?? 0);
  const summaryTotalBudget = Number(summary?.totalBudget ?? 0);
  const over = summary?.overBudgetCategories || [];

  const categoryClassification = useMemo(() => {
    const withinBudget = [];
    const overBudget = [];
    const unbudgetedWithSpend = [];
    const unbudgetedIdle = [];
    let configuredBudgetSum = 0;
    let budgetedSpentSum = 0;
    let unbudgetedSpentSum = 0;
    let hasAnyBudgetRow = false;

    for (const row of summaryCategories) {
      const limitNum = Number(row?.limit);
      const hasLimit = row?.limit !== null && row?.limit !== undefined && Number.isFinite(limitNum) && limitNum > 0;
      const spent = Number(row?.spent || 0);
      if (hasLimit) {
        hasAnyBudgetRow = true;
        configuredBudgetSum += limitNum;
        budgetedSpentSum += spent;
        if (Boolean(row.overBudget) || spent > limitNum) overBudget.push(row);
        else withinBudget.push(row);
      } else if (spent > 0) {
        unbudgetedSpentSum += spent;
        unbudgetedWithSpend.push(row);
      } else {
        unbudgetedIdle.push(row);
      }
    }

    const totalBudget = hasAnyBudgetRow ? configuredBudgetSum : summaryTotalBudget;
    return {
      withinBudget,
      overBudget,
      unbudgetedWithSpend,
      unbudgetedIdle,
      totalBudget,
      budgetedSpent: budgetedSpentSum,
      unbudgetedSpending: unbudgetedSpentSum,
    };
  }, [summaryCategories, summaryTotalBudget]);

  const totalBudget = categoryClassification.totalBudget;
  const budgetedSpent = categoryClassification.budgetedSpent;
  const unbudgetedSpending = categoryClassification.unbudgetedSpending;

  const categorySum = useMemo(() => summaryCategories.reduce((acc, r) => acc + Number(r.spent || 0), 0), [summaryCategories]);

  const donutSlices = useMemo(() => {
    const active = summaryCategories.filter((r) => Number(r.spent) > 0).sort((a, b) => Number(b.spent) - Number(a.spent));
    if (categorySum <= 0) return [];
    return active.map((r, idx) => ({
      category: r.category,
      spent: Number(r.spent || 0),
      share: (Number(r.spent || 0) / categorySum) * 100,
      unbudgeted: r.limit === null || r.limit === undefined || Number(r.limit) <= 0,
      color: DONUT_COLORS[idx % DONUT_COLORS.length],
    }));
  }, [summaryCategories, categorySum]);

  const topCategory = donutSlices[0] || null;
  const dayInfo = useMemo(() => getDayDenominator(month), [month]);
  const avgDailySpend = dayInfo.days ? totalSpent / dayInfo.days : null;

  // Budget KPIs strictly use configured budget & budgeted category spending (never unbudgeted spending).
  const remainingBudget = totalBudget - budgetedSpent;
  const isBudgetedOver = totalBudget > 0 && budgetedSpent > totalBudget;
  const budgetUtilizationPct = totalBudget > 0 ? (budgetedSpent / totalBudget) * 100 : 0;
  const budgetUtilizationLabel = totalBudget > 0
    ? `${budgetUtilizationPct.toFixed(1).replace(/\.0$/, '') === '0' ? budgetUtilizationPct.toFixed(1) : budgetUtilizationPct.toFixed(1)}%`
    : '—';

  const budgetedCount = categoryClassification.withinBudget.length + categoryClassification.overBudget.length;
  const unbudgetedSpendCount = categoryClassification.unbudgetedWithSpend.length;
  const userInitial = (user?.name || 'U').slice(0, 1).toUpperCase();

  const analyticsCapped = fullMonthPageState.hasMore || fullMonthPageState.uncertainCap;
  const tableCapped = tablePageState.hasMore || tablePageState.uncertainCap;

  return (
    <div className={`app-layout${sidebarCollapsed ? ' is-collapsed' : ''}`}>
      <div className={`drawer-backdrop${sidebarOpen ? ' is-open' : ''}`} onClick={() => setSidebarOpen(false)} aria-hidden="true" />

      <aside className={`sidebar${sidebarOpen ? ' is-open' : ''}`} aria-label="Primary navigation">
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '0.35rem' }}>
          <div className="brand">
            <span className="brand-mark"><BrandIcon /></span>
            <span className="brand-label">SpendWise</span>
          </div>
          <button type="button" className="btn small" onClick={() => setSidebarCollapsed((c) => !c)} aria-label={sidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}>
            <CollapseIcon collapsed={sidebarCollapsed} />
          </button>
        </div>

        <nav className="nav-list">
          {[
            { id: 'section-overview', key: 'overview', label: 'Dashboard' },
            { id: 'section-analytics', key: 'analytics', label: 'Analytics' },
            { id: 'section-budgets', key: 'budgets', label: 'Budgets' },
            { id: 'section-transactions', key: 'transactions', label: 'Transactions' },
          ].map((item) => (
            <button
              key={item.key}
              type="button"
              className={`nav-item${activeNav === item.key ? ' is-active' : ''}`}
              aria-current={activeNav === item.key ? 'page' : undefined}
              onClick={() => jumpTo(item.id, item.key)}
            >
              <NavIcon name={item.key} />
              <span className="nav-label">{item.label}</span>
            </button>
          ))}
        </nav>

        <div className="sidebar-footer">
          <div className="sidebar-profile">
            <span className="sidebar-avatar" aria-hidden="true">{userInitial}</span>
            <div className="sidebar-profile-meta" style={{ minWidth: 0 }}>
              <div style={{ fontWeight: 600, fontSize: '0.86rem', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{user.name}</div>
              <div className="muted" style={{ fontSize: '0.75rem' }}>{formatMonthLabel(month)}</div>
            </div>
          </div>
          <button type="button" className="btn" onClick={logout}>
            <LogoutIcon />
            <span className="nav-label">Log out</span>
          </button>
        </div>
      </aside>

      <div className="main-column">
        <div className="shell">
          <header className="topbar" id="section-overview">
            <button type="button" className="btn small menu-toggle" onClick={() => setSidebarOpen((o) => !o)} aria-label="Toggle navigation menu" aria-expanded={sidebarOpen}>
              <MenuIcon />
            </button>
            <div>
              <h1>Welcome back, {user.name}</h1>
              <p className="card-subtitle">Full-month analytics for {formatMonthLabel(month)} (unfiltered by category)</p>
            </div>
            <label className="month">
              Month
              <input type="month" value={month} onChange={(e) => e.target.value && setMonth(e.target.value)} />
            </label>
            <span className="muted who">{user.name}</span>
          </header>

          {error && <p className="error banner" role="alert">{error}</p>}

          {loading ? (
            <p className="muted">Loading your month…</p>
          ) : (
            <>
              {isBudgetedOver && (
                <p className="warning" role="alert" style={{ marginBottom: '0.85rem' }}>
                  Budgeted category overrun: Budgeted spending ({money(budgetedSpent)}) exceeds configured budget ({money(totalBudget)}) by {money(Math.abs(remainingBudget))}.
                </p>
              )}
              {over.length > 0 && (
                <p className="warning" role="status" style={{ marginBottom: '0.85rem' }}>
                  Category overspending: Over budget in {over.join(', ')}.
                </p>
              )}
              {unbudgetedSpendCount > 0 && (
                <p className="warning notice-warn" role="status" style={{ marginBottom: '0.85rem' }}>
                  Unbudgeted spending ({money(unbudgetedSpending)}): {categoryClassification.unbudgetedWithSpend.map((r) => `${r.category} (${money(r.spent)})`).join(', ')} — excluded from budget utilization &amp; remaining balance.
                </p>
              )}
              {(analyticsCapped || tableCapped) && (
                <p className="warning notice-warn" role="status" style={{ marginBottom: '0.85rem' }}>
                  {analyticsCapped && tableCapped
                    ? `Record cap notice: Both full-month analytics (${allMonthExpenses.length} loaded) and Recent Transactions (${expenses.length} loaded) hit the ${EXPENSE_QUERY_LIMIT}-record limit or report more pages; chart totals are partial.`
                    : analyticsCapped
                      ? `Record cap notice: Full-month expense query returned ${allMonthExpenses.length} records (limit ${EXPENSE_QUERY_LIMIT} or more pages available); daily and weekly charts are partial.`
                      : `Record cap notice: Recent Transactions returned ${expenses.length} records (limit ${EXPENSE_QUERY_LIMIT} or more pages available); table list is partial.`}
                </p>
              )}

              <section className="kpi-grid" aria-label="Key financial metrics">
                <article className="kpi-card kpi-accent">
                  <span className="kpi-label">Total Monthly Spending</span>
                  <span className="kpi-value">{money(totalSpent)}</span>
                  <span className="kpi-meta">Budgeted {money(budgetedSpent)} · Unbudgeted {money(unbudgetedSpending)}</span>
                </article>
                <article className="kpi-card kpi-cyan">
                  <span className="kpi-label">Configured Budget</span>
                  <span className="kpi-value">{totalBudget > 0 ? money(totalBudget) : '—'}</span>
                  <span className="kpi-meta">{budgetedCount > 0 ? `${budgetedCount} budgeted · ${expenses.length} shown (${money(loadedExpenseSum)})` : 'No limits set yet'}</span>
                </article>
                <article className="kpi-card kpi-indigo">
                  <span className="kpi-label">Budget Utilization</span>
                  <span className={`kpi-value${budgetUtilizationPct > 100 ? ' over-text' : ''}`}>{budgetUtilizationLabel}</span>
                  <span className="kpi-meta">{totalBudget > 0 ? `${money(budgetedSpent)} of ${money(totalBudget)} budgeted` : 'Set budgets to track'}</span>
                </article>
                <article className="kpi-card kpi-blue">
                  <span className="kpi-label">{totalBudget > 0 && remainingBudget < 0 ? 'Budget Overrun' : 'Remaining Budget'}</span>
                  <span className={`kpi-value${totalBudget > 0 && remainingBudget < 0 ? ' over-text' : ''}`}>{totalBudget > 0 ? money(Math.abs(remainingBudget)) : '—'}</span>
                  <span className="kpi-meta">{totalBudget > 0 ? (remainingBudget < 0 ? 'Budgeted spend over limit' : `Excludes ${money(unbudgetedSpending)} unbudgeted`) : 'Add category budgets'}</span>
                </article>
              </section>

              <section className="analytics-grid" id="section-analytics" aria-label="Primary spending analytics">
                <div className="card">
                  <div className="card-header">
                    <div>
                      <h2>1. Spending Trend</h2>
                      <p className="card-subtitle">Daily totals in {formatMonthLabel(month)} (all categories)</p>
                    </div>
                  </div>
                  <SpendingTrendChart points={dailyTrend} pageState={fullMonthPageState} />
                </div>
                <div className="card">
                  <div className="card-header">
                    <div>
                      <h2>2. Category Breakdown</h2>
                      <p className="card-subtitle">Full-month spend share across categories</p>
                    </div>
                  </div>
                  <CategoryDonutChart slices={donutSlices} categorySum={categorySum} summaryTotalSpent={totalSpent} />
                </div>
              </section>

              <section className="analytics-subgrid" aria-label="Weekly and monthly comparison analytics">
                <div className="card">
                  <div className="card-header">
                    <div>
                      <h2>4. Weekly Spending Analysis</h2>
                      <p className="card-subtitle">All-category weekly totals for {formatMonthLabel(month)}</p>
                    </div>
                  </div>
                  <WeeklySpendingChart weeks={weeklySeries} month={month} pageState={fullMonthPageState} />
                </div>
                <div className="card">
                  <div className="card-header">
                    <div>
                      <h2>5. Monthly Spending Comparison</h2>
                      <p className="card-subtitle">Last 6 calendar months ending {formatMonthLabel(month)}</p>
                    </div>
                  </div>
                  <SixMonthComparisonChart series={sixMonthSeries} selectedMonth={month} />
                </div>
              </section>

              <section className="kpi-grid kpi-grid-3" aria-label="Spending insights">
                <article className="kpi-card kpi-accent">
                  <span className="kpi-label">Highest-Spending Category</span>
                  <span className="kpi-value" style={{ fontSize: '1.25rem' }}>{topCategory ? topCategory.category : '—'}</span>
                  <span className="kpi-meta">{topCategory ? `${money(topCategory.spent)} (${topCategory.share.toFixed(1)}% of category sum)${topCategory.unbudgeted ? ' · no budget' : ''}` : 'No spending logged yet'}</span>
                </article>
                <article className="kpi-card kpi-cyan">
                  <span className="kpi-label">Average Daily Spending</span>
                  <span className="kpi-value" style={{ fontSize: '1.25rem' }}>{avgDailySpend === null ? '—' : money(avgDailySpend)}</span>
                  <span className="kpi-meta">Summary spend {dayInfo.label}</span>
                </article>
                <article className="kpi-card kpi-indigo">
                  <span className="kpi-label">Unbudgeted Spending</span>
                  <span className="kpi-value" style={{ fontSize: '1.25rem' }}>{money(unbudgetedSpending)}</span>
                  <span className="kpi-meta">
                    {isBudgetedOver ? `Budget overrun ${money(Math.abs(remainingBudget))} · ` : ''}
                    {over.length > 0 ? `Over: ${over.join(', ')} · ` : ''}
                    {unbudgetedSpendCount > 0 ? `${unbudgetedSpendCount} categories without budget` : 'All spend covered by budgets'}
                  </span>
                </article>
              </section>

              <div className="grid">
                <section className="card span-2" id="section-budgets">
                  <div className="card-header">
                    <div>
                      <h2>3. Budget Comparison</h2>
                      <p className="card-subtitle">
                        {money(budgetedSpent)} budgeted spent{totalBudget > 0 ? ` of ${money(totalBudget)} configured` : ''} · {money(unbudgetedSpending)} unbudgeted · {categoryClassification.withinBudget.length} within · {categoryClassification.overBudget.length} over
                      </p>
                    </div>
                  </div>
                  <BudgetComparisonChart rows={summaryCategories} unbudgetedWithSpend={categoryClassification.unbudgetedWithSpend} />
                  <div style={{ marginTop: '1rem' }}>
                    <BudgetPanel month={month} rows={summaryCategories} onChange={load} onError={setError} />
                  </div>
                </section>

                <section className="card">
                  <ExpenseForm key={editing?._id || 'new'} categories={categories} editing={editing} onSave={saveExpense} onCancel={() => setEditing(null)} />
                </section>

                <section className="card span-3" id="section-transactions">
                  <p className="card-subtitle" style={{ marginBottom: '0.5rem' }}>
                    {categoryFilter
                      ? `Transactions filter: ${categoryFilter} (applies to Recent Transactions only; all 5 analytics charts remain full-month unfiltered).`
                      : 'Showing all categories for Recent Transactions.'}
                  </p>
                  <ExpenseList expenses={expenses} categories={categories} filter={categoryFilter} onFilter={setCategoryFilter} onEdit={setEditing} onDelete={removeExpense} />
                </section>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}