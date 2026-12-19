const router = require('express').Router();
const { body, param, query } = require('express-validator');
const validate = require('../middleware/validate');
const auth = require('../middleware/auth');
const CATEGORIES = require('../utils/categories');
const ctrl = require('../controllers/budgetController');

const monthRule = (chain) =>
  chain.matches(/^\d{4}-(0[1-9]|1[0-2])$/).withMessage('Month must be in YYYY-MM format');

router.use(auth);

router.get('/', [monthRule(query('month').optional())], validate, ctrl.list);
router.put(
  '/',
  [
    body('category').isIn(CATEGORIES).withMessage('Unknown category'),
    monthRule(body('month')),
    body('limit').isFloat({ min: 1 }).withMessage('Budget must be at least 1').toFloat(),
  ],
  validate,
  ctrl.upsert
);
router.delete('/:id', [param('id').isMongoId().withMessage('Invalid budget id')], validate, ctrl.remove);

module.exports = router;
