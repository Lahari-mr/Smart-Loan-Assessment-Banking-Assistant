import React, { useState, useEffect } from 'react';
import { simulateLoan, formatCurrency } from '../services/loanService.js';

function LoanSimulator({ baseAssessment }) {
  const initialAmount = baseAssessment?.emiDetails?.loanAmount || 1000000;
  const initialRate =
    baseAssessment?.emiDetails?.annualInterestRate !== undefined
      ? baseAssessment.emiDetails.annualInterestRate
      : 8.5;
  const initialTenure = baseAssessment?.emiDetails?.tenureYears || 10;

  const [loanAmount, setLoanAmount] = useState(initialAmount);
  const [annualInterestRate, setAnnualInterestRate] = useState(initialRate);
  const [tenureYears, setTenureYears] = useState(initialTenure);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Call the backend /api/loan/simulate endpoint whenever values change
  // (using a small 200ms delay so sliding controls feel smooth).
  useEffect(() => {
    const amountNum = Number(loanAmount);
    const rateNum = Number(annualInterestRate);
    const tenureNum = Number(tenureYears);

    if (
      !Number.isFinite(amountNum) ||
      amountNum <= 0 ||
      !Number.isFinite(rateNum) ||
      rateNum < 0 ||
      !Number.isFinite(tenureNum) ||
      tenureNum <= 0
    ) {
      setError('Enter valid positive values (0% interest is allowed).');
      return;
    }

    setError('');
    const timerId = setTimeout(async () => {
      setLoading(true);
      try {
        const data = await simulateLoan({
          loanAmount: amountNum,
          annualInterestRate: rateNum,
          tenureYears: tenureNum
        });
        setResult(data);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }, 200);

    return () => clearTimeout(timerId);
  }, [loanAmount, annualInterestRate, tenureYears]);

  function handleSyncWithAssessment() {
    if (!baseAssessment) return;
    setLoanAmount(baseAssessment.emiDetails.loanAmount);
    setAnnualInterestRate(baseAssessment.emiDetails.annualInterestRate);
    setTenureYears(baseAssessment.emiDetails.tenureYears);
  }

  const emiDiff =
    baseAssessment && result
      ? result.monthlyEmi - baseAssessment.emiDetails.monthlyEmi
      : null;
  const interestDiff =
    baseAssessment && result
      ? result.totalInterest - baseAssessment.emiDetails.totalInterest
      : null;

  return (
    <div className="card">
      <div className="card-header">
        <div>
          <h2>What-If Loan Simulator</h2>
          <p className="card-subtitle">
            Adjust loan amount, interest rate, or tenure to see updated EMI and total interest without resubmitting the main form.
          </p>
        </div>
        {baseAssessment && (
          <button
            type="button"
            className="btn btn-outline btn-sm"
            onClick={handleSyncWithAssessment}
          >
            Reset to Assessed Loan
          </button>
        )}
      </div>

      <div className="simulator-grid">
        <div className="simulator-controls">
          <div className="slider-group">
            <div className="slider-label-row">
              <label htmlFor="sim-amount">Loan Amount (₹)</label>
              <input
                type="number"
                className="inline-num-input"
                min="10000"
                max="100000000"
                step="10000"
                value={loanAmount}
                onChange={(e) => setLoanAmount(e.target.value)}
              />
            </div>
            <input
              id="sim-amount"
              type="range"
              min="50000"
              max="10000000"
              step="50000"
              value={Math.min(Math.max(Number(loanAmount) || 50000, 50000), 10000000)}
              onChange={(e) => setLoanAmount(Number(e.target.value))}
            />
            <div className="slider-bounds">
              <span>₹50,000</span>
              <span>₹1,00,00,000</span>
            </div>
          </div>

          <div className="slider-group">
            <div className="slider-label-row">
              <label htmlFor="sim-rate">Annual Interest Rate (%)</label>
              <input
                type="number"
                className="inline-num-input"
                min="0"
                max="50"
                step="0.1"
                value={annualInterestRate}
                onChange={(e) => setAnnualInterestRate(e.target.value)}
              />
            </div>
            <input
              id="sim-rate"
              type="range"
              min="0"
              max="24"
              step="0.25"
              value={Math.min(Math.max(Number(annualInterestRate) || 0, 0), 24)}
              onChange={(e) => setAnnualInterestRate(Number(e.target.value))}
            />
            <div className="slider-bounds">
              <span>0%</span>
              <span>24%</span>
            </div>
          </div>

          <div className="slider-group">
            <div className="slider-label-row">
              <label htmlFor="sim-tenure">Loan Tenure (Years)</label>
              <input
                type="number"
                className="inline-num-input"
                min="0.5"
                max="40"
                step="0.5"
                value={tenureYears}
                onChange={(e) => setTenureYears(e.target.value)}
              />
            </div>
            <input
              id="sim-tenure"
              type="range"
              min="1"
              max="30"
              step="1"
              value={Math.min(Math.max(Number(tenureYears) || 1, 1), 30)}
              onChange={(e) => setTenureYears(Number(e.target.value))}
            />
            <div className="slider-bounds">
              <span>1 Year</span>
              <span>30 Years</span>
            </div>
          </div>
        </div>

        <div className="simulator-output">
          {error && <div className="alert alert-error">{error}</div>}

          <div className="sim-kpi-stack">
            <div className="kpi-card kpi-primary">
              <span className="kpi-label">
                Simulated Monthly EMI {loading && <small>(Updating...)</small>}
              </span>
              <strong className="kpi-value">
                {result ? formatCurrency(result.monthlyEmi) : '—'}
              </strong>
              {emiDiff !== null && (
                <span className="kpi-note">
                  {emiDiff === 0
                    ? 'Same as assessed loan'
                    : `${formatCurrency(Math.abs(emiDiff))} ${emiDiff > 0 ? 'higher' : 'lower'} than assessed loan`}
                </span>
              )}
            </div>

            <div className="sim-mini-grid">
              <div className="kpi-card">
                <span className="kpi-label">Total Interest</span>
                <strong className="kpi-value kpi-value-sm">
                  {result ? formatCurrency(result.totalInterest) : '—'}
                </strong>
                {interestDiff !== null && interestDiff !== 0 && (
                  <span className="kpi-note">
                    {formatCurrency(Math.abs(interestDiff))} {interestDiff > 0 ? 'more' : 'less'}
                  </span>
                )}
              </div>

              <div className="kpi-card">
                <span className="kpi-label">Total Repayment</span>
                <strong className="kpi-value kpi-value-sm">
                  {result ? formatCurrency(result.totalRepayment) : '—'}
                </strong>
                <span className="kpi-note">
                  {result ? `${result.totalMonths} months` : ''}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default LoanSimulator;
