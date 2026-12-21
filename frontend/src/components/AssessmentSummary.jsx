import React from 'react';
import { LOAN_DOCUMENTS } from './DocumentChecklist.jsx';
import { formatCurrency, formatDateTime } from '../services/loanService.js';

function AssessmentSummary({ assessment, checkedDocs }) {
  if (!assessment) {
    return (
      <div className="card empty-state">
        <h3>No Assessment Report Generated</h3>
        <p>
          Complete the <strong>Customer &amp; Loan Details</strong> form on the Assessment
          tab to prepare a printable Loan Assessment Report.
        </p>
      </div>
    );
  }

  const { customerName, emiDetails, affordability, insights, generatedAt } = assessment;
  const completedDocs = LOAN_DOCUMENTS.filter((doc) => checkedDocs[doc.id]).length;

  function handlePrint() {
    window.print();
  }

  return (
    <div className="card report-card">
      <div className="report-header">
        <div>
          <span className="report-eyebrow">Preliminary Banking Assessment Worksheet</span>
          <h2>Loan Assessment Report</h2>
          <p className="card-subtitle">
            Prepared for <strong>{customerName}</strong> • Generated on {formatDateTime(generatedAt)}
          </p>
        </div>
        <button type="button" className="btn btn-primary no-print" onClick={handlePrint}>
          Print Report
        </button>
      </div>

      <div className="report-section">
        <h3>Applicant &amp; Loan Summary</h3>
        <div className="report-grid">
          <div className="report-item">
            <span>Customer Name</span>
            <strong>{customerName}</strong>
          </div>
          <div className="report-item">
            <span>Loan Amount</span>
            <strong>{formatCurrency(emiDetails.loanAmount)}</strong>
          </div>
          <div className="report-item">
            <span>Annual Interest Rate</span>
            <strong>{emiDetails.annualInterestRate}% p.a.</strong>
          </div>
          <div className="report-item">
            <span>Loan Tenure</span>
            <strong>
              {emiDetails.tenureYears} years ({emiDetails.totalMonths} months)
            </strong>
          </div>
        </div>
      </div>

      <div className="report-section">
        <h3>Repayment Breakdown</h3>
        <div className="report-grid report-grid-three">
          <div className="report-box report-box-accent">
            <span>Monthly EMI</span>
            <strong>{formatCurrency(emiDetails.monthlyEmi)}</strong>
          </div>
          <div className="report-box">
            <span>Total Interest</span>
            <strong>{formatCurrency(emiDetails.totalInterest)}</strong>
          </div>
          <div className="report-box">
            <span>Total Repayment</span>
            <strong>{formatCurrency(emiDetails.totalRepayment)}</strong>
          </div>
        </div>
      </div>

      <div className="report-section">
        <h3>Repayment Capacity &amp; Affordability</h3>
        <table className="data-table">
          <tbody>
            <tr>
              <td>Monthly Income</td>
              <td className="text-right"><strong>{formatCurrency(affordability.monthlyIncome)}</strong></td>
            </tr>
            <tr>
              <td>Existing Monthly Obligations</td>
              <td className="text-right"><strong>{formatCurrency(affordability.existingObligations)}</strong></td>
            </tr>
            <tr>
              <td>Proposed Monthly EMI</td>
              <td className="text-right"><strong>{formatCurrency(affordability.proposedEmi)}</strong></td>
            </tr>
            <tr>
              <td>Remaining Monthly Income</td>
              <td className="text-right">
                <strong className={affordability.remainingIncome < 0 ? 'text-danger' : 'text-success'}>
                  {formatCurrency(affordability.remainingIncome)}
                </strong>
              </td>
            </tr>
            <tr>
              <td>Debt-to-Income (DTI) Ratio</td>
              <td className="text-right"><strong>{affordability.debtToIncomeRatio}%</strong></td>
            </tr>
            <tr>
              <td>Preliminary Affordability Result</td>
              <td className="text-right">
                <span className={`status-pill status-${affordability.affordabilityLevel}`}>
                  {affordability.affordabilityStatus}
                </span>
              </td>
            </tr>
          </tbody>
        </table>
        <p className="disclaimer-note">
          {affordability.affordabilitySummary} {affordability.thresholds.note}
        </p>
      </div>

      <div className="report-section">
        <h3>Document Checklist Status</h3>
        <p className="card-subtitle">
          <strong>{completedDocs} of {LOAN_DOCUMENTS.length}</strong> commonly requested documents marked completed.
        </p>
        <ul className="report-doc-list">
          {LOAN_DOCUMENTS.map((doc) => (
            <li key={doc.id}>
              <span>{checkedDocs[doc.id] ? '☑' : '☐'}</span> {doc.title}
            </li>
          ))}
        </ul>
      </div>

      {insights && insights.length > 0 && (
        <div className="report-section">
          <h3>Key Rule-Based Observations</h3>
          <ul className="report-insights">
            {insights.map((item, idx) => (
              <li key={idx}>
                <strong>{item.title}:</strong> {item.message}
              </li>
            ))}
          </ul>
        </div>
      )}

      <div className="report-disclaimer">
        <strong>Important Notice:</strong> This report is generated solely for preliminary loan
        assessment and educational planning. It does not constitute an official bank loan offer,
        credit decision, or loan approval. Final eligibility, interest rates, fees, and document
        requirements are determined solely by the lending institution.
      </div>
    </div>
  );
}

export default AssessmentSummary;
