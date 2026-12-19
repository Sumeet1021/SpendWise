const router = require('express').Router();
const { body, param, query } = require('express-validator');
const validate = require('../middleware/validate');
const auth = require('../middleware/auth');
const CATEGORIES = require('../utils/categories');
const ctrl = require('../controllers/expenseController');

const expenseRules = [
  body('title').trim().notEmpty().withMessage('Title is required').isLength({ max: 80 }),
  body('amount').isFloat({ gt: 0 }).withMessage('Amount must be a number greater than 0').toFloat(),
  body('category').isIn(CATEGORIES).withMessage(`Category must be one of: ${CATEGORIES.join(', ')}`),
  body('date').optional().isISO8601().withMessage('Date must be a valid date'),
  body('note').optional().isLength({ max: 300 }).withMessage('Note is limited to 300 characters'),
];

const idRule = param('id').isMongoId().withMessage('Invalid expense id');

router.use(auth);

router.get(
  '/',
  [
    query('from').optional().isISO8601(),
    query('to').optional().isISO8601(),
    query('category').optional().isIn(CATEGORIES),
    query('page').optional().isInt({ min: 1 }),
    query('limit').optional().isInt({ min: 1, max: 100 }),
  ],
  validate,
  ctrl.list
);
router.post('/', expenseRules, validate, ctrl.create);
router.put('/:id', [idRule, ...expenseRules], validate, ctrl.update);
router.delete('/:id', [idRule], validate, ctrl.remove);

module.exports = router;
