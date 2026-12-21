// Loan controller: validates incoming HTTP request data, calls calculator utilities,
// and returns clean JSON responses with appropriate HTTP status codes.

const {
  MAX_LOAN_AMOUNT,
  MAX_INTEREST_RATE,
  MAX_TENURE_YEARS,
  calculateEmiDetails,
  calculateAffordability,
  generateFinancialInsights,
  compareLoanOffers,
  generateRepaymentSchedule
} = require('../utils/loanCalculator');

// Helper to parse a numeric input safely. Returns null when empty or invalid.
function parseNumber(value) {
  if (value === undefined || value === null || String(value).trim() === '') {
    return null;
  }
  const num = Number(value);
  if (!Number.isFinite(num)) {
    return null;
  }
  return num;
}

// Validate core loan inputs (used by assess, simulate, schedule, and compare).
function validateLoanFields(data, prefix = '') {
  const errors = {};
  const label = prefix ? `${prefix} ` : '';

  const loanAmount = parseNumber(data?.loanAmount);
  const annualInterestRate = parseNumber(data?.annualInterestRate);
  const tenureYears = parseNumber(data?.tenureYears);

  if (loanAmount === null) {
    errors.loanAmount = `${label}Loan amount is required and must be a valid number.`;
  } else if (loanAmount <= 0) {
    errors.loanAmount = `${label}Loan amount must be greater than zero.`;
  } else if (loanAmount > MAX_LOAN_AMOUNT) {
    errors.loanAmount = `${label}Loan amount cannot exceed ${MAX_LOAN_AMOUNT.toLocaleString('en-IN')}.`;
  }

  if (annualInterestRate === null) {
    errors.annualInterestRate = `${label}Annual interest rate is required and must be a valid number.`;
  } else if (annualInterestRate < 0) {
    errors.annualInterestRate = `${label}Annual interest rate cannot be negative.`;
  } else if (annualInterestRate > MAX_INTEREST_RATE) {
    errors.annualInterestRate = `${label}Annual interest rate cannot exceed ${MAX_INTEREST_RATE}%.`;
  }

  if (tenureYears === null) {
    errors.tenureYears = `${label}Loan tenure is required and must be a valid number.`;
  } else if (tenureYears <= 0) {
    errors.tenureYears = `${label}Loan tenure must be greater than zero.`;
  } else if (tenureYears > MAX_TENURE_YEARS) {
    errors.tenureYears = `${label}Loan tenure cannot exceed ${MAX_TENURE_YEARS} years.`;
  } else if (Math.round(tenureYears * 12) < 1) {
    errors.tenureYears = `${label}Loan tenure must equal at least 1 month.`;
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
    values: { loanAmount, annualInterestRate, tenureYears }
  };
}

