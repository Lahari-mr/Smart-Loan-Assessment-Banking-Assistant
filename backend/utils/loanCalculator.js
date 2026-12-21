// Reusable loan calculation utilities.
// All financial formulas live here so controllers stay clean and calculation logic is never duplicated.

// Illustrative limits used for input validation.
const MAX_LOAN_AMOUNT = 1000000000; // 100 Crore (1 Billion)
const MAX_INTEREST_RATE = 50;
const MAX_TENURE_YEARS = 40;

// Illustrative Debt-to-Income (DTI) ratio thresholds.
// NOTE: These are sample educational thresholds, NOT official bank policies.
const DTI_COMFORTABLE_LIMIT = 40;
const DTI_MODERATE_LIMIT = 50;

// Round a number to 2 decimal places for clean currency display.
function roundToTwo(value) {
  return Number(value.toFixed(2));
}

// Calculate Monthly EMI, Total Interest, Total Repayment, and Total Months.
// Standard EMI formula: EMI = P * r * (1 + r)^n / ((1 + r)^n - 1)
// Where:
//   P = Principal loan amount
//   r = Monthly interest rate (annual rate / 12 / 100)
//   n = Total number of monthly payments (tenure in years * 12)
function calculateEmiDetails(principal, annualInterestRate, tenureYears) {
  const totalMonths = Math.round(tenureYears * 12);
  let monthlyEmi = 0;

  if (annualInterestRate === 0) {
    // Handle 0% interest separately to avoid dividing by zero in the standard formula.
    monthlyEmi = principal / totalMonths;
  } else {
    const monthlyRate = annualInterestRate / 12 / 100;
    const compoundFactor = Math.pow(1 + monthlyRate, totalMonths);
    monthlyEmi = (principal * monthlyRate * compoundFactor) / (compoundFactor - 1);
  }

  const totalRepayment = monthlyEmi * totalMonths;
  const totalInterest = totalRepayment - principal;

  return {
    loanAmount: roundToTwo(principal),
    annualInterestRate: roundToTwo(annualInterestRate),
    tenureYears: roundToTwo(tenureYears),
    totalMonths,
    monthlyEmi: roundToTwo(monthlyEmi),
    totalInterest: roundToTwo(totalInterest),
    totalRepayment: roundToTwo(totalRepayment)
  };
}

// Assess preliminary loan repayment capacity using Debt-to-Income (DTI) ratio.
function calculateAffordability(monthlyIncome, existingObligations, proposedEmi) {
  const availableIncome = monthlyIncome - existingObligations;
  const totalMonthlyObligations = existingObligations + proposedEmi;
  const remainingIncome = monthlyIncome - totalMonthlyObligations;
  const debtToIncomeRatio = (totalMonthlyObligations / monthlyIncome) * 100;

  let status = 'Comfortable';
  let level = 'low';
  let summary = `DTI is within the illustrative ${DTI_COMFORTABLE_LIMIT}% guideline.`;

  if (remainingIncome < 0) {
    status = 'Overstretched';
    level = 'high';
    summary = 'Proposed EMI is higher than your available monthly income.';
  } else if (debtToIncomeRatio > DTI_MODERATE_LIMIT) {
    status = 'High Burden';
    level = 'high';
    summary = `DTI exceeds the illustrative ${DTI_MODERATE_LIMIT}% guideline and may strain monthly finances.`;
  } else if (debtToIncomeRatio > DTI_COMFORTABLE_LIMIT) {
    status = 'Moderate';
    level = 'medium';
    summary = `DTI is between the illustrative ${DTI_COMFORTABLE_LIMIT}% and ${DTI_MODERATE_LIMIT}% range. Review carefully.`;
  }

  return {
    monthlyIncome: roundToTwo(monthlyIncome),
    existingObligations: roundToTwo(existingObligations),
    availableIncome: roundToTwo(availableIncome),
    proposedEmi: roundToTwo(proposedEmi),
    totalMonthlyObligations: roundToTwo(totalMonthlyObligations),
    remainingIncome: roundToTwo(remainingIncome),
    debtToIncomeRatio: roundToTwo(debtToIncomeRatio),
    affordabilityStatus: status,
    affordabilityLevel: level,
    affordabilitySummary: summary,
    thresholds: {
      comfortableMax: DTI_COMFORTABLE_LIMIT,
      moderateMax: DTI_MODERATE_LIMIT,
      note: 'Illustrative thresholds only. Actual lending policies vary by bank and loan product.'
    }
  };
}

