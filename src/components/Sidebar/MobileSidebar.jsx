import React, { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faHouse,
  faWrench,
  faFileInvoiceDollar,
  faWallet,
  faChartPie,
  faBatteryHalf,
  faMobileScreenButton,
  faRotate,
  faPhone,
  faSimCard,
  faArrowRightFromBracket,
  faChevronDown,
  faTimes,
} from '@fortawesome/free-solid-svg-icons';
import imageBsnl from '../Images/Bsnllogo.png';
import imagePyro from '../Images/pyrologo.png';
import imageAvatar from '../Images/profile34.webp';
import { getRouterUrl } from '../configloader';
import './MobileSidebar.css';

const MobileSidebar = ({ isOpen, onClose }) => {
  const location = useLocation();

  // Accordion state: only one menu open at a time (e.g. 'selfcare' | 'differed' | 'wallet' | 'reports' | null)
  const [openMenu, setOpenMenu] = useState(() => {
    const p = window.location.pathname;
    if (['/TransactionStatus', '/Dealerwalletstock', '/DealerMpinReset'].includes(p)) return 'selfcare';
    if (['/DifferApprovals', '/MnpApprovals', '/Frcstv', '/Simupgrade', '/Cbp', '/CAF', '/FOS'].includes(p)) return 'differed';
    if (['/StockPurchase'].includes(p)) return 'wallet';
    if (['/SalesReports', '/CommissionReports', '/StockReports'].includes(p)) return 'reports';
    return null;
  });

  // Keep dropdown open if user directly loads or navigates to an active sub-route
  useEffect(() => {
    const p = location.pathname;
    if (['/TransactionStatus', '/Dealerwalletstock', '/DealerMpinReset'].includes(p)) {
      setOpenMenu('selfcare');
    } else if (['/DifferApprovals', '/MnpApprovals', '/Frcstv', '/Simupgrade', '/Cbp', '/CAF', '/FOS'].includes(p)) {
      setOpenMenu('differed');
    } else if (['/StockPurchase'].includes(p)) {
      setOpenMenu('wallet');
    } else if (['/SalesReports', '/CommissionReports', '/StockReports'].includes(p)) {
      setOpenMenu('reports');
    }
  }, [location.pathname]);

  const toggleMenu = (name) => {
    setOpenMenu((prev) => (prev === name ? null : name));
  };

  const isSelfcareOpen = openMenu === 'selfcare';
  const isDifferopen = openMenu === 'differed';
  const isWalletOpen = openMenu === 'wallet';
  const isReportsOpen = openMenu === 'reports';

  const toggleSelfcare = () => toggleMenu('selfcare');
  const toggleDiffered = () => toggleMenu('differed');
  const toggleReports = () => toggleMenu('reports');
  const toggleWallet = () => toggleMenu('wallet');

  const firstName = localStorage.getItem('firstname') || 'Channel Partner';
  const usermsidn = localStorage.getItem('ctopupmsisdn');
  const usermsisdn1 = usermsidn ? usermsidn.replace(/"/g, '') : '';
  const [routerUrl, setRouterUrl] = useState('');

  useEffect(() => {
    const fetchRouterUrl = async () => {
      try {
        const url = await getRouterUrl();
        setRouterUrl(url);
      } catch (error) {
        console.error('Error fetching base URL:', error);
      }
    };

    fetchRouterUrl();
  }, []);

  const handleLinkClick = () => {
    if (onClose) onClose();
  };

  const Logout = async () => {
    const OPTIONS = {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ctopupmsisdn: usermsisdn1 }),
    };

    try {
      const response = await fetch(
        `${routerUrl}/ctopup-franchise-gui/franchiseLogout?ctopupmsisdn=${usermsisdn1}`,
        OPTIONS
      );
      const data = await response.json();

      if (data.status === 200) {
        const savedMsisdn = localStorage.getItem('savedMsisdn');
        const savedMpin = localStorage.getItem('savedMpin');

        localStorage.clear();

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

  const isActive = (path) => location.pathname === path;

  return (
    <>
      {/* Dark backdrop overlay */}
      <div
        className={`fmis-mobile-backdrop ${isOpen ? 'open' : ''}`}
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Sliding Drawer Container */}
      <div
        className={`fmis-mobile-drawer ${isOpen ? 'open' : ''}`}
        role="dialog"
        aria-label="Navigation drawer"
      >
        {/* Drawer Header */}
        <div className="fmis-drawer-header">
          <div className="fmis-drawer-brand">
            <img
              src={imageBsnl}
              className="fmis-drawer-logo-bsnl"
              alt="BSNL"
            />
            <div className="fmis-drawer-brand-divider" />
            <img
              src={imagePyro}
              className="fmis-drawer-logo-pyro"
              alt="Pyro"
            />
          </div>

          <button
            type="button"
            className="fmis-drawer-close-btn"
            onClick={onClose}
            aria-label="Close menu"
          >
            <FontAwesomeIcon icon={faTimes} />
          </button>
        </div>

        {/* User Details Strip */}
        <div className="fmis-drawer-user-strip">
          <img
            src={imageAvatar}
            className="fmis-drawer-user-avatar"
            alt="User Avatar"
          />
          <div className="fmis-drawer-user-info">
            <span className="fmis-drawer-user-name">{firstName}</span>
            {usermsisdn1 && (
              <span className="fmis-drawer-user-badge">{usermsisdn1}</span>
            )}
          </div>
        </div>

        {/* Navigation List */}
        <div className="fmis-drawer-nav-wrap">
          <ul className="fmis-drawer-nav">
            {/* Category: Overview */}
            <li className="fmis-drawer-category">Overview</li>

            <li className="fmis-drawer-item">
              <Link
                to="/Dashboard"
                className={`fmis-drawer-link ${isActive('/Dashboard') || isActive('/') ? 'active' : ''}`}
                onClick={handleLinkClick}
              >
                <span className="fmis-drawer-link-content">
                  <span className="fmis-drawer-icon-badge indigo">
                    <FontAwesomeIcon icon={faHouse} />
                  </span>
                  <span>Dashboard</span>
                </span>
              </Link>
            </li>

            {/* Category: Operations */}
            <li className="fmis-drawer-category">Operations &amp; Approvals</li>

            {/* Self Care */}
            <li className="fmis-drawer-item">
              <button
                type="button"
                className="fmis-drawer-trigger"
                onClick={toggleSelfcare}
              >
                <span className="fmis-drawer-trigger-content">
                  <span className="fmis-drawer-icon-badge teal">
                    <FontAwesomeIcon icon={faWrench} />
                  </span>
                  <span>Self Care</span>
                </span>
                <FontAwesomeIcon
                  icon={faChevronDown}
                  className={`fmis-drawer-arrow ${isSelfcareOpen ? 'open' : ''}`}
                />
              </button>

              {isSelfcareOpen && (
                <ul className="fmis-drawer-submenu">
                  <li>
                    <Link
                      to="/TransactionStatus"
                      className={`fmis-drawer-sublink ${isActive('/TransactionStatus') ? 'active' : ''}`}
                      onClick={handleLinkClick}
                    >
                      Transaction Status
                    </Link>
                  </li>
                  <li>
                    <Link
                      to="/Dealerwalletstock"
                      className={`fmis-drawer-sublink ${isActive('/Dealerwalletstock') ? 'active' : ''}`}
                      onClick={handleLinkClick}
                    >
                      Dealer Wallet Stock
                    </Link>
                  </li>
                  <li>
                    <Link
                      to="/DealerMpinReset"
                      className={`fmis-drawer-sublink ${isActive('/DealerMpinReset') ? 'active' : ''}`}
                      onClick={handleLinkClick}
                    >
                      Dealer MPIN Reset
                    </Link>
                  </li>
                </ul>
              )}
            </li>

            {/* Invoice Generation / Deferred */}
            <li className="fmis-drawer-item">
              <button
                type="button"
                className="fmis-drawer-trigger"
                onClick={toggleDiffered}
              >
                <span className="fmis-drawer-trigger-content">
                  <span className="fmis-drawer-icon-badge violet">
                    <FontAwesomeIcon icon={faFileInvoiceDollar} />
                  </span>
                  <span>Invoice Generation</span>
                </span>
                <FontAwesomeIcon
                  icon={faChevronDown}
                  className={`fmis-drawer-arrow ${isDifferopen ? 'open' : ''}`}
                />
              </button>

              {isDifferopen && (
                <ul className="fmis-drawer-submenu">
                  <li>
                    <Link
                      to="/DifferApprovals"
                      className={`fmis-drawer-sublink ${isActive('/DifferApprovals') ? 'active' : ''}`}
                      onClick={handleLinkClick}
                    >
                      Deferred Approvals
                    </Link>
                  </li>
                  <li>
                    <Link
                      to="/MnpApprovals"
                      className={`fmis-drawer-sublink ${isActive('/MnpApprovals') ? 'active' : ''}`}
                      onClick={handleLinkClick}
                    >
                      MNP Approvals
                    </Link>
                  </li>
                  <li>
                    <Link
                      to="/Frcstv"
                      className={`fmis-drawer-sublink ${isActive('/Frcstv') ? 'active' : ''}`}
                      onClick={handleLinkClick}
                    >
                      FRC/STV Approvals
                    </Link>
                  </li>
                  <li>
                    <Link
                      to="/Simupgrade"
                      className={`fmis-drawer-sublink ${isActive('/Simupgrade') ? 'active' : ''}`}
                      onClick={handleLinkClick}
                    >
                      SIM Upgrade
                    </Link>
                  </li>
                  <li>
                    <Link
                      to="/Cbp"
                      className={`fmis-drawer-sublink ${isActive('/Cbp') ? 'active' : ''}`}
                      onClick={handleLinkClick}
                    >
                      CBP
                    </Link>
                  </li>
                  <li>
                    <Link
                      to="/CAF"
                      className={`fmis-drawer-sublink ${isActive('/CAF') ? 'active' : ''}`}
                      onClick={handleLinkClick}
                    >
                      CAF
                    </Link>
                  </li>
                  <li>
                    <Link
                      to="/FOS"
                      className={`fmis-drawer-sublink ${isActive('/FOS') ? 'active' : ''}`}
                      onClick={handleLinkClick}
                    >
                      FOS
                    </Link>
                  </li>
                </ul>
              )}
            </li>

            {/* Category: Finance & Reports */}
            <li className="fmis-drawer-category">Finance &amp; Reports</li>

            {/* Wallet */}
            <li className="fmis-drawer-item">
              <button
                type="button"
                className="fmis-drawer-trigger"
                onClick={toggleWallet}
              >
                <span className="fmis-drawer-trigger-content">
                  <span className="fmis-drawer-icon-badge amber">
                    <FontAwesomeIcon icon={faWallet} />
                  </span>
                  <span>Wallet</span>
                </span>
                <FontAwesomeIcon
                  icon={faChevronDown}
                  className={`fmis-drawer-arrow ${isWalletOpen ? 'open' : ''}`}
                />
              </button>

              {isWalletOpen && (
                <ul className="fmis-drawer-submenu">
                  <li>
                    <Link
                      to="/StockPurchase"
                      className={`fmis-drawer-sublink ${isActive('/StockPurchase') ? 'active' : ''}`}
                      onClick={handleLinkClick}
                    >
                      Stock Purchase
                    </Link>
                  </li>
                </ul>
              )}
            </li>

            {/* Reports */}
            <li className="fmis-drawer-item">
              <button
                type="button"
                className="fmis-drawer-trigger"
                onClick={toggleReports}
              >
                <span className="fmis-drawer-trigger-content">
                  <span className="fmis-drawer-icon-badge orange">
                    <FontAwesomeIcon icon={faChartPie} />
                  </span>
                  <span>Reports</span>
                </span>
                <FontAwesomeIcon
                  icon={faChevronDown}
                  className={`fmis-drawer-arrow ${isReportsOpen ? 'open' : ''}`}
                />
              </button>

              {isReportsOpen && (
                <ul className="fmis-drawer-submenu">
                  <li>
                    <Link
                      to="/SalesReports"
                      className={`fmis-drawer-sublink ${isActive('/SalesReports') ? 'active' : ''}`}
                      onClick={handleLinkClick}
                    >
                      Sales Reports
                    </Link>
                  </li>
                  <li>
                    <Link
                      to="/CommissionReports"
                      className={`fmis-drawer-sublink ${isActive('/CommissionReports') ? 'active' : ''}`}
                      onClick={handleLinkClick}
                    >
                      Commission Reports
                    </Link>
                  </li>
                  <li>
                    <Link
                      to="/StockReports"
                      className={`fmis-drawer-sublink ${isActive('/StockReports') ? 'active' : ''}`}
                      onClick={handleLinkClick}
                    >
                      Stock Reports
                    </Link>
                  </li>
                </ul>
              )}
            </li>

            {/* Low Balance Report */}
            <li className="fmis-drawer-item">
              <Link
                to="/LowBalanceReport"
                className={`fmis-drawer-link ${isActive('/LowBalanceReport') ? 'active' : ''}`}
                onClick={handleLinkClick}
              >
                <span className="fmis-drawer-link-content">
                  <span className="fmis-drawer-icon-badge amber">
                    <FontAwesomeIcon icon={faBatteryHalf} />
                  </span>
                  <span>Low Balance Report</span>
                </span>
              </Link>
            </li>

            {/* Category: Services & Sales */}
            <li className="fmis-drawer-category">Services &amp; Sales</li>

            {/* Recharge */}
            <li className="fmis-drawer-item">
              <Link
                to="/Recharge"
                className={`fmis-drawer-link ${isActive('/Recharge') ? 'active' : ''}`}
                onClick={handleLinkClick}
              >
                <span className="fmis-drawer-link-content">
                  <span className="fmis-drawer-icon-badge emerald">
                    <FontAwesomeIcon icon={faMobileScreenButton} />
                  </span>
                  <span>Recharge</span>
                </span>
              </Link>
            </li>

            {/* Register Auto Refill */}
            <li className="fmis-drawer-item">
              <Link
                to="/RegisterAutoRefill"
                className={`fmis-drawer-link ${isActive('/RegisterAutoRefill') ? 'active' : ''}`}
                onClick={handleLinkClick}
              >
                <span className="fmis-drawer-link-content">
                  <span className="fmis-drawer-icon-badge rose">
                    <FontAwesomeIcon icon={faRotate} />
                  </span>
                  <span>Register Auto Refill</span>
                </span>
              </Link>
            </li>

            {/* Choose Your Number */}
            <li className="fmis-drawer-item">
              <Link
                to="/Choosenum"
                className={`fmis-drawer-link ${isActive('/Choosenum') ? 'active' : ''}`}
                onClick={handleLinkClick}
              >
                <span className="fmis-drawer-link-content">
                  <span className="fmis-drawer-icon-badge purple">
                    <FontAwesomeIcon icon={faPhone} />
                  </span>
                  <span>Choose Your Number</span>
                </span>
              </Link>
            </li>

            {/* SIM Request Info */}
            <li className="fmis-drawer-item">
              <Link
                to="/SimRequestInfo"
                className={`fmis-drawer-link ${isActive('/SimRequestInfo') ? 'active' : ''}`}
                onClick={handleLinkClick}
              >
                <span className="fmis-drawer-link-content">
                  <span className="fmis-drawer-icon-badge sky">
                    <FontAwesomeIcon icon={faSimCard} />
                  </span>
                  <span>SIM Request Info</span>
                </span>
              </Link>
            </li>
          </ul>
        </div>

        {/* Drawer Footer Logout */}
        <div className="fmis-drawer-footer">
          <button
            type="button"
            className="fmis-drawer-logout-btn"
            onClick={Logout}
          >
            <FontAwesomeIcon icon={faArrowRightFromBracket} />
            <span>Logout</span>
          </button>
        </div>
      </div>
    </>
  );
};

export default MobileSidebar;
