process.env.NODE_ENV = 'test';
process.env.JWT_SECRET = 'test-secret';

const mongoose = require('mongoose');
const request = require('supertest');
const { MongoMemoryServer } = require('mongodb-memory-server');
const app = require('../src/app');

let mongod;
let token;

const user = { name: 'Asha', email: 'asha@example.com', password: 'password123' };
const auth = () => ({ Authorization: `Bearer ${token}` });
const thisMonth = new Date().toISOString().slice(0, 7);

beforeAll(async () => {
  mongod = await MongoMemoryServer.create();
  await mongoose.connect(mongod.getUri());
});

afterAll(async () => {
  await mongoose.disconnect();
  if (mongod) await mongod.stop();
});

describe('Auth', () => {
  it('registers a user and returns a token without the password', async () => {
    const res = await request(app).post('/api/auth/register').send(user);
    expect(res.status).toBe(201);
    expect(res.body.token).toBeDefined();
    expect(res.body.user.password).toBeUndefined();
    token = res.body.token;
  });

  it('rejects a duplicate email', async () => {
    const res = await request(app).post('/api/auth/register').send(user);
    expect(res.status).toBe(409);
  });

  it('rejects a short password with field details', async () => {
    const res = await request(app)
      .post('/api/auth/register')
      .send({ name: 'B', email: 'b@example.com', password: '123' });
    expect(res.status).toBe(400);
    expect(res.body.details[0].field).toBe('password');
  });

  it('logs in with correct credentials and rejects wrong ones', async () => {
    const ok = await request(app).post('/api/auth/login').send({ email: user.email, password: user.password });
    expect(ok.status).toBe(200);
    const bad = await request(app).post('/api/auth/login').send({ email: user.email, password: 'wrongpass1' });
    expect(bad.status).toBe(401);
  });

  it('blocks protected routes without a token', async () => {
    const res = await request(app).get('/api/expenses');
    expect(res.status).toBe(401);
  });

  it('gets current user with a valid token', async () => {
    expect(token).toBeDefined();
    const res = await request(app).get('/api/auth/me').set(auth());
    expect(res.status).toBe(200);
    expect(res.body.user.name).toBe(user.name);
    expect(res.body.user.email).toBe(user.email);
    expect(res.body.user.password).toBeUndefined();
  });
});

describe('Expenses', () => {
  let id;

  it('validates input on create', async () => {
    const res = await request(app)
      .post('/api/expenses')
      .set(auth())
      .send({ title: '', amount: -5, category: 'Nope' });
    expect(res.status).toBe(400);
    expect(res.body.details.length).toBeGreaterThanOrEqual(3);
  });

  it('creates an expense', async () => {
    const res = await request(app)
      .post('/api/expenses')
      .set(auth())
      .send({ title: 'Lunch', amount: 250, category: 'Food', date: new Date().toISOString() });
    expect(res.status).toBe(201);
    expect(res.body.data.amount).toBe(250);
    id = res.body.data._id;
  });

  it('lists and filters by category', async () => {
    await request(app).post('/api/expenses').set(auth()).send({ title: 'Bus', amount: 40, category: 'Transport' });
    const res = await request(app).get('/api/expenses?category=Food').set(auth());
    expect(res.status).toBe(200);
    expect(res.body.data).toHaveLength(1);
    expect(res.body.data[0].title).toBe('Lunch');
  });

  it('updates an expense', async () => {
    const res = await request(app)
      .put(`/api/expenses/${id}`)
      .set(auth())
      .send({ title: 'Team lunch', amount: 300, category: 'Food' });
    expect(res.status).toBe(200);
    expect(res.body.data.title).toBe('Team lunch');
  });

  it("does not let another user touch someone else's expense", async () => {
    const other = await request(app)
      .post('/api/auth/register')
      .send({ name: 'Ravi', email: 'ravi@example.com', password: 'password123' });
    const res = await request(app)
      .delete(`/api/expenses/${id}`)
      .set({ Authorization: `Bearer ${other.body.token}` });
    expect(res.status).toBe(404);
  });

  it('returns 400 for a malformed id', async () => {
    const res = await request(app).delete('/api/expenses/not-an-id').set(auth());
    expect(res.status).toBe(400);
  });

  it('does not let another user update someone else\'s expense', async () => {
    const expenseRes = await request(app)
      .post('/api/expenses')
      .set(auth())
      .send({ title: 'Dinner', amount: 300, category: 'Food', date: new Date().toISOString() });
    expect(expenseRes.status).toBe(201);
    const expenseId = expenseRes.body.data._id;

    const otherUser = { name: 'Kiran', email: 'kiran@example.com', password: 'password123' };
    const registerRes = await request(app).post('/api/auth/register').send(otherUser);
    expect(registerRes.status).toBe(201);
    const otherToken = registerRes.body.token;

    const updateRes = await request(app)
      .put(`/api/expenses/${expenseId}`)
      .set({ Authorization: `Bearer ${otherToken}` })
      .send({ title: 'Updated dinner', amount: 350, category: 'Food' });
    expect(updateRes.status).toBe(404);

    // Cleanup: remove the test expense using the original owner's token,
    // so later tests (e.g. summary totals) see only the original data.
    const delRes = await request(app).delete(`/api/expenses/${expenseId}`).set(auth());
    expect(delRes.status).toBe(200);
  });
});

