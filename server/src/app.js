const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const rateLimit = require('express-rate-limit');
const { notFound, errorHandler } = require('./middleware/errorHandler');
const CATEGORIES = require('./utils/categories');

const app = express();

app.use(helmet());
app.use(cors({ origin: process.env.CLIENT_ORIGIN || 'http://localhost:5173' }));
app.use(express.json({ limit: '10kb' }));
if (process.env.NODE_ENV !== 'test') app.use(morgan('dev'));

// Slows down password-guessing on the auth endpoints.
app.use(
  '/api/auth',
  rateLimit({ windowMs: 15 * 60 * 1000, max: process.env.NODE_ENV === 'test' ? 1000 : 50 })
);

app.get('/api/health', (_req, res) => res.json({ success: true, status: 'ok' }));
app.get('/api/categories', (_req, res) => res.json({ success: true, data: CATEGORIES }));
app.use('/api/auth', require('./routes/authRoutes'));
app.use('/api/expenses', require('./routes/expenseRoutes'));
app.use('/api/budgets', require('./routes/budgetRoutes'));
app.use('/api/summary', require('./routes/summaryRoutes'));

app.use(notFound);
app.use(errorHandler);

module.exports = app;