// Generate simple rule-based financial observations using basic if/else conditions.
function generateFinancialInsights({ monthlyIncome, existingObligations, emiDetails, affordability }) {
  const insights = [];

  if (emiDetails.monthlyEmi > affordability.availableIncome) {
    insights.push({
      type: 'warning',
      title: 'EMI Exceeds Available Income',
      message: 'Your proposed EMI is higher than your available income after existing obligations. Consider lowering the loan amount or increasing the tenure.'
    });
  } else if (affordability.remainingIncome < monthlyIncome * 0.2) {
    insights.push({
      type: 'caution',
      title: 'Low Remaining Monthly Income',
      message: 'Less than 20% of your monthly income remains after obligations and the proposed EMI. Leave room for everyday expenses and emergencies.'
    });
  } else if (affordability.remainingIncome >= monthlyIncome * 0.4) {
    insights.push({
      type: 'positive',
      title: 'Healthy Monthly Cushion',
      message: 'At least 40% of your monthly income remains after existing obligations and the proposed EMI.'
    });
  }

  if (existingObligations > monthlyIncome * 0.3) {
    insights.push({
      type: 'caution',
      title: 'High Existing Obligations',
      message: 'Your existing monthly obligations take up more than 30% of your income, which reduces capacity for a new loan.'
    });
  }

  if (emiDetails.annualInterestRate === 0) {
    insights.push({
      type: 'info',
      title: 'Zero-Interest Loan',
      message: 'At 0% interest, your total repayment equals the principal loan amount and there is no interest cost.'
    });
  } else if (emiDetails.annualInterestRate >= 10) {
    insights.push({
      type: 'info',
      title: 'Lower Rate Can Save Significantly',
      message: 'Your interest rate is 10% or higher. Comparing offers for a lower interest rate can noticeably reduce total repayment.'
    });
  }

  if (emiDetails.tenureYears < 20 && affordability.affordabilityLevel !== 'low') {
    insights.push({
      type: 'info',
      title: 'Longer Tenure Lowers Monthly EMI',
      message: 'Increasing the tenure can reduce your monthly EMI, though it usually increases total interest paid over the full loan term.'
    });
  }

  if (emiDetails.totalInterest > emiDetails.loanAmount) {
    insights.push({
      type: 'caution',
      title: 'Total Interest Exceeds Principal',
      message: 'Over the selected tenure, you would pay more in interest than the original loan amount. A shorter tenure or lower rate reduces total cost.'
    });
  } else if (emiDetails.annualInterestRate > 0 && emiDetails.totalInterest > emiDetails.loanAmount * 0.5) {
    insights.push({
      type: 'info',
      title: 'Interest Is a Large Share of Cost',
      message: 'Total interest is more than half of the loan principal. Check the What-If Simulator to see how rate or tenure changes affect cost.'
    });
  }

  return insights;
}

// Compare two loan offers by reusing calculateEmiDetails.
function compareLoanOffers(offerA, offerB) {
  const resultA = calculateEmiDetails(offerA.loanAmount, offerA.annualInterestRate, offerA.tenureYears);
  const resultB = calculateEmiDetails(offerB.loanAmount, offerB.annualInterestRate, offerB.tenureYears);

  const emiDifference = roundToTwo(Math.abs(resultA.monthlyEmi - resultB.monthlyEmi));
  const interestDifference = roundToTwo(Math.abs(resultA.totalInterest - resultB.totalInterest));
  const totalRepaymentDifference = roundToTwo(Math.abs(resultA.totalRepayment - resultB.totalRepayment));

  let lowerCostOffer = 'Equal';
  if (resultA.totalRepayment < resultB.totalRepayment) {
    lowerCostOffer = 'A';
  } else if (resultB.totalRepayment < resultA.totalRepayment) {
    lowerCostOffer = 'B';
  }

  let lowerEmiOffer = 'Equal';
  if (resultA.monthlyEmi < resultB.monthlyEmi) {
    lowerEmiOffer = 'A';
  } else if (resultB.monthlyEmi < resultA.monthlyEmi) {
    lowerEmiOffer = 'B';
  }

  const sameLoanAmount = resultA.loanAmount === resultB.loanAmount;

  let summary = 'Both offers have the exact same total repayment amount.';
  if (lowerCostOffer === 'A') {
    summary = `Offer A costs less overall by ${totalRepaymentDifference.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}.`;
  } else if (lowerCostOffer === 'B') {
    summary = `Offer B costs less overall by ${totalRepaymentDifference.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}.`;
  }

  return {
    offerA: resultA,
    offerB: resultB,
    sameLoanAmount,
    emiDifference,
    interestDifference,
    totalRepaymentDifference,
    lowerCostOffer,
    lowerEmiOffer,
    summary
  };
}

// Generate a month-by-month repayment schedule using a simple loop.
function generateRepaymentSchedule(principal, annualInterestRate, tenureYears) {
  const emiDetails = calculateEmiDetails(principal, annualInterestRate, tenureYears);
  const monthlyRate = annualInterestRate / 12 / 100;
  const schedule = [];

  let remainingBalance = principal;

  for (let month = 1; month <= emiDetails.totalMonths; month++) {
    const openingBalance = remainingBalance;
    const interestPaid = annualInterestRate === 0 ? 0 : roundToTwo(openingBalance * monthlyRate);

    let principalPaid = 0;
    let emiForMonth = 0;

    if (month === emiDetails.totalMonths) {
      // Adjust the final payment so the closing balance ends exactly at 0 after rounding.
      principalPaid = roundToTwo(openingBalance);
      emiForMonth = roundToTwo(principalPaid + interestPaid);
      remainingBalance = 0;
    } else {
      emiForMonth = emiDetails.monthlyEmi;
      principalPaid = roundToTwo(emiForMonth - interestPaid);

      if (principalPaid > openingBalance) {
        principalPaid = roundToTwo(openingBalance);
        emiForMonth = roundToTwo(principalPaid + interestPaid);
      }

      remainingBalance = roundToTwo(openingBalance - principalPaid);
    }

    schedule.push({
      month,
      openingBalance: roundToTwo(openingBalance),
      emi: emiForMonth,
      principalPaid,
      interestPaid,
      remainingBalance
    });
  }

  return {
    summary: emiDetails,
    schedule
  };
}

module.exports = {
  MAX_LOAN_AMOUNT,
  MAX_INTEREST_RATE,
  MAX_TENURE_YEARS,
  calculateEmiDetails,
  calculateAffordability,
  generateFinancialInsights,
  compareLoanOffers,
  generateRepaymentSchedule
};
