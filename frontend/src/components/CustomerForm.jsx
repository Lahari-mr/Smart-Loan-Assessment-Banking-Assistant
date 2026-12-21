import React, { useState } from 'react';

const MAX_LOAN_AMOUNT = 1000000000;
const MAX_INTEREST_RATE = 50;
const MAX_TENURE_YEARS = 40;

function CustomerForm({
  formData,
  onChange,
  onSubmit,
  onReset,
  loading,
  serverErrors
}) {
  const [validationErrors, setValidationErrors] = useState({});

  // Merge frontend errors with any backend field validation errors returned by the API.
  const combinedErrors = { ...validationErrors, ...(serverErrors || {}) };

  function handleFieldChange(event) {
    const { name, value } = event.target;
    onChange(name, value);

    // Clear the error for this specific field as soon as the user updates it.
    if (validationErrors[name]) {
      setValidationErrors((prev) => {
        const updated = { ...prev };
        delete updated[name];
        return updated;
      });
    }
  }

  function validateForm() {
    const errors = {};
    const name = formData.customerName.trim();
    const monthlyIncome = Number(formData.monthlyIncome);
    const existingObligations = Number(formData.existingObligations);
    const loanAmount = Number(formData.loanAmount);
    const annualInterestRate = Number(formData.annualInterestRate);
    const tenureYears = Number(formData.tenureYears);

    if (!name) {
      errors.customerName = 'Please enter the customer name.';
    }

    if (formData.monthlyIncome === '' || !Number.isFinite(monthlyIncome)) {
      errors.monthlyIncome = 'Please enter a valid monthly income.';
    } else if (monthlyIncome <= 0) {
      errors.monthlyIncome = 'Monthly income must be greater than zero.';
    } else if (monthlyIncome > MAX_LOAN_AMOUNT) {
      errors.monthlyIncome = 'Monthly income value is too large.';
    }

    if (formData.existingObligations === '' || !Number.isFinite(existingObligations)) {
      errors.existingObligations = 'Please enter existing monthly obligations (0 if none).';
    } else if (existingObligations < 0) {
      errors.existingObligations = 'Existing obligations cannot be negative.';
    } else if (
      formData.monthlyIncome !== '' &&
      Number.isFinite(monthlyIncome) &&
      monthlyIncome > 0 &&
      existingObligations > monthlyIncome
    ) {
      errors.existingObligations =
        'Existing obligations cannot exceed monthly income.';
    }

    if (formData.loanAmount === '' || !Number.isFinite(loanAmount)) {
      errors.loanAmount = 'Please enter a valid loan amount.';
    } else if (loanAmount <= 0) {
      errors.loanAmount = 'Loan amount must be greater than zero.';
    } else if (loanAmount > MAX_LOAN_AMOUNT) {
      errors.loanAmount = 'Loan amount cannot exceed 1,000,000,000.';
    }

    if (formData.annualInterestRate === '' || !Number.isFinite(annualInterestRate)) {
      errors.annualInterestRate = 'Please enter a valid annual interest rate.';
    } else if (annualInterestRate < 0) {
      errors.annualInterestRate = 'Interest rate cannot be negative.';
    } else if (annualInterestRate > MAX_INTEREST_RATE) {
      errors.annualInterestRate = `Interest rate cannot exceed ${MAX_INTEREST_RATE}%.`;
    }

    if (formData.tenureYears === '' || !Number.isFinite(tenureYears)) {
      errors.tenureYears = 'Please enter a valid loan tenure in years.';
    } else if (tenureYears <= 0) {
      errors.tenureYears = 'Loan tenure must be greater than zero.';
    } else if (tenureYears > MAX_TENURE_YEARS) {
      errors.tenureYears = `Loan tenure cannot exceed ${MAX_TENURE_YEARS} years.`;
    } else if (Math.round(tenureYears * 12) < 1) {
      errors.tenureYears = 'Loan tenure must equal at least 1 month.';
    }

    setValidationErrors(errors);
    return Object.keys(errors).length === 0;
  }

  function handleFormSubmit(event) {
    event.preventDefault();
    if (validateForm()) {
      onSubmit();
    }
  }

  function handleFormReset() {
    setValidationErrors({});
    onReset();
  }

  return (
    <form className="card form-card" onSubmit={handleFormSubmit} noValidate>
      <div className="card-header">
        <div>
          <h2>Customer &amp; Loan Details</h2>
          <p className="card-subtitle">
            Enter applicant income details and proposed loan terms to calculate EMI and repayment capacity.
          </p>
        </div>
        <span className="step-badge">Step 1</span>
      </div>

      <div className="form-section">
        <h3 className="section-label">Customer Details</h3>
        <div className="form-grid">
          <div className="form-group form-group-full">
            <label htmlFor="customerName">Customer Name</label>
            <input
              id="customerName"
              name="customerName"
              type="text"
              placeholder="e.g., Priya Sharma"
              value={formData.customerName}
              onChange={handleFieldChange}
              className={combinedErrors.customerName ? 'input-error' : ''}
            />
            {combinedErrors.customerName && (
              <span className="error-text">{combinedErrors.customerName}</span>
            )}
          </div>

          <div className="form-group">
            <label htmlFor="monthlyIncome">Monthly Income (₹)</label>
            <input
              id="monthlyIncome"
              name="monthlyIncome"
              type="number"
              min="0"
              step="100"
              placeholder="e.g., 85000"
              value={formData.monthlyIncome}
              onChange={handleFieldChange}
              className={combinedErrors.monthlyIncome ? 'input-error' : ''}
            />
            {combinedErrors.monthlyIncome && (
              <span className="error-text">{combinedErrors.monthlyIncome}</span>
            )}
          </div>

          <div className="form-group">
            <label htmlFor="existingObligations">Existing Monthly Loan Obligations (₹)</label>
            <input
              id="existingObligations"
              name="existingObligations"
              type="number"
              min="0"
              step="100"
              placeholder="e.g., 12000 (enter 0 if none)"
              value={formData.existingObligations}
              onChange={handleFieldChange}
              className={combinedErrors.existingObligations ? 'input-error' : ''}
            />
            {combinedErrors.existingObligations && (
              <span className="error-text">{combinedErrors.existingObligations}</span>
            )}
          </div>
        </div>
      </div>

      <div className="form-section">
        <h3 className="section-label">Loan Details</h3>
        <div className="form-grid form-grid-three">
          <div className="form-group">
            <label htmlFor="loanAmount">Loan Amount (₹)</label>
            <input
              id="loanAmount"
              name="loanAmount"
              type="number"
              min="0"
              step="1000"
              placeholder="e.g., 1000000"
              value={formData.loanAmount}
              onChange={handleFieldChange}
              className={combinedErrors.loanAmount ? 'input-error' : ''}
            />
            {combinedErrors.loanAmount && (
              <span className="error-text">{combinedErrors.loanAmount}</span>
            )}
          </div>

          <div className="form-group">
            <label htmlFor="annualInterestRate">Annual Interest Rate (%)</label>
            <input
              id="annualInterestRate"
              name="annualInterestRate"
              type="number"
              min="0"
              max="50"
              step="0.1"
              placeholder="e.g., 8.5 (0 allowed)"
              value={formData.annualInterestRate}
              onChange={handleFieldChange}
              className={combinedErrors.annualInterestRate ? 'input-error' : ''}
            />
            {combinedErrors.annualInterestRate && (
              <span className="error-text">{combinedErrors.annualInterestRate}</span>
            )}
          </div>

          <div className="form-group">
            <label htmlFor="tenureYears">Loan Tenure (Years)</label>
            <input
              id="tenureYears"
              name="tenureYears"
              type="number"
              min="0"
              max="40"
              step="0.5"
              placeholder="e.g., 10"
              value={formData.tenureYears}
              onChange={handleFieldChange}
              className={combinedErrors.tenureYears ? 'input-error' : ''}
            />
            {combinedErrors.tenureYears && (
              <span className="error-text">{combinedErrors.tenureYears}</span>
            )}
          </div>
        </div>
      </div>

      <div className="form-actions">
        <button type="submit" className="btn btn-primary" disabled={loading}>
          {loading ? 'Calculating...' : 'Calculate Loan Assessment'}
        </button>
        <button
          type="button"
          className="btn btn-secondary"
          onClick={handleFormReset}
          disabled={loading}
        >
          Reset
        </button>
      </div>
    </form>
  );
}

export default CustomerForm;
