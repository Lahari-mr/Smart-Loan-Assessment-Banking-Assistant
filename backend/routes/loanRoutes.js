// API route definitions for loan assessment features.
// Each endpoint maps directly to a controller function.

const express = require('express');
const router = express.Router();

const {
  assessLoan,
  compareLoans,
  simulateLoan,
  getRepaymentSchedule
} = require('../controllers/loanController');

router.post('/assess', assessLoan);
router.post('/compare', compareLoans);
router.post('/simulate', simulateLoan);
router.post('/schedule', getRepaymentSchedule);

module.exports = router;
