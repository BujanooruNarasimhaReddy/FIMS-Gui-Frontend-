import React, { useState, useEffect, useRef } from 'react';
import { useLocation, Link } from 'react-router-dom';
import image1 from '../Images/profile34.webp';
import imageBsnl from '../Images/Bsnllogo.png';
import imagePyro from '../Images/pyrologo.png';
import './Header.css';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faCaretDown,
  faLock,
  faSignOutAlt,
  faBars,
  faUserShield,
  faMoon,
  faSun,
} from '@fortawesome/free-solid-svg-icons';
import { getRouterUrl, getWalleturl } from '../configloader';

function Header({
  toggleSidebar,
  isSidebarOpen,
  theme: propTheme,
  toggleTheme: propToggleTheme,
}) {
  const location = useLocation();
  const [isDropdownVisible, setDropdownVisible] = useState(false);
  const dropdownRef = useRef(null);
  const profileTriggerRef = useRef(null);
  const INACTIVITY_TIME = 5 * 60 * 1000; // 5 minutes
  const firstName = localStorage.getItem('firstname') || 'Channel Partner';
  const usermsidn = localStorage.getItem('ctopupmsisdn')?.replace(/"/g, '') || '';
  let logoutTimer;

  // Internal theme fallback if not provided via props
  const [internalTheme, setInternalTheme] = useState(() => {
    return localStorage.getItem('fmis_theme') || 'light';
  });

  const theme = propTheme !== undefined ? propTheme : internalTheme;

  const handleToggleTheme = () => {
    if (propToggleTheme) {
      propToggleTheme();
    } else {
      const next = internalTheme === 'light' ? 'dark' : 'light';
      setInternalTheme(next);
      localStorage.setItem('fmis_theme', next);
      document.documentElement.setAttribute('data-theme', next);
    }
  };

  const [WalletUrl, setWalletUrl] = useState('');
  const [routerUrl, setRouterUrl] = useState('');

  // Auto-logout after inactivity
  useEffect(() => {
    resetTimer();

    const events = ['mousemove', 'keypress', 'scroll', 'click'];
    events.forEach((event) => window.addEventListener(event, resetTimer));

    return () => {
      clearTimeout(logoutTimer);
      events.forEach((event) => window.removeEventListener(event, resetTimer));
    };
  }, []);

  useEffect(() => {
    const fetchRouterUrl = async () => {
      try {
        const wallet = await getWalleturl();
        const router = await getRouterUrl();
        setWalletUrl(wallet);
        setRouterUrl(router);
      } catch (error) {
        console.error('Error fetching base URL:', error);
      }
    };

    fetchRouterUrl();
  }, [WalletUrl]);

  const resetTimer = () => {
    clearTimeout(logoutTimer);
    logoutTimer = setTimeout(() => {
      handleLogout();
    }, INACTIVITY_TIME);
  };

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target) &&
        profileTriggerRef.current &&
        !profileTriggerRef.current.contains(event.target)
      ) {
        setDropdownVisible(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  const toggleDropdown = () => {
    setDropdownVisible((prev) => !prev);
  };

  const handleLogout = async () => {
    const OPTIONS = {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ctopupmsisdn: usermsidn }),
    };

    try {
      const response = await fetch(
        `${routerUrl}/ctopup-franchise-gui/franchiseLogout?ctopupmsisdn=${usermsidn}`,
        OPTIONS
      );
      const data = await response.json();

      if (data.status === 200) {
        // 🔑 Preserve Remember Me values before clearing
        const savedMsisdn = localStorage.getItem('savedMsisdn');
        const savedMpin = localStorage.getItem('savedMpin');

        // Clear all session/local storage
        localStorage.clear();

        // Restore Remember Me values if they exist
        if (savedMsisdn) localStorage.setItem('savedMsisdn', savedMsisdn);
        if (savedMpin) localStorage.setItem('savedMpin', savedMpin);

        window.location.href = '/';
      } else {
        console.error('Logout failed: User not found');
      }
    } catch (error) {
      console.error('Error during logout:', error);
    }
  };

  return (
    <header className="fmis-app-header">
      <div className="fmis-hdr-inner">
        {/* Left: Mobile Toggle & Brand Logos */}
        <div className="fmis-hdr-left">
          {toggleSidebar && (
            <button
              type="button"
              className="fmis-hdr-menu-btn"
              onClick={toggleSidebar}
              aria-label="Toggle navigation menu"
              title="Toggle Menu"
            >
              <FontAwesomeIcon icon={faBars} />
            </button>
          )}

          <div className="fmis-hdr-brand">
            <img
              src={imageBsnl}
              className="fmis-hdr-logo-bsnl"
              alt="BSNL Connecting Bharat"
            />
            <div className="fmis-hdr-brand-divider"></div>
            <img
              src={imagePyro}
              className="fmis-hdr-logo-pyro"
              alt="PYRO 3.0 Think Digital"
            />
          </div>
        </div>

        {/* Center: Dual-color Application Header Title (Responsive across Mobile, Tablet, Laptop, Desktop) */}
        <div className="fmis-hdr-center">
          <h1 className="fmis-hdr-title">
            <span className="fmis-hdr-title-desktop">
              <span className="fmis-hdr-title-navy">Franchise Management</span>{' '}
              <span className="fmis-hdr-title-orange">
                Information System (FMIS)
              </span>
            </span>
            <span className="fmis-hdr-title-tablet">
              <span className="fmis-hdr-title-navy">Franchise Management</span>{' '}
              <span className="fmis-hdr-title-orange">(FMIS)</span>
            </span>
            <span className="fmis-hdr-title-mobile">
              <span className="fmis-hdr-title-navy">FMIS</span>{' '}
              <span className="fmis-hdr-title-orange">Portal</span>
            </span>
          </h1>
        </div>

        {/* Right: Theme Toggle Switcher & Profile Chip */}
        <div className="fmis-hdr-right">
          {/* Dark / Light Mode Switcher */}
          <button
            type="button"
            className="fmis-hdr-theme-btn"
            onClick={handleToggleTheme}
            title={theme === 'light' ? 'Switch to Dark Mode' : 'Switch to Light Mode'}
            aria-label="Toggle Theme"
          >
            <FontAwesomeIcon
              icon={theme === 'light' ? faMoon : faSun}
              className={theme === 'light' ? 'fmis-theme-icon-moon' : 'fmis-theme-icon-sun'}
            />
            <span className="fmis-hdr-theme-label">
              {theme === 'light' ? 'Dark Mode' : 'Light Mode'}
            </span>
          </button>

          {/* User Profile Chip */}
          <div
            className="fmis-profile-trigger"
            onClick={toggleDropdown}
            ref={profileTriggerRef}
            role="button"
            tabIndex={0}
            title={`${firstName} - Profile Options`}
          >
            <div className="fmis-profile-avatar-wrap">
              <img
                src={image1}
                className="fmis-profile-avatar"
                alt="User Profile"
              />
              <span className="fmis-profile-status-dot"></span>
            </div>

            <div className="fmis-profile-info">
              <span className="fmis-profile-name">{firstName}</span>
              <FontAwesomeIcon
                icon={faCaretDown}
                className={`fmis-profile-caret ${isDropdownVisible ? 'open' : ''}`}
              />
            </div>
          </div>

          {/* Profile Dropdown Menu */}
          {isDropdownVisible && (
            <div
              className="fmis-profile-dropdown"
              ref={dropdownRef}
              role="menu"
            >
              <div className="fmis-dropdown-header">
                <div className="fmis-dropdown-user-name">{firstName}</div>
                {usermsidn && (
                  <span className="fmis-dropdown-msisdn-pill">
                    <FontAwesomeIcon icon={faUserShield} className="me-1" />
                    {usermsidn}
                  </span>
                )}
              </div>

              <ul className="fmis-dropdown-list">
                <li>
                  <Link
                    to="/Changempin"
                    className="fmis-dropdown-item"
                    onClick={() => setDropdownVisible(false)}
                  >
                    <FontAwesomeIcon
                      icon={faLock}
                      className="fmis-dropdown-icon"
                    />
                    <span>Change MPIN</span>
                  </Link>
                </li>
                <li>
                  <button
                    type="button"
                    className="fmis-dropdown-item logout"
                    onClick={handleLogout}
                  >
                    <FontAwesomeIcon
                      icon={faSignOutAlt}
                      className="fmis-dropdown-icon"
                    />
                    <span>Logout</span>
                  </button>
                </li>
              </ul>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}

export default Header;
