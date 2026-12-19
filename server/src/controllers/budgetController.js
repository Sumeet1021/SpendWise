const Budget = require('../models/Budget');
const AppError = require('../utils/AppError');
const asyncHandler = require('../utils/asyncHandler');

exports.list = asyncHandler(async (req, res) => {
  const filter = { user: req.user._id };
  if (req.query.month) filter.month = req.query.month;
  res.json({ success: true, data: await Budget.find(filter).sort({ category: 1 }) });
});

// PUT = create or update the budget for (category, month).
exports.upsert = asyncHandler(async (req, res) => {
  const { category, month, limit } = req.body;
  const budget = await Budget.findOneAndUpdate(
    { user: req.user._id, category, month },
    { limit },
    { new: true, upsert: true, runValidators: true, setDefaultsOnInsert: true }
  );
  res.json({ success: true, data: budget });
});

exports.remove = asyncHandler(async (req, res) => {
  const budget = await Budget.findOneAndDelete({ _id: req.params.id, user: req.user._id });
  if (!budget) throw new AppError('Budget not found', 404);
  res.json({ success: true, message: 'Budget removed' });
});
