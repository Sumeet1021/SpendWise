const TOKEN_KEY = 'spendwise_token';

export const tokenStore = {
  get: () => localStorage.getItem(TOKEN_KEY),
  set: (t) => localStorage.setItem(TOKEN_KEY, t),
  clear: () => localStorage.removeItem(TOKEN_KEY),
};

// Thin fetch wrapper: adds the JWT, parses JSON, and throws an Error carrying the API's message.
async function request(path, { method = 'GET', body, params } = {}) {
  const qs = params
    ? '?' + new URLSearchParams(Object.entries(params).filter(([, v]) => v !== '' && v != null))
    : '';
  const token = tokenStore.get();

  let res;
  try {
    res = await fetch(`/api${path}${qs}`, {
      method,
      headers: {
        'Content-Type': 'application/json',
        ...(token && { Authorization: `Bearer ${token}` }),
      },
      body: body ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new Error('Cannot reach the server. Check that the API is running.');
  }

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const err = new Error(data.message || 'Request failed');
    err.status = res.status;
    err.details = data.details;
    throw err;
  }
  return data;
}

export const api = {
  register: (body) => request('/auth/register', { method: 'POST', body }),
  login: (body) => request('/auth/login', { method: 'POST', body }),
  me: () => request('/auth/me'),
  categories: () => request('/categories'),
  expenses: (params) => request('/expenses', { params }),
  addExpense: (body) => request('/expenses', { method: 'POST', body }),
  updateExpense: (id, body) => request(`/expenses/${id}`, { method: 'PUT', body }),
  deleteExpense: (id) => request(`/expenses/${id}`, { method: 'DELETE' }),
  summary: (month) => request('/summary', { params: { month } }),
  setBudget: (body) => request('/budgets', { method: 'PUT', body }),
  deleteBudget: (id) => request(`/budgets/${id}`, { method: 'DELETE' }),
};

// Turns an API error into one readable string, including per-field messages.
export const errorText = (err) =>
  err.details?.length ? err.details.map((d) => d.message).join('. ') : err.message;

export const money = (n) =>
  new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 2 }).format(n || 0);