describe('Budgets and summary', () => {
  it('sets a budget and flags a category once it is exceeded', async () => {
    const put = await request(app)
      .put('/api/budgets')
      .set(auth())
      .send({ category: 'Food', month: thisMonth, limit: 200 });
    expect(put.status).toBe(200);

    const res = await request(app).get(`/api/summary?month=${thisMonth}`).set(auth());
    expect(res.status).toBe(200);
    const food = res.body.data.categories.find((c) => c.category === 'Food');
    expect(food.spent).toBe(300);
    expect(food.overBudget).toBe(true);
    expect(res.body.data.overBudgetCategories).toContain('Food');
    expect(res.body.data.totalSpent).toBe(340);
  });

  it('updates the same budget instead of creating a duplicate', async () => {
    await request(app).put('/api/budgets').set(auth()).send({ category: 'Food', month: thisMonth, limit: 500 });
    const res = await request(app).get(`/api/budgets?month=${thisMonth}`).set(auth());
    expect(res.body.data).toHaveLength(1);
    expect(res.body.data[0].limit).toBe(500);
  });

  it('rejects a bad month format', async () => {
    const res = await request(app).get('/api/summary?month=2026-13').set(auth());
    expect(res.status).toBe(400);
  });

  it('deletes a budget', async () => {
    const budgetRes = await request(app)
      .put('/api/budgets')
      .set(auth())
      .send({ category: 'Food', month: thisMonth, limit: 200 });
    expect(budgetRes.status).toBe(200);
    const budgetId = budgetRes.body.data._id;

    const delRes = await request(app).delete(`/api/budgets/${budgetId}`).set(auth());
    expect(delRes.status).toBe(200);

    const malformedRes = await request(app).delete('/api/budgets/not-an-id').set(auth());
    expect(malformedRes.status).toBe(400);
  });

  it('does not let another user delete someone else\'s budget', async () => {
    const budgetRes = await request(app)
      .put('/api/budgets')
      .set(auth())
      .send({ category: 'Food', month: thisMonth, limit: 200 });
    expect(budgetRes.status).toBe(200);
    const budgetId = budgetRes.body.data._id;

    const otherUser = { name: 'Sita', email: 'sita@example.com', password: 'password123' };
    const registerRes = await request(app).post('/api/auth/register').send(otherUser);
    expect(registerRes.status).toBe(201);
    const otherToken = registerRes.body.token;

    const delRes = await request(app)
      .delete(`/api/budgets/${budgetId}`)
      .set({ Authorization: `Bearer ${otherToken}` });
    expect(delRes.status).toBe(404);
  });

  it('blocks GET /api/budgets without a token', async () => {
    const res = await request(app).get('/api/budgets');
    expect(res.status).toBe(401);
  });

  it('blocks GET /api/summary without a token', async () => {
    const res = await request(app).get(`/api/summary?month=${thisMonth}`);
    expect(res.status).toBe(401);
  });
});
