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

// Import modern scoped stylesheet
import './CtopupLoginModern.css';
// Keep existing utility CSS classes intact
import './CtopupLogin.css';

const Ctopuplogin = () => {
  const [showPassword, setShowPassword] = useState(false);
  const [message, setMessage] = useState('');
  const [rememberMe, setRememberMe] = useState(false);
  const [otp, setOtp] = useState('');
  const [msisdn, setMsisdn] = useState('');
  const [showPopup, setShowPopup] = useState(false);
  const [otppop, setOtppop] = useState(false);
  const [showPopup1, setShowPopup1] = useState(false);
  const [error, setError] = useState('');
  const [otpmessage, setOtpMessage] = useState('');

  // Theme Mode State (Default: 'light' as requested)
  const [theme, setTheme] = useState(() => {
    return localStorage.getItem('fmis_theme') || 'light';
  });

  const toggleTheme = () => {
    const nextTheme = theme === 'light' ? 'dark' : 'light';
    setTheme(nextTheme);
    localStorage.setItem('fmis_theme', nextTheme);
  };

  const [errors, setErrors] = useState({});
  const [timerActive, setTimerActive] = useState(false);
  const [seconds, setSeconds] = useState(60);
  const [data, setData] = useState({
    ctopup_msisdn: '',
    mpin: '',
  });

  const [routerUrl, setRouterUrl] = useState('');
  const [dbUrl, setDbUrl] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Fetch Base URLs
  useEffect(() => {
    const fetchRouterUrl = async () => {
      try {
        const url = await getRouterUrl();
        const dbUrlRes = await getDburl();
        setRouterUrl(url);
        setDbUrl(dbUrlRes);
      } catch (err) {
        console.error('Error fetching base URL:', err);
      }
    };

    fetchRouterUrl();
  }, []);

  // Load Saved Remember Me Credentials
  useEffect(() => {
    const savedMsisdn = localStorage.getItem('savedMsisdn');
    const savedMpin = localStorage.getItem('savedMpin');

    if (savedMsisdn) {
      setData((prev) => ({
        ...prev,
        ctopup_msisdn: savedMsisdn.replace(/"/g, ''),
        ...(savedMpin ? { mpin: savedMpin.replace(/"/g, '') } : {}),
      }));
      setRememberMe(true);
    }
  }, []);

  // OTP Countdown Timer
  useEffect(() => {
    let timerId;
    if (timerActive && seconds > 0) {
      timerId = setInterval(() => {
        setSeconds((prevSeconds) => prevSeconds - 1);
      }, 1000);
    } else if (seconds === 0) {
      setTimerActive(false);
    }
    return () => clearInterval(timerId);
  }, [timerActive, seconds]);

  const ResendOtp = () => {
    setTimerActive(true);
    setSeconds(60);
    fetchSendOtp();
    setOtpMessage('');
    setOtppop(false);
  };

  const handleOtpChange = (e) => {
    const { value } = e.target;
    setOtp(value.replace(/\D/g, ''));
  };

  const handleClosePopup = async () => {
    if (otp !== '') {
      fetchValidateOtp();
      setMessage('');
    } else {
      setMessage('OTP is required');
      setOtpMessage('');
    }
  };

  const handleCancelPopup = () => {
    setOtp('');
    localStorage.setItem('login_response', false);
    setShowPopup(false);
    setMessage('');
    window.location.reload();
  };

  const onchange = (event) => {
    const { name, value } = event.target;
    const isNumber = /^[0-9]*$/.test(value);

    if (isNumber) {
      setMsisdn(value);
      setData((prevData) => ({
        ...prevData,
        [name]: value,
      }));

      setErrors((prevErrors) => ({
        ...prevErrors,
        [name]: value.trim() ? '' : 'Franchise Mobile Number is required',
      }));
    } else {
      setErrors((prevErrors) => ({
        ...prevErrors,
        [name]: 'Only numeric values are allowed',
      }));
    }
  };

  const onchange1 = (event) => {
    const { name, value } = event.target;
    const isNumber = /^[0-9]*$/.test(value);

    if (isNumber) {
      setData((prevData) => ({
        ...prevData,
        [name]: value,
      }));

      setErrors((prevErrors) => ({
        ...prevErrors,
        [name]: value.trim() ? '' : 'MPIN is required',
      }));
    } else {
      setErrors((prevErrors) => ({
        ...prevErrors,
        [name]: 'Only numeric values are allowed',
      }));
    }
  };

  // Send OTP
  const fetchSendOtp = async () => {
    const df1 = localStorage.getItem('ctopupmsisdn');
    const cleanedPhoneNumber = df1 ? df1.replace(/"/g, '') : '';

    const OPTIONS = {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        msisdn: cleanedPhoneNumber,
        operation: '10069',
        topic: 'Fmis_gui_Login',
      }),
    };

    try {
      const response = await fetch(`${dbUrl}/masterdata-db-api/sendOtp`, OPTIONS);
      const resData = await response.json();

      if (resData.status === 200 || resData.status === '200') {
        setShowPopup(true);
        setTimerActive(true);
      } else {
        setOtp('');
        setShowPopup1(false);
      }
    } catch (err) {
      console.error('Error sending OTP:', err);
    }
  };

  // Validate OTP
  const fetchValidateOtp = async () => {
    const df = localStorage.getItem('ctopupmsisdn');
    const cleanedPhoneNumber = df ? df.replace(/"/g, '') : '';

    const OPTIONS = {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
    };

    try {
      const response = await fetch(
        `${dbUrl}/masterdata-db-api/validateOtp?otp=${otp}&operation=10069&msisdn=${cleanedPhoneNumber}`,
        OPTIONS
      );
      const resData = await response.json();

      setOtpMessage(resData.message);
      if (resData.status === 200 || resData.status === '200') {
        localStorage.setItem('isLoggedIn', 'true');
        window.location.href = '/Dashboard';
        setShowPopup1(false);
        setOtpMessage('');
      } else {
        setOtp('');
        setOtppop(true);
        setOtpMessage(resData.message);
      }
    } catch (err) {
      console.error('Error validating OTP:', err);
    }
  };

  // Submit Handler
  const submitHandler = async (event) => {
    event.preventDefault();

    const isEmpty = Object.values(data).some((value) => value.trim() === '');
    if (isEmpty) {
      const newErrors = {};
      for (const key in data) {
        if (data[key].trim() === '') {
          newErrors[key] = `${key === 'ctopup_msisdn' ? 'Franchise Number' : 'MPIN'} is required`;
        }
      }
      setErrors(newErrors);
      return;
    }

    const loginRequest = {
      ctopup_msisdn: data.ctopup_msisdn,
      mpin: data.mpin,
    };

    const OPTIONS = {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(loginRequest),
    };

    if (data.ctopup_msisdn !== '' && data.mpin !== '') {
      setIsSubmitting(true);
      try {
        const response = await fetch(
          `${routerUrl}/ctopup-franchise-gui/franchiseLogin`,
          OPTIONS
        );
        const userInfo = await response.json();
        setError(userInfo.message);

        if (userInfo.status === 200 || userInfo.status === '200') {
          // Remember Me functionality
          if (rememberMe) {
            localStorage.setItem('savedMsisdn', data.ctopup_msisdn);
            localStorage.setItem('savedMpin', data.mpin);
          } else {
            localStorage.removeItem('savedMsisdn');
            localStorage.removeItem('savedMpin');
          }

          // Store User Info
          localStorage.setItem('userInfo', JSON.stringify(userInfo));
          localStorage.setItem('ctopupmsisdn', JSON.stringify(userInfo.data.ctopup_msisdn));
          localStorage.setItem('ctopupbalance', JSON.stringify(userInfo.data.ctopup_balance));
          localStorage.setItem('cbpbalance', JSON.stringify(userInfo.data.cbp_balance));
          localStorage.setItem('category', userInfo.data.category);
          localStorage.setItem('firstname', userInfo.data.first_name);
          localStorage.setItem('circleId', userInfo.data.circleId);
          localStorage.setItem('login_response', userInfo.data.login_response);

          fetchSendOtp();
        } else {
          setError(userInfo.message || 'Invalid Mobile Number or MPIN');
          setShowPopup1(true);
          setTimeout(() => {
            setShowPopup1(false);
          }, 3500);
        }
      } catch (err) {
        console.error('Login error:', err);
        setError('Network error: Unable to connect to server');
        setShowPopup1(true);
        setTimeout(() => {
          setShowPopup1(false);
        }, 3500);
      } finally {
        setIsSubmitting(false);
      }
    }
  };

  // Masked Number for OTP Display
  let maskedNumber = '******';
  const rawMsisdn = msisdn || data.ctopup_msisdn;
  if (rawMsisdn) {
    const cleaned = rawMsisdn.replace(/"/g, '');
    if (cleaned.length >= 4) {
      maskedNumber = '******' + cleaned.slice(-4);
    }
  }

  return (
    <div className="fmis-login-root" data-theme={theme}>
      {/* ================= Top Navigation Bar ================= */}
      <header className="fmis-login-nav">
        {/* Exact BSNL | PYRO 3.0 Logo Banner matching screenshot */}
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

        {/* Middle Header Text: Franchise Management Information System (FMIS) */}
        <div className="fmis-nav-center">
          <h1 className="fmis-nav-title">
            <span className="fmis-nav-title-navy">Franchise Management</span>{' '}
            <span className="fmis-nav-title-orange">Information System (FMIS)</span>
          </h1>
        </div>

        {/* Right Actions: Theme Toggle */}
        <div className="fmis-nav-actions">
          {/* Dark / Light Mode Switcher */}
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

      {/* ================= Main Layout Section (Matching Height & No-Scroll) ================= */}
      <main className="fmis-login-main">
        <div className="fmis-login-grid">
          {/* ----- Left Showcase: Mobile Device Graphic matching Login Card height ----- */}
          <section className="fmis-hero-showcase">
            <div className="fmis-hero-img-wrap">
              <img
                src={image1}
                className="fmis-hero-img"
                alt="BSNL Franchise Mobile"
              />
            </div>
          </section>

          {/* ----- Right Authentication Card matching Mobile Image height ----- */}
          <section className="fmis-auth-card-container">
            <div className="fmis-auth-card">
              <div className="fmis-card-top-stripe"></div>

              <div className="fmis-card-header">
                <h2 className="fmis-card-title">
                  <span className="fmis-card-welcome">Welcome To</span>
                  <span className="fmis-card-title-navy">Franchise Management</span>{' '}
                  <span className="fmis-card-title-orange">Information System (FMIS)</span>
                </h2>
                <p className="fmis-card-subtitle">
                  Enter your 10-digit mobile number and 6-digit MPIN
                </p>
              </div>

              {/* Login Error Notification Banner */}
              {showPopup1 && (
                <div className="fmis-alert-banner" role="alert">
                  <FontAwesomeIcon icon={faExclamationTriangle} />
                  <span>{error || 'Invalid credentials. Please verify details.'}</span>
                </div>
              )}

              {/* Form */}
              <form onSubmit={submitHandler} className="fmis-form" noValidate>
                {/* Field 1: Franchise Mobile Number */}
                <div className="fmis-field-group">
                  <label htmlFor="ctopup_msisdn" className="fmis-field-label">
                    <span>
                      Franchise Mobile Num <span className="fmis-required">*</span>
                    </span>
                    <span className="fmis-char-counter">
                      {data.ctopup_msisdn.length}/10
                    </span>
                  </label>

                  <div className="fmis-input-wrapper">
                    <FontAwesomeIcon icon={faMobileAlt} className="fmis-input-icon" />
                    <input
                      id="ctopup_msisdn"
                      name="ctopup_msisdn"
                      type="text"
                      inputMode="numeric"
                      maxLength={10}
                      autoComplete="username"
                      disabled={showPopup || isSubmitting}
                      className={`fmis-input-control ${
                        errors.ctopup_msisdn ? 'fmis-input-error' : ''
                      }`}
                      placeholder="Enter the 10 digit mobile number"
                      value={data.ctopup_msisdn}
                      onChange={onchange}
                    />
                  </div>

                  {errors.ctopup_msisdn && (
                    <p className="fmis-error-text">
                      <FontAwesomeIcon icon={faExclamationTriangle} /> {errors.ctopup_msisdn}
                    </p>
                  )}
                </div>

                {/* Field 2: MPIN */}
                <div className="fmis-field-group">
                  <label htmlFor="mpin" className="fmis-field-label">
                    <span>
                      MPIN <span className="fmis-required">*</span>
                    </span>
                    <span className="fmis-char-counter">{data.mpin.length}/6</span>
                  </label>

                  <div className="fmis-input-wrapper">
                    <FontAwesomeIcon icon={faLock} className="fmis-input-icon" />
                    <input
                      id="mpin"
                      name="mpin"
                      type={showPassword ? 'text' : 'password'}
                      inputMode="numeric"
                      maxLength={6}
                      autoComplete="current-password"
                      disabled={showPopup || isSubmitting}
                      className={`fmis-input-control ${errors.mpin ? 'fmis-input-error' : ''}`}
                      placeholder="Enter the 6 digit MPIN"
                      value={data.mpin}
                      onChange={onchange1}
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

                  {errors.mpin && (
                    <p className="fmis-error-text">
                      <FontAwesomeIcon icon={faExclamationTriangle} /> {errors.mpin}
                    </p>
                  )}
                </div>

                {/* Options: Remember Me & Forgot Password */}
                <div className="fmis-options-row">
                  <label className="fmis-checkbox-label">
                    <input
                      type="checkbox"
                      className="fmis-custom-checkbox"
                      checked={rememberMe}
                      onChange={(e) => setRememberMe(e.target.checked)}
                    />
                    <span>Remember me</span>
                  </label>

                  <Link to="/ForgotPassword" className="fmis-forgot-link">
                    Forgot M-PIN?
                  </Link>
                </div>

                {/* Submit Action */}
                <button
                  type="submit"
                  id="fmis-login-submit-btn"
                  className="fmis-submit-btn"
                  disabled={showPopup || isSubmitting}
                >
                  {isSubmitting ? (
                    <>
                      <span
                        className="spinner-border spinner-border-sm"
                        role="status"
                        aria-hidden="true"
                      ></span>
                      <span>Logging in...</span>
                    </>
                  ) : (
                    <>
                      <span>Login</span>
                      <FontAwesomeIcon icon={faArrowRight} />
                    </>
                  )}
                </button>
              </form>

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
              id="fmis-otp-input"
              className="fmis-otp-input-control"
              maxLength={8}
              autoFocus
              placeholder="Enter OTP"
              name="otp"
              value={otp}
              onChange={handleOtpChange}
            />

            {/* Error Banners */}
            {(otppop || message) && (
              <div className="fmis-otp-error-banner" role="alert">
                {otpmessage || message}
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
    </div>
  );
};

export default Ctopuplogin;
