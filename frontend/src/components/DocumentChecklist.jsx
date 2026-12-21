import React from 'react';

// Commonly required loan documents kept as a clear, reusable list.
export const LOAN_DOCUMENTS = [
  {
    id: 'identity',
    title: 'Identity Proof',
    description: 'PAN Card, Aadhaar Card, Passport, Voter ID, or Driving Licence'
  },
  {
    id: 'address',
    title: 'Address Proof',
    description: 'Utility bill, Aadhaar Card, Passport, or registered rental agreement'
  },
  {
    id: 'income',
    title: 'Income Proof',
    description: 'Recent salary slips (3 months), Form 16, or Income Tax Returns (ITR)'
  },
  {
    id: 'bank',
    title: 'Bank Statements',
    description: 'Last 6 months primary bank account statements showing income credits'
  },
  {
    id: 'employment',
    title: 'Employment or Business Proof',
    description: 'Offer letter / employee ID card, or business registration certificate'
  }
];

function DocumentChecklist({ checkedDocs, onToggleDoc, onResetChecklist }) {
  const totalCount = LOAN_DOCUMENTS.length;
  const completedCount = LOAN_DOCUMENTS.filter((doc) => checkedDocs[doc.id]).length;
  const completionPercent = Math.round((completedCount / totalCount) * 100);

  return (
    <div className="card">
      <div className="card-header">
        <div>
          <h2>Loan Document Checklist</h2>
          <p className="card-subtitle">
            Track commonly requested documents during preliminary customer onboarding.
          </p>
        </div>
        <span className="step-badge">
          {completedCount} / {totalCount} Completed
        </span>
      </div>

      <div className="progress-block">
        <div className="progress-label-row">
          <span>Checklist Progress</span>
          <strong>{completionPercent}%</strong>
        </div>
        <div className="progress-track">
          <div className="progress-fill" style={{ width: `${completionPercent}%` }} />
        </div>
      </div>

      <ul className="checklist">
        {LOAN_DOCUMENTS.map((doc) => {
          const isChecked = Boolean(checkedDocs[doc.id]);
          return (
            <li key={doc.id} className={`checklist-item ${isChecked ? 'checklist-done' : ''}`}>
              <label className="checklist-label">
                <input
                  type="checkbox"
                  checked={isChecked}
                  onChange={() => onToggleDoc(doc.id)}
                />
                <div className="checklist-content">
                  <span className="checklist-title">{doc.title}</span>
                  <span className="checklist-desc">{doc.description}</span>
                </div>
              </label>
              <span className={`doc-status ${isChecked ? 'doc-status-done' : ''}`}>
                {isChecked ? 'Completed' : 'Pending'}
              </span>
            </li>
          );
        })}
      </ul>

      <div className="checklist-footer">
        <p className="disclaimer-note">
          Disclaimer: Actual document requirements depend on the lender, customer profile, and loan type.
        </p>
        <button
          type="button"
          className="btn btn-secondary"
          onClick={onResetChecklist}
          disabled={completedCount === 0}
        >
          Clear Checklist
        </button>
      </div>
    </div>
  );
}

export default DocumentChecklist;
