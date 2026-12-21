import React, { useState } from 'react';
import { compareLoans, formatCurrency } from '../services/loanService.js';

function LoanComparison({ initialLoan }) {
  const defaultAmount = initialLoan?.loanAmount ? String(initialLoan.loanAmount) : '1000000';
  const defaultRate =
    initialLoan?.annualInterestRate !== undefined ? String(initialLoan.annualInterestRate) : '8.5';
  const defaultTenure = initialLoan?.tenureYears ? String(initialLoan.tenureYears) : '10';

  const [useSameAmount, setUseSameAmount] = useState(true);
  const [offerA, setOfferA] = useState({
    loanAmount: defaultAmount,
    annualInterestRate: defaultRate,
    tenureYears: defaultTenure
  });
  const [offerB, setOfferB] = useState({
    loanAmount: defaultAmount,
    annualInterestRate: String(Number(defaultRate) > 0.5 ? Number(defaultRate) - 0.5 : 9),
    tenureYears: defaultTenure
  });
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  function handleOfferAChange(event) {
    const { name, value } = event.target;
    setOfferA((prev) => ({ ...prev, [name]: value }));
    if (useSameAmount && name === 'loanAmount') {
      setOfferB((prev) => ({ ...prev, loanAmount: value }));
    }
    setError('');
  }

  function handleOfferBChange(event) {
    const { name, value } = event.target;
    setOfferB((prev) => ({ ...prev, [name]: value }));
    setError('');
  }

  function handleToggleSameAmount(event) {
    const checked = event.target.checked;
    setUseSameAmount(checked);
    if (checked) {
      setOfferB((prev) => ({ ...prev, loanAmount: offerA.loanAmount }));
    }
  }

  function validateOffer(offer, label) {
    const amount = Number(offer.loanAmount);
    const rate = Number(offer.annualInterestRate);
    const tenure = Number(offer.tenureYears);

    if (offer.loanAmount === '' || !Number.isFinite(amount) || amount <= 0) {
      return `${label}: Loan amount must be greater than zero.`;
    }
    if (offer.annualInterestRate === '' || !Number.isFinite(rate) || rate < 0 || rate > 50) {
      return `${label}: Interest rate must be between 0% and 50%.`;
    }
    if (offer.tenureYears === '' || !Number.isFinite(tenure) || tenure <= 0 || tenure > 40) {
      return `${label}: Tenure must be between 0 and 40 years.`;
    }
    return '';
  }

  async function handleCompare(event) {
    event.preventDefault();
    setError('');

    const offerBToSend = useSameAmount
      ? { ...offerB, loanAmount: offerA.loanAmount }
      : offerB;

    const errA = validateOffer(offerA, 'Offer A');
    const errB = validateOffer(offerBToSend, 'Offer B');
    if (errA || errB) {
      setError(errA || errB);
      return;
    }

    setLoading(true);
    try {
      const comparisonData = await compareLoans(offerA, offerBToSend);
      setResult(comparisonData);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  function handleUseAssessedLoan() {
    if (!initialLoan) return;
    const amt = String(initialLoan.loanAmount);
    const rate = String(initialLoan.annualInterestRate);
    const tenure = String(initialLoan.tenureYears);
    setOfferA({ loanAmount: amt, annualInterestRate: rate, tenureYears: tenure });
    setOfferB((prev) => ({
      ...prev,
      loanAmount: useSameAmount ? amt : prev.loanAmount
    }));
    setError('');
  }

  return (
    <div className="stack-gap">
      <form className="card" onSubmit={handleCompare} noValidate>
        <div className="card-header">
          <div>
            <h2>Compare Two Loan Offers</h2>
            <p className="card-subtitle">
              Evaluate interest rate and tenure differences side by side to identify the lower-cost option.
            </p>
          </div>
          {initialLoan && (
            <button
              type="button"
              className="btn btn-outline btn-sm"
              onClick={handleUseAssessedLoan}
            >
              Load Assessed Loan into Offer A
            </button>
          )}
        </div>

        <label className="checkbox-inline">
          <input
            type="checkbox"
            checked={useSameAmount}
            onChange={handleToggleSameAmount}
          />
          <span>Use the same loan amount for both offers (recommended for fair comparison)</span>
        </label>

        <div className="compare-inputs-grid">
          <div className="offer-box">
            <h3>Loan Offer A</h3>
            <div className="form-group">
              <label htmlFor="offerA-amount">Loan Amount (₹)</label>
              <input
                id="offerA-amount"
                name="loanAmount"
                type="number"
                min="0"
                step="1000"
                value={offerA.loanAmount}
                onChange={handleOfferAChange}
              />
            </div>
            <div className="form-group">
              <label htmlFor="offerA-rate">Annual Interest Rate (%)</label>
              <input
                id="offerA-rate"
                name="annualInterestRate"
                type="number"
                min="0"
                max="50"
                step="0.1"
                value={offerA.annualInterestRate}
                onChange={handleOfferAChange}
              />
            </div>
            <div className="form-group">
              <label htmlFor="offerA-tenure">Tenure (Years)</label>
              <input
                id="offerA-tenure"
                name="tenureYears"
                type="number"
                min="0"
                max="40"
                step="0.5"
                value={offerA.tenureYears}
                onChange={handleOfferAChange}
              />
            </div>
          </div>

          <div className="offer-box">
            <h3>Loan Offer B</h3>
            <div className="form-group">
              <label htmlFor="offerB-amount">
                Loan Amount (₹) {useSameAmount && <span className="muted-tag">Synced</span>}
              </label>
              <input
                id="offerB-amount"
                name="loanAmount"
                type="number"
                min="0"
                step="1000"
                value={useSameAmount ? offerA.loanAmount : offerB.loanAmount}
                onChange={handleOfferBChange}
                disabled={useSameAmount}
              />
            </div>
            <div className="form-group">
              <label htmlFor="offerB-rate">Annual Interest Rate (%)</label>
              <input
                id="offerB-rate"
                name="annualInterestRate"
                type="number"
                min="0"
                max="50"
                step="0.1"
                value={offerB.annualInterestRate}
                onChange={handleOfferBChange}
              />
            </div>
            <div className="form-group">
              <label htmlFor="offerB-tenure">Tenure (Years)</label>
              <input
                id="offerB-tenure"
                name="tenureYears"
                type="number"
                min="0"
                max="40"
                step="0.5"
                value={offerB.tenureYears}
                onChange={handleOfferBChange}
              />
            </div>
          </div>
        </div>

        {error && <div className="alert alert-error">{error}</div>}

        <div className="form-actions">
          <button type="submit" className="btn btn-primary" disabled={loading}>
            {loading ? 'Comparing...' : 'Compare Offers'}
          </button>
        </div>
      </form>

      {result && (
        <div className="card">
          <div className="card-header">
            <div>
              <h2>Comparison Results</h2>
              <p className="card-subtitle">{result.summary}</p>
            </div>
            {result.lowerCostOffer !== 'Equal' && (
              <span className="status-pill status-low">
                Lower Cost: Offer {result.lowerCostOffer}
              </span>
            )}
          </div>

          {!result.sameLoanAmount && (
            <div className="alert alert-warning">
              Offer A and Offer B use different loan amounts. Use the same loan amount to compare interest rates and tenure accurately.
            </div>
          )}

          <div className="table-responsive">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Metric</th>
                  <th className={result.lowerCostOffer === 'A' ? 'col-winner' : ''}>
                    Offer A {result.lowerCostOffer === 'A' && <span className="winner-tag">Lower Cost</span>}
                  </th>
                  <th className={result.lowerCostOffer === 'B' ? 'col-winner' : ''}>
                    Offer B {result.lowerCostOffer === 'B' && <span className="winner-tag">Lower Cost</span>}
                  </th>
                  <th>Difference</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>Loan Amount</td>
                  <td className={result.lowerCostOffer === 'A' ? 'col-winner' : ''}>
                    {formatCurrency(result.offerA.loanAmount)}
                  </td>
                  <td className={result.lowerCostOffer === 'B' ? 'col-winner' : ''}>
                    {formatCurrency(result.offerB.loanAmount)}
                  </td>
                  <td>
                    {formatCurrency(
                      Math.abs(result.offerA.loanAmount - result.offerB.loanAmount)
                    )}
                  </td>
                </tr>
                <tr>
                  <td>Annual Interest Rate</td>
                  <td className={result.lowerCostOffer === 'A' ? 'col-winner' : ''}>
                    {result.offerA.annualInterestRate}%
                  </td>
                  <td className={result.lowerCostOffer === 'B' ? 'col-winner' : ''}>
                    {result.offerB.annualInterestRate}%
                  </td>
                  <td>
                    {Math.abs(
                      result.offerA.annualInterestRate - result.offerB.annualInterestRate
                    ).toFixed(2)}%
                  </td>
                </tr>
                <tr>
                  <td>Loan Tenure</td>
                  <td className={result.lowerCostOffer === 'A' ? 'col-winner' : ''}>
                    {result.offerA.tenureYears} yrs ({result.offerA.totalMonths} mo)
                  </td>
                  <td className={result.lowerCostOffer === 'B' ? 'col-winner' : ''}>
                    {result.offerB.tenureYears} yrs ({result.offerB.totalMonths} mo)
                  </td>
                  <td>
                    {Math.abs(result.offerA.totalMonths - result.offerB.totalMonths)} months
                  </td>
                </tr>
                <tr>
                  <td><strong>Monthly EMI</strong></td>
                  <td className={result.lowerCostOffer === 'A' ? 'col-winner' : ''}>
                    <strong>{formatCurrency(result.offerA.monthlyEmi)}</strong>
                  </td>
                  <td className={result.lowerCostOffer === 'B' ? 'col-winner' : ''}>
                    <strong>{formatCurrency(result.offerB.monthlyEmi)}</strong>
                  </td>
                  <td><strong>{formatCurrency(result.emiDifference)}</strong></td>
                </tr>
                <tr>
                  <td>Total Interest</td>
                  <td className={result.lowerCostOffer === 'A' ? 'col-winner' : ''}>
                    {formatCurrency(result.offerA.totalInterest)}
                  </td>
                  <td className={result.lowerCostOffer === 'B' ? 'col-winner' : ''}>
                    {formatCurrency(result.offerB.totalInterest)}
                  </td>
                  <td>{formatCurrency(result.interestDifference)}</td>
                </tr>
                <tr>
                  <td><strong>Total Repayment</strong></td>
                  <td className={result.lowerCostOffer === 'A' ? 'col-winner' : ''}>
                    <strong>{formatCurrency(result.offerA.totalRepayment)}</strong>
                  </td>
                  <td className={result.lowerCostOffer === 'B' ? 'col-winner' : ''}>
                    <strong>{formatCurrency(result.offerB.totalRepayment)}</strong>
                  </td>
                  <td><strong>{formatCurrency(result.totalRepaymentDifference)}</strong></td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}

export default LoanComparison;
