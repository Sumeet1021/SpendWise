const Expense = require('../models/Expense');
const AppError = require('../utils/AppError');
const asyncHandler = require('../utils/asyncHandler');

exports.list = asyncHandler(async (req, res) => {
  const { from, to, category } = req.query;
  const page = parseInt(req.query.page, 10) || 1;
  const limit = Math.min(parseInt(req.query.limit, 10) || 20, 100);

  const filter = { user: req.user._id };
  if (category) filter.category = category;
  if (from || to) {
    filter.date = {};
    if (from) filter.date.$gte = new Date(from);
    if (to) filter.date.$lte = new Date(`${to}T23:59:59.999Z`);
  }

  const [items, total] = await Promise.all([
    Expense.find(filter)
      .sort({ date: -1, createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit),
    Expense.countDocuments(filter),
  ]);

  res.json({ success: true, total, page, pages: Math.ceil(total / limit) || 1, data: items });
});

exports.create = asyncHandler(async (req, res) => {
  const { title, amount, category, date, note } = req.body;
  const expense = await Expense.create({ user: req.user._id, title, amount, category, date, note });
  res.status(201).json({ success: true, data: expense });
});

exports.update = asyncHandler(async (req, res) => {
  const { title, amount, category, date, note } = req.body;
  // Filtering by user as well as id stops people editing each other's records.
  const expense = await Expense.findOneAndUpdate(
    { _id: req.params.id, user: req.user._id },
    { title, amount, category, date, note },
    { new: true, runValidators: true, omitUndefined: true }
  );
  if (!expense) throw new AppError('Expense not found', 404);
  res.json({ success: true, data: expense });
});

exports.remove = asyncHandler(async (req, res) => {
  const expense = await Expense.findOneAndDelete({ _id: req.params.id, user: req.user._id });
  if (!expense) throw new AppError('Expense not found', 404);
  res.json({ success: true, message: 'Expense deleted' });
});
