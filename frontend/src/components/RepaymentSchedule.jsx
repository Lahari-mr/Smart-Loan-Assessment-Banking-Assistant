import React, { useState, useEffect } from 'react';
import { fetchRepaymentSchedule, formatCurrency } from '../services/loanService.js';

function RepaymentSchedule({ assessment }) {
  const [scheduleData, setScheduleData] = useState(null);
  const [showAll, setShowAll] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!assessment) {
      setScheduleData(null);
      return;
    }

    async function loadSchedule() {
      setLoading(true);
      setError('');
      try {
        const data = await fetchRepaymentSchedule({
          loanAmount: assessment.emiDetails.loanAmount,
          annualInterestRate: assessment.emiDetails.annualInterestRate,
          tenureYears: assessment.emiDetails.tenureYears
        });
        setScheduleData(data);
        setShowAll(false);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }

    loadSchedule();
  }, [assessment]);

  if (!assessment) {
    return (
      <div className="card empty-state">
        <h3>No Repayment Schedule Yet</h3>
        <p>
          Please complete the <strong>Customer &amp; Loan Details</strong> form on the
          Assessment tab first to generate a month-by-month repayment schedule.
        </p>
      </div>
    );
  }

  const rows = scheduleData?.schedule || [];
  const visibleRows = showAll ? rows : rows.slice(0, 12);
  const lastRow = rows.length > 0 ? rows[rows.length - 1] : null;

  return (
    <div className="card">
      <div className="card-header">
        <div>
          <h2>Monthly Repayment Schedule</h2>
          <p className="card-subtitle">
            Month-by-month split of principal and interest for{' '}
            <strong>{assessment.customerName}</strong> ({assessment.emiDetails.totalMonths} months).
          </p>
        </div>
        {rows.length > 12 && (
          <button
            type="button"
            className="btn btn-outline btn-sm"
            onClick={() => setShowAll((prev) => !prev)}
          >
            {showAll ? 'Show First 12 Months' : `Show All ${rows.length} Months`}
          </button>
        )}
      </div>

      {error && <div className="alert alert-error">{error}</div>}
      {loading && <p className="loading-text">Generating repayment schedule...</p>}

      {!loading && scheduleData && (
        <>
          <div className="schedule-summary-bar">
            <span>
              Loan Amount: <strong>{formatCurrency(scheduleData.summary.loanAmount)}</strong>
            </span>
            <span>
              Monthly EMI: <strong>{formatCurrency(scheduleData.summary.monthlyEmi)}</strong>
            </span>
            <span>
              Total Interest: <strong>{formatCurrency(scheduleData.summary.totalInterest)}</strong>
            </span>
            <span>
              Final Balance:{' '}
              <strong>{lastRow ? formatCurrency(lastRow.remainingBalance) : '—'}</strong>
            </span>
          </div>

          <div className="table-responsive">
            <table className="data-table data-table-compact">
              <thead>
                <tr>
                  <th>Month</th>
                  <th className="text-right">Opening Balance</th>
                  <th className="text-right">EMI</th>
                  <th className="text-right">Principal Paid</th>
                  <th className="text-right">Interest Paid</th>
                  <th className="text-right">Remaining Balance</th>
                </tr>
              </thead>
              <tbody>
                {visibleRows.map((row) => (
                  <tr key={row.month}>
                    <td>{row.month}</td>
                    <td className="text-right">{formatCurrency(row.openingBalance)}</td>
                    <td className="text-right">{formatCurrency(row.emi)}</td>
                    <td className="text-right">{formatCurrency(row.principalPaid)}</td>
                    <td className="text-right">{formatCurrency(row.interestPaid)}</td>
                    <td className="text-right">{formatCurrency(row.remainingBalance)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {!showAll && rows.length > 12 && (
            <div className="table-footer-note">
              <span>
                Showing first 12 of {rows.length} monthly installments. Final month ({lastRow.month}) closes at{' '}
                {formatCurrency(lastRow.remainingBalance)}.
              </span>
              <button
                type="button"
                className="btn btn-outline btn-sm"
                onClick={() => setShowAll(true)}
              >
                Expand Full Schedule
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}

export default RepaymentSchedule;
