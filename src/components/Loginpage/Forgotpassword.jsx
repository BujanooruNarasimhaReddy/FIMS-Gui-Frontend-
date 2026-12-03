import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faEye,
  faEyeSlash,
  faLock,
  faMobileAlt,
  faShieldAlt,
  faArrowRight,
  faArrowLeft,
  faClock,
  faRotateRight,
  faCheckCircle,
  faExclamationTriangle,
  faSun,
  faMoon,
} from '@fortawesome/free-solid-svg-icons';

import image1 from '../Images/figmamobile.png';
import image2 from '../Images/Bsnlimage.png';
import image3 from '../Images/Figmapyro.png';
import emblemLogo from '../Images/fmis-emblem.png';
import { getDburl, getRouterUrl } from '../configloader';

import './CtopupLoginModern.css';
import './CtopupLogin.css';

const Forgotpassword = () => {
  const [Userurl, setUserurl] = useState('');
  const [baseurlotp, setbaseurlotp] = useState('');

  // Fetch API URLs from config loader
  useEffect(() => {
    const fetchUserurl = async () => {
      try {
        const url = await getRouterUrl();
        setUserurl(url);
      } catch (error) {
        console.error('Error fetching base URL:', error);
      }
    };
    fetchUserurl();
  }, []);

  useEffect(() => {
    const fetchbaseurlotp = async () => {
      try {
        const url = await getDburl();
        setbaseurlotp(url);
      } catch (error) {
        console.error('Error fetching base URL:', error);
      }
    };
    fetchbaseurlotp();
  }, []);

  // Theme Mode State (persisted with login page)
  const [theme, setTheme] = useState(() => {
    return localStorage.getItem('fmis_theme') || 'light';
  });

  const toggleTheme = () => {
    const nextTheme = theme === 'light' ? 'dark' : 'light';
    setTheme(nextTheme);
    localStorage.setItem('fmis_theme', nextTheme);
  };

  // State
  const [errors, setErrors] = useState({});
  const [ctopupMsisdn, setctopupMsisdn] = useState('');
  const [otppop, setOtppop] = useState(false);
  const [otpmessage, setOtpMessage] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [newMpin, setnewMpin] = useState('');
  const [conformNewMpin, setconformNewMpin] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showCard, setShowCard] = useState(true);
  const [showCard1, setShowCard1] = useState(false);
  const [showPopup, setShowPopup] = useState(false);
  const [showPopup1, setShowPopup1] = useState(false);
  const [showPopup2, setShowPopup2] = useState(false);
  const [otp, setOtp] = useState('');
  const [message, setMessage] = useState('');

  const [passwordError, setPasswordError] = useState({
    newMpin: '',
    conformNewMpin: '',
  });
  const [timerActive, setTimerActive] = useState(false);
  const [seconds, setSeconds] = useState(60);

  // Timer Effect
  useEffect(() => {
    if (timerActive && seconds > 0) {
      const timerId = setInterval(() => {
        setSeconds((prevSeconds) => prevSeconds - 1);
      }, 1000);
      return () => clearInterval(timerId);
    } else {
      setTimerActive(false);
    }
  }, [timerActive, seconds]);

  // Masked Number for OTP Display
  let maskedNumber = '******';
  if (ctopupMsisdn && ctopupMsisdn.length >= 4) {
    maskedNumber = '******' + ctopupMsisdn.slice(-4);
  }

  // Step 1: Submit Franchise Mobile Number -> Generate OTP
  const handleSubmit = async (e) => {
    if (e) e.preventDefault();
    const newErrors = {};
    if (!ctopupMsisdn.trim()) {
      newErrors.ctopupMsisdn = 'Franchise Mobile Number is required';
    } else if (ctopupMsisdn.trim().length !== 10) {
      newErrors.ctopupMsisdn = 'Please enter a valid 10-digit Mobile Number';
    }

    setErrors(newErrors);

    if (Object.keys(newErrors).length === 0) {
      await generateOTP(ctopupMsisdn);
    }
  };

  // Generate OTP API
  const generateOTP = async (msisdnNum) => {
    setTimerActive(true);
    setSeconds(60);
    setMessage('');
    setOtp('');
    setOtppop(false);
    setOtpMessage('');
    setIsSubmitting(true);

    const OTP_OPTIONS = {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        msisdn: msisdnNum,
        operation: '10069',
        topic: 'forgot_Password',
      }),
    };

    try {
      const response = await fetch(`${baseurlotp}/masterdata-db-api/sendOtp`, OTP_OPTIONS);
      const data = await response.json();
      setIsSubmitting(false);
      if (data.status === 200 || data.status === '200') {
        setShowPopup(true);
        setTimerActive(true);
      } else {
        setMessage(data.message || 'Failed to send OTP. Please verify details.');
        setOtp('');
        setShowPopup(false);
      }
    } catch (error) {
      console.error('Error generating OTP:', error);
      setIsSubmitting(false);
      setMessage('Network error: Unable to connect to server');
    }
  };

  // Resend OTP
  const ResendOtp = () => {
    setTimerActive(true);
    setSeconds(60);
    generateOTP(ctopupMsisdn);
    setMessage('');
    setShowPopup(true);
    setOtp('');
    setOtppop(false);
    setOtpMessage('');
  };

  // Step 1.5: Validate OTP API
  const fetchValidateOtp = async () => {
    const OPTIONS = {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
    };

    try {
      const response = await fetch(
        `${baseurlotp}/masterdata-db-api/validateOtp?otp=${otp}&operation=10069&msisdn=${ctopupMsisdn}`,
        OPTIONS
      );
      const data = await response.json();
      setOtpMessage(data.message);
      if (data.status === 200 || data.status === '200') {
        setShowPopup(false);
        setShowCard1(true);
        setShowCard(false);
        setOtpMessage(data.message);
        setOtp('');
      } else {
        setOtppop(true);
        setOtp('');
      }
    } catch (error) {
      console.error('Error validating OTP:', error);
    }
  };

  // Step 2: Change MPIN API
  const changePassword = async (event) => {
    event.preventDefault();
    const newErrors = {};
    if (!newMpin.trim()) {
      newErrors.newMpin = 'New MPIN is required';
    } else if (newMpin.trim().length !== 6) {
      newErrors.newMpin = 'MPIN must be 6 digits';
    }

    if (!conformNewMpin.trim()) {
      newErrors.conformNewMpin = 'Confirm MPIN is required';
    } else if (conformNewMpin.trim().length !== 6) {
      newErrors.conformNewMpin = 'Confirm MPIN must be 6 digits';
    }

    setErrors(newErrors);

    if (newMpin.trim() && conformNewMpin.trim()) {
      if (newMpin === conformNewMpin) {
        setIsSubmitting(true);
        const OPTIONS = {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ newMpin, conformNewMpin, ctopupMsisdn }),
        };

        try {
          const response = await fetch(`${Userurl}/ctopup-franchise-gui/changeMpin`, OPTIONS);
          const data = await response.json();
          setMessage(data.message);
          setIsSubmitting(false);
          if (data.status === 200 || data.status === '200') {
            setShowPopup1(true);
          } else {
            setShowPopup2(true);
          }
        } catch (error) {
          console.error('Error changing password:', error);
          setIsSubmitting(false);
          setMessage('Network error: Unable to connect to server');
          setShowPopup2(true);
        }
      } else {
        setPasswordError({
          newMpin: '',
          conformNewMpin: 'New MPIN and confirm MPIN do not match.',
        });
      }
    }
  };

  const handleCancelPopup = () => {
    window.location.href = '/';
  };

  const handleOtpChange = (e) => {
    const { value } = e.target;
    const processedValue = value.replace(/\D/g, '').slice(0, 8);
    setOtp(processedValue);
  };

  const handleClosePopup = () => {
    if (otp !== '') {
      fetchValidateOtp();
      setMessage('');
    } else {
      setMessage('OTP is required');
      setOtppop(false);
      setOtpMessage('');
    }
  };

  const handleOkPopup = () => {
    window.location.href = '/';
  };

  return (
    <div className="fmis-login-root" data-theme={theme}>
      {/* ================= Top Navigation Bar ================= */}
      <header className="fmis-login-nav">
        {/* BSNL | PYRO Logos (Border Removed & Height Matched) */}
        <div className="fmis-brand-banner">
          <img
            src={image2}
            className="fmis-bsnl-banner-logo"
            alt="BSNL Connecting Bharat"
          />
          <div className="fmis-banner-divider"></div>
          <img
            src={image3}
            className="fmis-pyro-banner-logo"
            alt="PYRO 3.0 Think Digital"
          />
        </div>

        {/* Center Header Title: Franchise Management Information System (FMIS) */}
        <div className="fmis-nav-center">
          <h1 className="fmis-nav-title">
            <span className="fmis-nav-title-navy">Franchise Management</span>{' '}
            <span className="fmis-nav-title-orange">Information System (FMIS)</span>
          </h1>
        </div>

        {/* Right Actions: Dark / Light Mode Switcher */}
        <div className="fmis-nav-actions">
          <button
            type="button"
            className="fmis-theme-toggle-btn"
            onClick={toggleTheme}
            title={theme === 'light' ? 'Switch to Dark Mode' : 'Switch to Light Mode'}
            aria-label="Toggle Theme"
          >
            <FontAwesomeIcon
              icon={theme === 'light' ? faMoon : faSun}
              className={theme === 'light' ? 'fmis-theme-icon-moon' : 'fmis-theme-icon-sun'}
            />
            <span className="fmis-theme-label">
              {theme === 'light' ? 'Dark Mode' : 'Light Mode'}
            </span>
          </button>
        </div>
      </header>

      {/* ================= Main Layout Section ================= */}
      <main className="fmis-login-main">
        <div className="fmis-login-grid">
          {/* ----- Left Showcase: Mobile Device Graphic matching Card height ----- */}
          <section className="fmis-hero-showcase">
            <div className="fmis-hero-img-wrap">
              <img
                src={image1}
                className="fmis-hero-img"
                alt="BSNL Franchise Mobile"
              />
            </div>
          </section>

          {/* ----- Right Authentication Card: Step 1 & Step 2 ----- */}
          <section className="fmis-auth-card-container">
            <div className="fmis-auth-card">
              <div className="fmis-card-top-stripe"></div>

              {/* Step 1: Find Your MPIN via Mobile Number */}
              {showCard && (
                <>
                  <div className="fmis-card-header">
                    <span className="fmis-step-badge">Step 1 of 2 &bull; Verification</span>
                    <h2 className="fmis-card-title">
                      <span className="fmis-card-title-navy">Forgot</span>{' '}
                      <span className="fmis-card-title-orange">M-PIN</span>
                    </h2>
                    <p className="fmis-card-subtitle">
                      Enter your 10-digit Franchise Mobile Number for recovery
                    </p>
                  </div>

                  {/* Error Notification Banner */}
                  {message && (
                    <div className="fmis-alert-banner" role="alert">
                      <FontAwesomeIcon icon={faExclamationTriangle} />
                      <span>{message}</span>
                    </div>
                  )}

                  <form onSubmit={handleSubmit} className="fmis-form" noValidate>
                    <div className="fmis-field-group">
                      <label htmlFor="fmis-forgot-msisdn" className="fmis-field-label">
                        <span>
                          Franchise Mobile Num <span className="fmis-required">*</span>
                        </span>
                        <span className="fmis-char-counter">
                          {ctopupMsisdn.length}/10
                        </span>
                      </label>

                      <div className="fmis-input-wrapper">
                        <FontAwesomeIcon icon={faMobileAlt} className="fmis-input-icon" />
                        <input
                          id="fmis-forgot-msisdn"
                          name="ctopupMsisdn"
                          type="text"
                          inputMode="numeric"
                          maxLength={10}
                          autoComplete="tel"
                          disabled={showPopup || isSubmitting}
                          className={`fmis-input-control ${
                            errors.ctopupMsisdn ? 'fmis-input-error' : ''
                          }`}
                          placeholder="Enter 10-digit Franchise Number"
                          value={ctopupMsisdn}
                          onChange={(e) => {
                            const val = e.target.value.replace(/\D/g, '').slice(0, 10);
                            setctopupMsisdn(val);
                            if (errors.ctopupMsisdn) {
                              setErrors((prev) => ({ ...prev, ctopupMsisdn: '' }));
                            }
                          }}
                        />
                      </div>

                      {errors.ctopupMsisdn && (
                        <p className="fmis-error-text">
                          <FontAwesomeIcon icon={faExclamationTriangle} /> {errors.ctopupMsisdn}
                        </p>
                      )}
                    </div>

                    <div className="fmis-form-actions-row">
                      <button
                        type="button"
                        className="fmis-btn-secondary"
                        onClick={handleCancelPopup}
                        disabled={showPopup || isSubmitting}
                      >
                        Cancel
                      </button>

                      <button
                        type="submit"
                        className="fmis-btn-primary"
                        disabled={showPopup || isSubmitting}
                      >
                        {isSubmitting ? (
                          <>
                            <span
                              className="spinner-border spinner-border-sm"
                              role="status"
                              aria-hidden="true"
                            ></span>
                            <span>Sending...</span>
                          </>
                        ) : (
                          <>
                            <span>Next</span>
                            <FontAwesomeIcon icon={faArrowRight} />
                          </>
                        )}
                      </button>
                    </div>

                    <Link to="/" className="fmis-back-link">
                      <FontAwesomeIcon icon={faArrowLeft} />
                      <span>Back to Login</span>
                    </Link>
                  </form>
                </>
              )}

              {/* Step 2: Reset MPIN */}
              {showCard1 && (
                <>
                  <div className="fmis-card-header">
                    <span className="fmis-step-badge">Step 2 of 2 &bull; New MPIN</span>
                    <h2 className="fmis-card-title">
                      <span className="fmis-card-title-navy">Reset Your</span>{' '}
                      <span className="fmis-card-title-orange">M-PIN</span>
                    </h2>
                    <p className="fmis-card-subtitle">
                      Enter and confirm your new 6-digit MPIN
                    </p>
                  </div>

                  {/* Password mismatch error banner */}
                  {(passwordError.conformNewMpin || message) && (
                    <div className="fmis-alert-banner" role="alert">
                      <FontAwesomeIcon icon={faExclamationTriangle} />
                      <span>{passwordError.conformNewMpin || message}</span>
                    </div>
                  )}

                  <form onSubmit={changePassword} className="fmis-form" noValidate>
                    {/* New MPIN Field */}
                    <div className="fmis-field-group">
                      <label htmlFor="fmis-new-mpin" className="fmis-field-label">
                        <span>
                          New M-PIN <span className="fmis-required">*</span>
                        </span>
                        <span className="fmis-char-counter">{newMpin.length}/6</span>
                      </label>

                      <div className="fmis-input-wrapper">
                        <FontAwesomeIcon icon={faLock} className="fmis-input-icon" />
                        <input
                          id="fmis-new-mpin"
                          name="newMpin"
                          type={showPassword ? 'text' : 'password'}
                          inputMode="numeric"
                          maxLength={6}
                          autoComplete="new-password"
                          disabled={showPopup1 || isSubmitting}
                          className={`fmis-input-control ${
                            errors.newMpin ? 'fmis-input-error' : ''
                          }`}
                          placeholder="Enter 6-digit New M-PIN"
                          value={newMpin}
                          onChange={(e) => {
                            const trimmedValue = e.target.value.replace(/\D/g, '').slice(0, 6);
                            setnewMpin(trimmedValue);
                            if (errors.newMpin) {
                              setErrors((prev) => ({ ...prev, newMpin: '' }));
                            }
                          }}
                        />
                        <button
                          type="button"
                          className="fmis-eye-btn"
                          onClick={() => setShowPassword(!showPassword)}
                          aria-label={showPassword ? 'Hide MPIN' : 'Show MPIN'}
                          tabIndex={-1}
                        >
                          <FontAwesomeIcon icon={showPassword ? faEyeSlash : faEye} />
                        </button>
                      </div>

                      {errors.newMpin && (
                        <p className="fmis-error-text">
                          <FontAwesomeIcon icon={faExclamationTriangle} /> {errors.newMpin}
                        </p>
                      )}
                    </div>

                    {/* Confirm MPIN Field */}
                    <div className="fmis-field-group">
                      <label htmlFor="fmis-confirm-mpin" className="fmis-field-label">
                        <span>
                          Confirm M-PIN <span className="fmis-required">*</span>
                        </span>
                        <span className="fmis-char-counter">{conformNewMpin.length}/6</span>
                      </label>

                      <div className="fmis-input-wrapper">
                        <FontAwesomeIcon icon={faLock} className="fmis-input-icon" />
                        <input
                          id="fmis-confirm-mpin"
                          name="conformNewMpin"
                          type="password"
                          inputMode="numeric"
                          maxLength={6}
                          autoComplete="new-password"
                          disabled={showPopup1 || isSubmitting}
                          className={`fmis-input-control ${
                            errors.conformNewMpin ? 'fmis-input-error' : ''
                          }`}
                          placeholder="Re-enter 6-digit M-PIN"
                          value={conformNewMpin}
                          onChange={(e) => {
                            const trimmedValue = e.target.value.replace(/\D/g, '').slice(0, 6);
                            setconformNewMpin(trimmedValue);
                            if (errors.conformNewMpin) {
                              setErrors((prev) => ({ ...prev, conformNewMpin: '' }));
                            }
                            if (passwordError.conformNewMpin) {
                              setPasswordError({ newMpin: '', conformNewMpin: '' });
                            }
                          }}
                        />
                      </div>

                      {errors.conformNewMpin && (
                        <p className="fmis-error-text">
                          <FontAwesomeIcon icon={faExclamationTriangle} /> {errors.conformNewMpin}
                        </p>
                      )}
                    </div>

                    <div className="fmis-form-actions-row">
                      <button
                        type="button"
                        className="fmis-btn-secondary"
                        onClick={handleCancelPopup}
                        disabled={showPopup1 || isSubmitting}
                      >
                        Cancel
                      </button>

                      <button
                        type="submit"
                        className="fmis-btn-primary"
                        disabled={showPopup1 || isSubmitting}
                      >
                        {isSubmitting ? (
                          <>
                            <span
                              className="spinner-border spinner-border-sm"
                              role="status"
                              aria-hidden="true"
                            ></span>
                            <span>Updating...</span>
                          </>
                        ) : (
                          <>
                            <span>Submit</span>
                            <FontAwesomeIcon icon={faCheckCircle} />
                          </>
                        )}
                      </button>
                    </div>

                    <Link to="/" className="fmis-back-link">
                      <FontAwesomeIcon icon={faArrowLeft} />
                      <span>Back to Login</span>
                    </Link>
                  </form>
                </>
              )}

              <div className="fmis-card-footer-note">
                <FontAwesomeIcon icon={faCheckCircle} />
                <span>Authorized Channel Partner Access &bull; Pyro SCM</span>
              </div>
            </div>
          </section>
        </div>
      </main>

      {/* ================= Bottom Footer with Half Navy / Half Orange ================= */}
      <footer className="fmis-login-footer">
        <div className="fmis-footer-content">
          <span className="fmis-footer-navy">&copy;2026 All rights reserved.</span>
          <span className="fmis-footer-divider">|</span>
          <span className="fmis-footer-orange">
            Design Developed Supported by M/S Pyro Holdings Pvt. Ltd.
          </span>
        </div>
      </footer>

      {/* ================= Two-Factor OTP Modal ================= */}
      {showPopup && (
        <div className="fmis-modal-backdrop" role="dialog" aria-modal="true">
          <div className="fmis-otp-card">
            <div className="fmis-otp-icon-wrap">
              <FontAwesomeIcon icon={faShieldAlt} />
            </div>

            <h3 className="fmis-otp-title">Enter OTP</h3>
            <p className="fmis-otp-subtitle">
              Enter OTP received for{' '}
              <span className="fmis-otp-masked-number">{maskedNumber}</span>
            </p>

            {/* OTP Input */}
            <input
              type="text"
              id="fmis-forgot-otp-input"
              className="fmis-otp-input-control"
              maxLength={8}
              autoFocus
              placeholder="Enter OTP"
              name="otp"
              value={otp}
              onChange={handleOtpChange}
            />

            {/* Error Banner */}
            {(otppop || otpmessage) && (
              <div className="fmis-otp-error-banner" role="alert">
                {otpmessage || 'Invalid OTP. Please check and re-enter.'}
              </div>
            )}

            {/* Countdown / Resend Action */}
            <div className="fmis-otp-meta-row">
              {timerActive ? (
                <div className="fmis-timer-pill">
                  <FontAwesomeIcon icon={faClock} />
                  <span>
                    Time Remaining: {Math.floor(seconds / 60)}:
                    {seconds % 60 < 10 ? `0${seconds % 60}` : seconds % 60}
                  </span>
                </div>
              ) : (
                <button type="button" className="fmis-resend-btn" onClick={ResendOtp}>
                  <FontAwesomeIcon icon={faRotateRight} />
                  <span>Resend OTP</span>
                </button>
              )}
            </div>

            {/* Action Buttons */}
            <div className="fmis-otp-actions">
              <button
                type="button"
                className="fmis-btn-secondary"
                onClick={handleCancelPopup}
              >
                Cancel
              </button>

              <button
                type="button"
                className="fmis-btn-primary"
                onClick={handleClosePopup}
              >
                Submit
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ================= Success Popup Modal (showPopup1) ================= */}
      {showPopup1 && (
        <div className="fmis-modal-backdrop" role="dialog" aria-modal="true">
          <div className="fmis-otp-card">
            <div className="fmis-modal-icon-success">
              <FontAwesomeIcon icon={faCheckCircle} />
            </div>

            <h3 className="fmis-otp-title">M-PIN Updated</h3>
            <p className="fmis-otp-subtitle" style={{ marginBottom: '1.25rem' }}>
              {message || 'Your MPIN has been updated successfully.'}
            </p>

            <button
              type="button"
              className="fmis-modal-btn-full"
              onClick={handleOkPopup}
            >
              Return to Login
            </button>
          </div>
        </div>
      )}

      {/* ================= Error Popup Modal (showPopup2) ================= */}
      {showPopup2 && (
        <div className="fmis-modal-backdrop" role="dialog" aria-modal="true">
          <div className="fmis-otp-card">
            <div className="fmis-modal-icon-error">
              <FontAwesomeIcon icon={faExclamationTriangle} />
            </div>

            <h3 className="fmis-otp-title">Action Failed</h3>
            <p className="fmis-otp-subtitle" style={{ marginBottom: '1.25rem' }}>
              {message || 'Unable to update MPIN. Please try again.'}
            </p>

            <button
              type="button"
              className="fmis-modal-btn-full"
              onClick={() => setShowPopup2(false)}
            >
              Try Again
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default Forgotpassword;