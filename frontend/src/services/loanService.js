// Service layer: keeps all Axios API calls separate from UI components.

import axios from 'axios';

const API_BASE_URL = 'http://localhost:5000/api/loan';

const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json'
  }
});

// Convert Axios error objects into clear, user-friendly messages.
function handleApiError(error) {
  if (error.response) {
    // The backend responded with an error status (e.g., 400 or 500).
    const message =
      error.response.data?.message || 'The server could not process this request.';
    const fieldErrors = error.response.data?.errors || null;
    const err = new Error(message);
    err.fieldErrors = fieldErrors;
    return err;
  }

  if (error.request) {
    // The request was sent, but no response was received (server offline/unreachable).
    return new Error(
      'Unable to reach the backend server. Please make sure the Node.js server is running on http://localhost:5000.'
    );
  }

  return new Error(error.message || 'An unexpected error occurred.');
}

// POST /api/loan/assess
export async function assessLoan(payload) {
  try {
    const response = await apiClient.post('/assess', payload);
    return response.data.data;
  } catch (error) {
    throw handleApiError(error);
  }
}

// POST /api/loan/compare
export async function compareLoans(offerA, offerB) {
  try {
    const response = await apiClient.post('/compare', { offerA, offerB });
    return response.data.data;
  } catch (error) {
    throw handleApiError(error);
  }
}

// POST /api/loan/simulate
export async function simulateLoan(payload) {
  try {
    const response = await apiClient.post('/simulate', payload);
    return response.data.data;
  } catch (error) {
    throw handleApiError(error);
  }
}

// POST /api/loan/schedule
export async function fetchRepaymentSchedule(payload) {
  try {
    const response = await apiClient.post('/schedule', payload);
    return response.data.data;
  } catch (error) {
    throw handleApiError(error);
  }
}

// Shared currency formatting helper (INR format) to keep display consistent across components.
export function formatCurrency(value) {
  const num = Number(value);
  if (!Number.isFinite(num)) {
    return '₹0.00';
  }
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  }).format(num);
}

// Shared date/time formatting helper for the assessment report.
export function formatDateTime(isoString) {
  if (!isoString) {
    return 'Not generated';
  }
  const date = new Date(isoString);
  return date.toLocaleString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });
}
