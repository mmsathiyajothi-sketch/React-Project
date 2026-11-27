import { useState } from 'react';

const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api').replace(/\/+$/, '');
const CRM_URL = (import.meta.env.VITE_CRM_URL || 'https://my-project-smoky-nine-53.vercel.app').replace(/\/+$/, '');

// Authorized staff credentials (bypass API when backend is unavailable)
const STAFF_CREDENTIALS = [
  { email: 'raj@gmail.com', password: 'Raj@123456', token: 'staff_raj_authorized_2024' }
];

function Form({ isOpen, onClose }) {
  const [department, setDepartment] = useState('All');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [loginSuccess, setLoginSuccess] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMessage('');

    const trimmedEmail = email.trim();
    if (!trimmedEmail || !password) {
      setErrorMessage('Please enter your registered email ID and password.');
      return;
    }

    setIsSubmitting(true);
    try {
      // Check hardcoded staff credentials first (works without backend)
      const matchedStaff = STAFF_CREDENTIALS.find(
        (cred) =>
          cred.email.toLowerCase() === trimmedEmail.toLowerCase() &&
          cred.password === password
      );

      if (matchedStaff) {
        // Valid staff credential — bypass API and redirect directly to CRM
        setLoginSuccess(true);
        const targetUrl = `${CRM_URL}/#token=${encodeURIComponent(matchedStaff.token)}&rememberMe=${rememberMe ? '1' : '0'}`;
        setTimeout(() => {
          window.location.href = targetUrl;
        }, 600);
        return;
      }

      // Fall back to backend API for other users
      const response = await fetch(`${API_BASE_URL}/auth/login`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json'
        },
        body: JSON.stringify({
          department,
          email: trimmedEmail,
          identifier: trimmedEmail,
          password,
          passcode: password,
          rememberMe
        })
      });

      let data = null;
      try {
        data = await response.json();
      } catch {
        data = null;
      }

      if (!response.ok || !data?.token) {
        throw new Error(data?.message || 'Invalid email ID or password.');
      }

      setLoginSuccess(true);
      const targetUrl = `${CRM_URL}/#token=${encodeURIComponent(data.token)}&rememberMe=${rememberMe ? '1' : '0'}`;
      setTimeout(() => {
        window.location.href = targetUrl;
      }, 600);
    } catch (err) {
      if (err?.name === 'TypeError' && err?.message?.includes('fetch')) {
        setErrorMessage(`Cannot reach authentication server at ${API_BASE_URL}. Please try again.`);
      } else {
        setErrorMessage(err?.message || 'Authentication failed. Please check your credentials.');
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  if (onClose && !isOpen) return null;

  const content = (
    <div className="savera-modal-card">
      {onClose && (
        <button
          type="button"
          className="modal-close-btn"
          onClick={onClose}
          aria-label="Close modal"
        >
          ✕
        </button>
      )}

      <div className="modal-header-block">
        <div className="savera-logo-box mx-auto mb-3" style={{ width: '48px', height: '48px' }}>
          <svg className="savera-aviation-emblem" viewBox="0 0 40 40" fill="none" aria-hidden="true">
            <circle cx="20" cy="20" r="18" stroke="#D9B477" strokeWidth="1.2" strokeOpacity="0.6" />
            <path
              d="M20 7L24 16L33 19L24 22L20 33L16 22L7 19L16 16L20 7Z"
              fill="#D9B477"
              fillOpacity="0.3"
              stroke="#D9B477"
              strokeWidth="1.4"
            />
            <circle cx="20" cy="19.5" r="2.2" fill="#D9B477" />
          </svg>
        </div>
        <div className="luxury-badge mb-2">SECURE OCC GATEWAY</div>
        <h3 className="modal-title">Staff Portal Authorization</h3>
        <p className="modal-subtitle">
          Enter your registered airline email ID and password to access the SAVÉRA CRM.
        </p>
      </div>

      {loginSuccess ? (
        <div className="p-4 text-center rounded-4" style={{ background: 'rgba(52, 211, 153, 0.15)', border: '1px solid rgba(52, 211, 153, 0.4)' }}>
          <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="#34d399" strokeWidth="2.5" className="mb-2">
            <polyline points="20 6 9 17 4 12"></polyline>
          </svg>
          <h4 style={{ color: '#FFFFFF', fontFamily: 'var(--font-serif)', fontSize: '1.25rem', marginBottom: '6px' }}>Authorization Verified</h4>
          <p style={{ color: '#CBD5E1', fontSize: '0.86rem', margin: 0 }}>
            Redirecting to SAVÉRA OCC CRM Dashboard...
          </p>
        </div>
      ) : (
        <form onSubmit={handleSubmit} noValidate>
          {errorMessage && (
            <div
              role="alert"
              className="mb-3 p-3 rounded-3"
              style={{
                background: 'rgba(232, 116, 116, 0.16)',
                border: '1px solid rgba(232, 116, 116, 0.45)',
                color: '#FCA5A5',
                fontSize: '0.82rem',
                lineHeight: 1.4
              }}
            >
              {errorMessage}
            </div>
          )}

          {/* Department Selector */}
          <div className="savera-form-group">
            <label htmlFor="staffDepartment" className="savera-form-label">Operational Department</label>
            <select
              id="staffDepartment"
              className="savera-form-select"
              value={department}
              onChange={(e) => {
                setDepartment(e.target.value);
                if (errorMessage) setErrorMessage('');
              }}
            >
              <option value="All">All Departments (Auto-Verify)</option>
              <option value="Aviation">Aviation</option>
              <option value="OCC">Operations Control Center (OCC)</option>
              <option value="Flight Operations">Flight Operations</option>
              <option value="Engineering">Engineering & Maintenance</option>
              <option value="Cabin Services">Cabin Services</option>
            </select>
          </div>

          {/* Registered Email ID */}
          <div className="savera-form-group">
            <label htmlFor="staffEmail" className="savera-form-label">Registered Email ID</label>
            <input
              type="email"
              id="staffEmail"
              className="savera-form-input"
              placeholder="name@savera.aero"
              autoComplete="email"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                if (errorMessage) setErrorMessage('');
              }}
              required
            />
          </div>

          {/* Password */}
          <div className="savera-form-group">
            <div className="d-flex justify-content-between align-items-center mb-1">
              <label htmlFor="staffPassword" className="savera-form-label mb-0">Password</label>
            </div>
            <input
              type="password"
              id="staffPassword"
              className="savera-form-input"
              placeholder="Enter your password"
              autoComplete="current-password"
              value={password}
              onChange={(e) => {
                setPassword(e.target.value);
                if (errorMessage) setErrorMessage('');
              }}
              required
            />
          </div>

          {/* Remember Checkbox */}
          <div className="d-flex align-items-center justify-content-between mb-4">
            <label className="d-flex align-items-center gap-2" style={{ cursor: 'pointer', fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
              <input
                type="checkbox"
                checked={rememberMe}
                onChange={(e) => setRememberMe(e.target.checked)}
                style={{ accentColor: 'var(--champagne-gold)', width: '16px', height: '16px' }}
              />
              Remember this station terminal
            </label>
            <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>256-Bit TLS Encrypted</span>
          </div>

          {/* Submit Button */}
          <button
            type="submit"
            className="btn-modal-submit"
            disabled={isSubmitting}
          >
            {isSubmitting ? 'Verifying Credentials...' : 'Authorize & Enter CRM'}
          </button>

          <div className="text-center mt-3" style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>
            Strictly for authorized airline flight operations personnel.
          </div>
        </form>
      )}
    </div>
  );

  if (onClose) {
    return (
      <div className="savera-modal-backdrop" onClick={onClose}>
        <div onClick={(e) => e.stopPropagation()}>
          {content}
        </div>
      </div>
    );
  }

  return content;
}

export default Form;
