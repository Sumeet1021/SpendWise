const mongoose = require('mongoose');
const CATEGORIES = require('../utils/categories');

const budgetSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    category: { type: String, required: true, enum: CATEGORIES },
    month: { type: String, required: true, match: /^\d{4}-(0[1-9]|1[0-2])$/ }, // YYYY-MM
    limit: { type: Number, required: true, min: [1, 'Budget must be at least 1'] },
  },
  { timestamps: true }
);

// One budget per user, category and month.
budgetSchema.index({ user: 1, category: 1, month: 1 }, { unique: true });

module.exports = mongoose.model('Budget', budgetSchema);
