# Smart Loan Assessment & Banking Assistant

A clean, full-stack preliminary loan assessment web application built with **React.js, Axios, Node.js, and Express.js**. Designed to help bank employees and customers automate repetitive loan calculations, evaluate repayment capacity, compare loan offers, and print clean assessment reports.

> **Disclaimer:** This application is designed for preliminary loan assessment and educational purposes only. It does **not** provide official bank loan approvals, binding quotes, or financial advice. Affordability thresholds used in the app are illustrative examples, not official banking policies.

---

## Project Introduction

In traditional preliminary loan discussions, bank staff often perform repetitive calculations manually across spreadsheets and calculators before discussing options with a customer. **Smart Loan Assessment & Banking Assistant** brings all of these preliminary steps into one simple, responsive dashboard backed by a clean REST API.

---

## Business Problem

During an initial loan inquiry, bank employees frequently have to manually:
- Collect customer income and existing monthly obligations
- Calculate monthly EMI, total interest, and total repayment
- Compute remaining monthly income and Debt-to-Income (DTI) ratio
- Compare multiple loan offers side by side
- Explore "what-if" scenarios with different rates and tenures
- Generate a month-by-month repayment schedule
- Track commonly required onboarding documents
- Prepare a clean summary worksheet for the customer

---

## Project Objective

Automate repetitive preliminary loan assessment tasks inside one clean, understandable full-stack application while maintaining strict separation between frontend UI, API communication, Express routing, validation controllers, and reusable calculation utilities.

---

## Main Features

1. **Customer & Loan Details Form** — Collects applicant name, monthly income, existing obligations, loan amount, annual interest rate, and tenure with frontend and backend validation, plus Calculate and Reset controls.
2. **EMI Calculator (Backend)** — Calculates Monthly EMI, Total Interest, Total Repayment, and Total Number of Months using the standard EMI formula, including proper handling for `0%` interest.
3. **Loan Repayment Capacity Assessment** — Calculates Available Income, Total Monthly Obligations, Remaining Monthly Income, and Debt-to-Income (DTI) Ratio with an illustrative affordability indicator.
4. **Loan Offer Comparison** — Compares Offer A and Offer B side by side using reusable backend calculation logic, syncs loan amounts by default for fair comparison, shows EMI and total repayment differences, and highlights the lower-cost option.
5. **What-If Loan Simulator** — Interactive sliders and numeric inputs for loan amount, interest rate, and tenure that update EMI and total interest via the backend without resubmitting the main customer form.
6. **Monthly Repayment Schedule** — Loop-generated amortization table displaying Month, Opening Balance, EMI, Principal Paid, Interest Paid, and Remaining Balance (adjusted on the final month so the closing balance ends at `₹0.00`).
7. **Loan Document Checklist** — Interactive checklist tracking 5 commonly requested loan documents with completion counter and progress bar.
8. **Smart Financial Insights** — Simple rule-based JavaScript observations (not AI) highlighting high obligations, low remaining income, interest-to-principal cost, and tenure/rate suggestions.
9. **Printable Loan Assessment Report** — Complete summary of applicant details, EMI breakdown, affordability assessment, checklist status, and observations, with a **Print Report** button powered by browser print styles.

---

## Technologies Used

**Frontend**
- React.js (`useState`, `useEffect`, reusable components, props)
- JavaScript (ES6+)
- HTML5
- CSS3 (Responsive Grid/Flexbox + Print Stylesheet)
- Axios (REST API communication)
- Vite (dev server & build tool)

**Backend**
- Node.js
- Express.js
- CORS middleware
- REST API returning JSON

No database, TypeScript, Redux, or unnecessary third-party libraries are used.

---

## Folder Structure

```text
smart-loan-assistant/
├── frontend/
│   ├── public/
│   │   └── favicon.svg
│   ├── src/
│   │   ├── components/
│   │   │   ├── CustomerForm.jsx
│   │   │   ├── EmiResult.jsx
│   │   │   ├── LoanComparison.jsx
│   │   │   ├── LoanSimulator.jsx
│   │   │   ├── RepaymentSchedule.jsx
│   │   │   ├── DocumentChecklist.jsx
│   │   │   ├── FinancialInsights.jsx
│   │   │   └── AssessmentSummary.jsx
│   │   ├── services/
│   │   │   └── loanService.js
│   │   ├── App.jsx
│   │   ├── main.jsx
│   │   └── style.css
│   ├── index.html
│   └── package.json
├── backend/
│   ├── routes/
│   │   └── loanRoutes.js
│   ├── controllers/
│   │   └── loanController.js
│   ├── utils/
│   │   └── loanCalculator.js
│   ├── server.js
│   └── package.json
└── README.md
```

