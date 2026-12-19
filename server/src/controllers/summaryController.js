const Expense = require('../models/Expense');
const Budget = require('../models/Budget');
const CATEGORIES = require('../utils/categories');
const asyncHandler = require('../utils/asyncHandler');

const currentMonth = () => new Date().toISOString().slice(0, 7);

exports.monthly = asyncHandler(async (req, res) => {
  const month = req.query.month || currentMonth();
  const [year, mon] = month.split('-').map(Number);
  const start = new Date(Date.UTC(year, mon - 1, 1));
  const end = new Date(Date.UTC(year, mon, 1));

  // Total and count per category for the month, computed inside MongoDB.
  const [spentRows, budgets] = await Promise.all([
    Expense.aggregate([
      { $match: { user: req.user._id, date: { $gte: start, $lt: end } } },
      { $group: { _id: '$category', spent: { $sum: '$amount' }, count: { $sum: 1 } } },
    ]),
    Budget.find({ user: req.user._id, month }),
  ]);

  const spentMap = new Map(spentRows.map((r) => [r._id, r]));
  const budgetMap = new Map(budgets.map((b) => [b.category, b]));

  const categories = CATEGORIES.map((category) => {
    const spent = Math.round((spentMap.get(category)?.spent || 0) * 100) / 100;
    const budget = budgetMap.get(category);
    const limit = budget ? budget.limit : null;
    return {
      category,
      spent,
      count: spentMap.get(category)?.count || 0,
      budgetId: budget ? budget._id : null,
      limit,
      remaining: limit === null ? null : Math.round((limit - spent) * 100) / 100,
      overBudget: limit !== null && spent > limit,
    };
  });

  const totalSpent = categories.reduce((s, c) => s + c.spent, 0);
  const totalBudget = categories.reduce((s, c) => s + (c.limit || 0), 0);

  res.json({
    success: true,
    data: {
      month,
      totalSpent: Math.round(totalSpent * 100) / 100,
      totalBudget,
      overBudgetCategories: categories.filter((c) => c.overBudget).map((c) => c.category),
      categories,
    },
  });
});
