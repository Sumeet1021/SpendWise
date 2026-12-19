const mongoose = require('mongoose');
const CATEGORIES = require('../utils/categories');

const expenseSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    title: { type: String, required: true, trim: true, maxlength: 80 },
    amount: { type: Number, required: true, min: [0.01, 'Amount must be greater than 0'] },
    category: { type: String, required: true, enum: CATEGORIES },
    date: { type: Date, required: true, default: Date.now },
    note: { type: String, trim: true, maxlength: 300, default: '' },
  },
  { timestamps: true }
);

// Speeds up the date-range and per-category queries used by the list and summary endpoints.
expenseSchema.index({ user: 1, date: -1 });
expenseSchema.index({ user: 1, category: 1, date: -1 });

module.exports = mongoose.model('Expense', expenseSchema);
