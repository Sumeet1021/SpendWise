const router = require('express').Router();
const { query } = require('express-validator');
const validate = require('../middleware/validate');
const auth = require('../middleware/auth');
const { monthly } = require('../controllers/summaryController');

router.get(
  '/',
  auth,
  [query('month').optional().matches(/^\d{4}-(0[1-9]|1[0-2])$/).withMessage('Month must be in YYYY-MM format')],
  validate,
  monthly
);

module.exports = router;
