import React, { useState } from 'react';
import CustomerForm from './components/CustomerForm.jsx';
import EmiResult from './components/EmiResult.jsx';
import LoanComparison from './components/LoanComparison.jsx';
import LoanSimulator from './components/LoanSimulator.jsx';
import RepaymentSchedule from './components/RepaymentSchedule.jsx';
import DocumentChecklist from './components/DocumentChecklist.jsx';
import FinancialInsights from './components/FinancialInsights.jsx';
import AssessmentSummary from './components/AssessmentSummary.jsx';
import { assessLoan } from './services/loanService.js';

const INITIAL_FORM_DATA = {
  customerName: '',
  monthlyIncome: '',
  existingObligations: '',
  loanAmount: '',
  annualInterestRate: '',
  tenureYears: ''
};

const NAV_TABS = [
  { id: 'assessment', label: 'Assessment' },
  { id: 'compare', label: 'Compare Offers' },
  { id: 'simulator', label: 'What-If Simulator' },
  { id: 'schedule', label: 'Repayment Schedule' },
  { id: 'checklist', label: 'Documents' },
  { id: 'report', label: 'Assessment Report' }
];

function App() {
  const [activeTab, setActiveTab] = useState('assessment');
  const [formData, setFormData] = useState(INITIAL_FORM_DATA);
  const [assessment, setAssessment] = useState(null);
  const [checkedDocs, setCheckedDocs] = useState({});
  const [loading, setLoading] = useState(false);
  const [apiError, setApiError] = useState('');
  const [serverErrors, setServerErrors] = useState(null);

  function handleFormChange(fieldName, value) {
    setFormData((prev) => ({ ...prev, [fieldName]: value }));
    setApiError('');
    if (serverErrors && serverErrors[fieldName]) {
      setServerErrors((prev) => {
        const updated = { ...prev };
        delete updated[fieldName];
        return updated;
      });
    }
  }

  async function handleAssessSubmit() {
    setLoading(true);
    setApiError('');
    setServerErrors(null);

    try {
      const result = await assessLoan({
        customerName: formData.customerName.trim(),
        monthlyIncome: Number(formData.monthlyIncome),
        existingObligations: Number(formData.existingObligations),
        loanAmount: Number(formData.loanAmount),
        annualInterestRate: Number(formData.annualInterestRate),
        tenureYears: Number(formData.tenureYears)
      });
      setAssessment(result);
    } catch (error) {
      setApiError(error.message);
      if (error.fieldErrors) {
        setServerErrors(error.fieldErrors);
      }
    } finally {
      setLoading(false);
    }
  }

  function handleReset() {
    setFormData(INITIAL_FORM_DATA);
    setAssessment(null);
    setApiError('');
    setServerErrors(null);
  }

  function handleToggleDoc(docId) {
    setCheckedDocs((prev) => ({
      ...prev,
      [docId]: !prev[docId]
    }));
  }

  function handleResetChecklist() {
    setCheckedDocs({});
  }

  return (
    <div className="app-shell">
      <header className="app-header no-print">
        <div className="header-inner">
          <div className="brand">
            <div className="brand-logo" aria-hidden="true">
              <svg width="26" height="26" viewBox="0 0 64 64" fill="none">
                <path d="M14 26L32 14L50 26H14Z" fill="#ffffff" />
                <rect x="18" y="30" width="6" height="16" rx="1.5" fill="#9bc2f0" />
                <rect x="29" y="30" width="6" height="16" rx="1.5" fill="#9bc2f0" />
                <rect x="40" y="30" width="6" height="16" rx="1.5" fill="#9bc2f0" />
                <rect x="14" y="48" width="36" height="4" rx="2" fill="#ffffff" />
              </svg>
            </div>
            <div>
              <h1>Smart Loan Assessment &amp; Banking Assistant</h1>
              <p>Preliminary EMI calculator, affordability checker &amp; offer comparison workbench</p>
            </div>
          </div>
          <span className="header-badge">Preliminary Assessment Only</span>
        </div>

        <nav className="nav-tabs" aria-label="Application Sections">
          <div className="nav-inner">
            {NAV_TABS.map((tab) => (
              <button
                key={tab.id}
                type="button"
                className={`nav-tab ${activeTab === tab.id ? 'nav-tab-active' : ''}`}
                onClick={() => setActiveTab(tab.id)}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </nav>
      </header>

      <main className="main-container">
        {apiError && (
          <div className="alert alert-error no-print" role="alert">
            <strong>Request Failed:</strong> {apiError}
          </div>
        )}

        {activeTab === 'assessment' && (
          <div className="assessment-layout">
            <div className="assessment-left">
              <CustomerForm
                formData={formData}
                onChange={handleFormChange}
                onSubmit={handleAssessSubmit}
                onReset={handleReset}
                loading={loading}
                serverErrors={serverErrors}
              />
            </div>
            <div className="assessment-right">
              <EmiResult assessment={assessment} onNavigate={setActiveTab} />
              {assessment && <FinancialInsights insights={assessment.insights} />}
            </div>
          </div>
        )}

        {activeTab === 'compare' && (
          <LoanComparison initialLoan={assessment?.emiDetails || null} />
        )}

        {activeTab === 'simulator' && (
          <LoanSimulator baseAssessment={assessment} />
        )}

        {activeTab === 'schedule' && (
          <RepaymentSchedule assessment={assessment} />
        )}

        {activeTab === 'checklist' && (
          <DocumentChecklist
            checkedDocs={checkedDocs}
            onToggleDoc={handleToggleDoc}
            onResetChecklist={handleResetChecklist}
          />
        )}

        {activeTab === 'report' && (
          <AssessmentSummary assessment={assessment} checkedDocs={checkedDocs} />
        )}
      </main>

      <footer className="app-footer no-print">
        <div className="footer-inner">
          <p>
            <strong>Notice:</strong> This tool assists preliminary loan calculation and customer
            education only. It does not issue official bank loan approvals or financial advice.
          </p>
        </div>
      </footer>
    </div>
  );
}

export default App;