---

## EMI Formula

The backend uses the standard Equated Monthly Installment (EMI) formula inside `backend/utils/loanCalculator.js`:

```text
EMI = P × r × (1 + r)^n / ((1 + r)^n - 1)
```

Where:
- `P` = Principal loan amount
- `r` = Monthly interest rate (`annualInterestRate / 12 / 100`)
- `n` = Total number of monthly payments (`tenureYears × 12`)

**Zero-Interest Case (`annualInterestRate = 0`):**
```text
EMI = P / n
Total Interest = 0
Total Repayment = P
```

**Affordability Calculations:**
```text
Available Income = Monthly Income - Existing Monthly Obligations
Total Monthly Obligations = Existing Monthly Obligations + Proposed EMI
Remaining Monthly Income = Monthly Income - Total Monthly Obligations
Debt-to-Income Ratio (%) = (Total Monthly Obligations / Monthly Income) × 100
```

**Illustrative DTI Thresholds (not official bank policies):**
- `<= 40%`: Comfortable
- `> 40%` and `<= 50%`: Moderate
- `> 50%`: High Burden
- `Remaining Income < 0`: Overstretched

---

## API Endpoints

Base URL: `http://localhost:5000`

| Method | Endpoint | Description |
| --- | --- | --- |
| `GET` | `/` | Health check confirming the API server is running. |
| `POST` | `/api/loan/assess` | Accepts customer and loan details; returns EMI, affordability metrics, and rule-based insights. |
| `POST` | `/api/loan/compare` | Accepts `offerA` and `offerB`; returns both calculations, differences, and lower-cost highlight. |
| `POST` | `/api/loan/simulate` | Accepts modified loan amount, rate, and tenure; returns updated EMI, interest, and repayment. |
| `POST` | `/api/loan/schedule` | Accepts loan details; returns summary and month-by-month repayment schedule array. |

### Sample Request — `POST /api/loan/assess`

```json
{
  "customerName": "Priya Sharma",
  "monthlyIncome": 85000,
  "existingObligations": 12000,
  "loanAmount": 1000000,
  "annualInterestRate": 8.5,
  "tenureYears": 10
}
```

### Error Handling
- Invalid or missing fields return HTTP `400` with `{ "success": false, "message": "...", "errors": { ... } }`.
- Unknown routes return HTTP `404`.
- Malformed JSON returns HTTP `400`.
- Unexpected errors return HTTP `500`.

---

## Installation Instructions

### Prerequisites
- Node.js (v18 or higher recommended)
- npm

### 1. Install Backend Dependencies
```bash
cd smart-loan-assistant/backend
npm install
```

### 2. Install Frontend Dependencies
```bash
cd smart-loan-assistant/frontend
npm install
```

---

## Running the Application

Open **two terminals**.

### Start the Backend Server
```bash
cd smart-loan-assistant/backend
npm start
```
Backend runs at: `http://localhost:5000`

### Start the Frontend Application
```bash
cd smart-loan-assistant/frontend
npm run dev
```
Frontend runs at: `http://localhost:5173`

### Build Frontend for Production
```bash
cd smart-loan-assistant/frontend
npm run build
```

---

## Application Screenshots

Add screenshots of your running application here (for example, inside a `screenshots/` folder once you capture them):

- **Assessment Dashboard:** _[Add screenshot showing customer form, EMI result cards, DTI meter, and insights]_
- **Loan Offer Comparison:** _[Add screenshot showing Offer A vs Offer B comparison table]_
- **What-If Simulator:** _[Add screenshot showing live sliders and updated EMI]_
- **Repayment Schedule:** _[Add screenshot showing month-by-month table]_
- **Document Checklist:** _[Add screenshot showing checklist progress bar]_
- **Printable Assessment Report:** _[Add screenshot showing print preview]_