// POST /api/loan/assess
function assessLoan(req, res) {
  try {
    const body = req.body || {};
    const errors = {};

    const customerName = typeof body.customerName === 'string' ? body.customerName.trim() : '';
    const monthlyIncome = parseNumber(body.monthlyIncome);
    const existingObligations = parseNumber(body.existingObligations);

    if (!customerName) {
      errors.customerName = 'Customer name is required.';
    } else if (customerName.length > 100) {
      errors.customerName = 'Customer name must be 100 characters or fewer.';
    }

    if (monthlyIncome === null) {
      errors.monthlyIncome = 'Monthly income is required and must be a valid number.';
    } else if (monthlyIncome <= 0) {
      errors.monthlyIncome = 'Monthly income must be greater than zero.';
    } else if (monthlyIncome > MAX_LOAN_AMOUNT) {
      errors.monthlyIncome = `Monthly income cannot exceed ${MAX_LOAN_AMOUNT.toLocaleString('en-IN')}.`;
    }

    if (existingObligations === null) {
      errors.existingObligations = 'Existing monthly obligations are required (enter 0 if none).';
    } else if (existingObligations < 0) {
      errors.existingObligations = 'Existing monthly obligations cannot be negative.';
    } else if (monthlyIncome !== null && monthlyIncome > 0 && existingObligations > monthlyIncome) {
      errors.existingObligations = 'Existing monthly obligations cannot be greater than monthly income.';
    }

    const loanValidation = validateLoanFields(body);
    Object.assign(errors, loanValidation.errors);

    if (Object.keys(errors).length > 0) {
      return res.status(400).json({
        success: false,
        message: 'Please correct the invalid input fields and try again.',
        errors
      });
    }

    const { loanAmount, annualInterestRate, tenureYears } = loanValidation.values;
    const emiDetails = calculateEmiDetails(loanAmount, annualInterestRate, tenureYears);
    const affordability = calculateAffordability(
      monthlyIncome,
      existingObligations,
      emiDetails.monthlyEmi
    );
    const insights = generateFinancialInsights({
      monthlyIncome,
      existingObligations,
      emiDetails,
      affordability
    });

    return res.status(200).json({
      success: true,
      data: {
        customerName,
        emiDetails,
        affordability,
        insights,
        generatedAt: new Date().toISOString()
      }
    });
  } catch (error) {
    console.error('Error in assessLoan:', error);
    return res.status(500).json({
      success: false,
      message: 'Something went wrong while assessing the loan. Please try again.'
    });
  }
}

// POST /api/loan/compare
function compareLoans(req, res) {
  try {
    const body = req.body || {};
    const validationA = validateLoanFields(body.offerA, 'Offer A:');
    const validationB = validateLoanFields(body.offerB, 'Offer B:');

    const errors = {};
    if (!validationA.isValid) {
      errors.offerA = validationA.errors;
    }
    if (!validationB.isValid) {
      errors.offerB = validationB.errors;
    }

    if (Object.keys(errors).length > 0) {
      return res.status(400).json({
        success: false,
        message: 'Please provide valid loan details for both Offer A and Offer B.',
        errors
      });
    }

    const comparison = compareLoanOffers(validationA.values, validationB.values);

    return res.status(200).json({
      success: true,
      data: comparison
    });
  } catch (error) {
    console.error('Error in compareLoans:', error);
    return res.status(500).json({
      success: false,
      message: 'Something went wrong while comparing loan offers. Please try again.'
    });
  }
}

// POST /api/loan/simulate
function simulateLoan(req, res) {
  try {
    const body = req.body || {};
    const loanValidation = validateLoanFields(body);

    if (!loanValidation.isValid) {
      return res.status(400).json({
        success: false,
        message: 'Please enter valid simulation values.',
        errors: loanValidation.errors
      });
    }

    const { loanAmount, annualInterestRate, tenureYears } = loanValidation.values;
    const emiDetails = calculateEmiDetails(loanAmount, annualInterestRate, tenureYears);

    return res.status(200).json({
      success: true,
      data: emiDetails
    });
  } catch (error) {
    console.error('Error in simulateLoan:', error);
    return res.status(500).json({
      success: false,
      message: 'Something went wrong while running the loan simulation. Please try again.'
    });
  }
}

// POST /api/loan/schedule
function getRepaymentSchedule(req, res) {
  try {
    const body = req.body || {};
    const loanValidation = validateLoanFields(body);

    if (!loanValidation.isValid) {
      return res.status(400).json({
        success: false,
        message: 'Please enter valid loan details to generate the repayment schedule.',
        errors: loanValidation.errors
      });
    }

    const { loanAmount, annualInterestRate, tenureYears } = loanValidation.values;
    const scheduleData = generateRepaymentSchedule(loanAmount, annualInterestRate, tenureYears);

    return res.status(200).json({
      success: true,
      data: scheduleData
    });
  } catch (error) {
    console.error('Error in getRepaymentSchedule:', error);
    return res.status(500).json({
      success: false,
      message: 'Something went wrong while generating the repayment schedule. Please try again.'
    });
  }
}

module.exports = {
  assessLoan,
  compareLoans,
  simulateLoan,
  getRepaymentSchedule
};
