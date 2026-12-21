import React from 'react';
import { formatCurrency } from '../services/loanService.js';

function EmiResult({ assessment, onNavigate }) {
  if (!assessment) {
    return (
      <div className="card empty-state">
        <div className="empty-icon" aria-hidden="true">
          <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
            <rect x="4" y="3" width="16" height="18" rx="2" />
            <line x1="8" y1="7" x2="16" y2="7" />
            <line x1="8" y1="12" x2="10" y2="12" />
            <line x1="14" y1="12" x2="16" y2="12" />
            <line x1="8" y1="16" x2="10" y2="16" />
            <line x1="14" y1="16" x2="16" y2="16" />
          </svg>
        </div>
        <h3>Ready for Loan Assessment</h3>
        <p>
          Fill in the customer and loan details form and click{' '}
          <strong>Calculate Loan Assessment</strong> to view EMI, repayment breakdown,
          and Debt-to-Income affordability analysis.
        </p>
      </div>
    );
  }

  const { customerName, emiDetails, affordability } = assessment;

  const principalShare =
    emiDetails.totalRepayment > 0
      ? Math.round((emiDetails.loanAmount / emiDetails.totalRepayment) * 100)
      : 100;
  const interestShare = 100 - principalShare;

  // Cap the DTI visual meter at 100% so it never overflows its container.
  const dtiBarWidth = Math.min(Math.max(affordability.debtToIncomeRatio, 0), 100);

  return (
    <div className="results-stack">
      <div className="card">
        <div className="card-header">
          <div>
            <h2>EMI Calculation Result</h2>
            <p className="card-subtitle">
              Preliminary calculation for <strong>{customerName}</strong> ({emiDetails.totalMonths} monthly installments)
            </p>
          </div>
          <span className={`status-pill status-${affordability.affordabilityLevel}`}>
            {affordability.affordabilityStatus}
          </span>
        </div>

        <div className="kpi-grid">
          <div className="kpi-card kpi-primary">
            <span className="kpi-label">Monthly EMI</span>
            <strong className="kpi-value">{formatCurrency(emiDetails.monthlyEmi)}</strong>
            <span className="kpi-note">{emiDetails.totalMonths} months total</span>
          </div>

          <div className="kpi-card">
            <span className="kpi-label">Principal Amount</span>
            <strong className="kpi-value">{formatCurrency(emiDetails.loanAmount)}</strong>
            <span className="kpi-note">{principalShare}% of total payment</span>
          </div>

          <div className="kpi-card">
            <span className="kpi-label">Total Interest</span>
            <strong className="kpi-value">{formatCurrency(emiDetails.totalInterest)}</strong>
            <span className="kpi-note">
              {emiDetails.annualInterestRate}% p.a. ({interestShare}% share)
            </span>
          </div>

          <div className="kpi-card">
            <span className="kpi-label">Total Repayment</span>
            <strong className="kpi-value">{formatCurrency(emiDetails.totalRepayment)}</strong>
            <span className="kpi-note">Over {emiDetails.tenureYears} years</span>
          </div>
        </div>

        <div className="breakdown-block">
          <div className="breakdown-labels">
            <span>Principal ({principalShare}%)</span>
            <span>Interest ({interestShare}%)</span>
          </div>
          <div className="stacked-bar" role="img" aria-label={`Principal ${principalShare} percent and interest ${interestShare} percent`}>
            <div className="stacked-principal" style={{ width: `${principalShare}%` }} />
            <div className="stacked-interest" style={{ width: `${interestShare}%` }} />
          </div>
        </div>
      </div>

      <div className="card">
        <div className="card-header">
          <div>
            <h2>Repayment Capacity Assessment</h2>
            <p className="card-subtitle">{affordability.affordabilitySummary}</p>
          </div>
        </div>

        <div className="capacity-grid">
          <div className="metric-row">
            <span>Monthly Income</span>
            <strong>{formatCurrency(affordability.monthlyIncome)}</strong>
          </div>
          <div className="metric-row">
            <span>Existing Monthly Obligations</span>
            <strong>{formatCurrency(affordability.existingObligations)}</strong>
          </div>
          <div className="metric-row">
            <span>Available Income (Before New Loan)</span>
            <strong>{formatCurrency(affordability.availableIncome)}</strong>
          </div>
          <div className="metric-row">
            <span>Proposed Monthly EMI</span>
            <strong>{formatCurrency(affordability.proposedEmi)}</strong>
          </div>
          <div className="metric-row">
            <span>Total Monthly Obligations</span>
            <strong>{formatCurrency(affordability.totalMonthlyObligations)}</strong>
          </div>
          <div className="metric-row metric-row-highlight">
            <span>Remaining Monthly Income</span>
            <strong className={affordability.remainingIncome < 0 ? 'text-danger' : 'text-success'}>
              {formatCurrency(affordability.remainingIncome)}
            </strong>
          </div>
        </div>

        <div className="dti-section">
          <div className="dti-header">
            <span>Debt-to-Income (DTI) Ratio</span>
            <strong>{affordability.debtToIncomeRatio}%</strong>
          </div>
          <div className="dti-track">
            <div
              className={`dti-fill status-bg-${affordability.affordabilityLevel}`}
              style={{ width: `${dtiBarWidth}%` }}
            />
          </div>
          <div className="dti-scale">
            <span>0%</span>
            <span>40% (Comfortable*)</span>
            <span>50% (Moderate*)</span>
            <span>100%</span>
          </div>
          <p className="disclaimer-note">
            * {affordability.thresholds.note}
          </p>
        </div>

        <div className="quick-links">
          <button type="button" className="btn btn-outline" onClick={() => onNavigate('compare')}>
            Compare Two Offers
          </button>
          <button type="button" className="btn btn-outline" onClick={() => onNavigate('simulator')}>
            Open What-If Simulator
          </button>
          <button type="button" className="btn btn-outline" onClick={() => onNavigate('schedule')}>
            View Schedule
          </button>
          <button type="button" className="btn btn-primary" onClick={() => onNavigate('report')}>
            Open Printable Report
          </button>
        </div>
      </div>
    </div>
  );
}

export default EmiResult;
