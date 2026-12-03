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
} from '@fortawesome/free-solid-svg-icons';
import { getRouterUrl } from '../configloader';
import './Sidebar.css';

const Sidebar = () => {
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
    <aside className="fmis-sidebar-container">
      <ul className="fmis-sidebar-nav">
        {/* ================= 1. OVERVIEW ================= */}
        <li className="fmis-sidebar-category">Overview</li>

        <li className="fmis-sidebar-item">
          <Link
            to="/Dashboard"
            className={`fmis-sidebar-link ${isActive('/Dashboard') || isActive('/') ? 'active' : ''}`}
          >
            <span className="fmis-sidebar-link-content">
              <span className="fmis-sidebar-icon-badge indigo">
                <FontAwesomeIcon icon={faHouse} />
              </span>
              <span className="fmis-sidebar-label">Dashboard</span>
            </span>
          </Link>
        </li>

        {/* ================= 2. OPERATIONS & APPROVALS ================= */}
        <li className="fmis-sidebar-category">Operations &amp; Approvals</li>

        {/* Self Care (Accordion) */}
        <li className="fmis-sidebar-item">
          <button
            type="button"
            className="fmis-sidebar-trigger"
            onClick={toggleSelfcare}
            aria-expanded={isSelfcareOpen}
          >
            <span className="fmis-sidebar-trigger-content">
              <span className="fmis-sidebar-icon-badge teal">
                <FontAwesomeIcon icon={faWrench} />
              </span>
              <span className="fmis-sidebar-label">Self Care</span>
            </span>
            <FontAwesomeIcon
              icon={faChevronDown}
              className={`fmis-sidebar-arrow ${isSelfcareOpen ? 'open' : ''}`}
            />
          </button>

          {isSelfcareOpen && (
            <ul className="fmis-sidebar-submenu">
              <li>
                <Link
                  to="/TransactionStatus"
                  className={`fmis-sidebar-sublink ${isActive('/TransactionStatus') ? 'active' : ''}`}
                >
                  Transaction Status
                </Link>
              </li>
              <li>
                <Link
                  to="/Dealerwalletstock"
                  className={`fmis-sidebar-sublink ${isActive('/Dealerwalletstock') ? 'active' : ''}`}
                >
                  Dealer Wallet Stock
                </Link>
              </li>
              <li>
                <Link
                  to="/DealerMpinReset"
                  className={`fmis-sidebar-sublink ${isActive('/DealerMpinReset') ? 'active' : ''}`}
                >
                  Dealer MPIN Reset
                </Link>
              </li>
            </ul>
          )}
        </li>

        {/* Invoice Generation / Deferred (Accordion) */}
        <li className="fmis-sidebar-item">
          <button
            type="button"
            className="fmis-sidebar-trigger"
            onClick={toggleDiffered}
            aria-expanded={isDifferopen}
          >
            <span className="fmis-sidebar-trigger-content">
              <span className="fmis-sidebar-icon-badge violet">
                <FontAwesomeIcon icon={faFileInvoiceDollar} />
              </span>
              <span className="fmis-sidebar-label">Invoice Generation</span>
            </span>
            <FontAwesomeIcon
              icon={faChevronDown}
              className={`fmis-sidebar-arrow ${isDifferopen ? 'open' : ''}`}
            />
          </button>

          {isDifferopen && (
            <ul className="fmis-sidebar-submenu">
              <li>
                <Link
                  to="/DifferApprovals"
                  className={`fmis-sidebar-sublink ${isActive('/DifferApprovals') ? 'active' : ''}`}
                >
                  Deferred Approvals
                </Link>
              </li>
              <li>
                <Link
                  to="/MnpApprovals"
                  className={`fmis-sidebar-sublink ${isActive('/MnpApprovals') ? 'active' : ''}`}
                >
                  MNP Approvals
                </Link>
              </li>
              <li>
                <Link
                  to="/Frcstv"
                  className={`fmis-sidebar-sublink ${isActive('/Frcstv') ? 'active' : ''}`}
                >
                  FRC/STV Approvals
                </Link>
              </li>
              <li>
                <Link
                  to="/Simupgrade"
                  className={`fmis-sidebar-sublink ${isActive('/Simupgrade') ? 'active' : ''}`}
                >
                  SIM Upgrade
                </Link>
              </li>
              <li>
                <Link
                  to="/Cbp"
                  className={`fmis-sidebar-sublink ${isActive('/Cbp') ? 'active' : ''}`}
                >
                  CBP
                </Link>
              </li>
              <li>
                <Link
                  to="/CAF"
                  className={`fmis-sidebar-sublink ${isActive('/CAF') ? 'active' : ''}`}
                >
                  CAF
                </Link>
              </li>
              <li>
                <Link
                  to="/FOS"
                  className={`fmis-sidebar-sublink ${isActive('/FOS') ? 'active' : ''}`}
                >
                  FOS
                </Link>
              </li>
            </ul>
          )}
        </li>

        {/* ================= 3. FINANCE & REPORTS ================= */}
        <li className="fmis-sidebar-category">Finance &amp; Reports</li>

        {/* Wallet (Accordion) */}
        <li className="fmis-sidebar-item">
          <button
            type="button"
            className="fmis-sidebar-trigger"
            onClick={toggleWallet}
            aria-expanded={isWalletOpen}
          >
            <span className="fmis-sidebar-trigger-content">
              <span className="fmis-sidebar-icon-badge amber">
                <FontAwesomeIcon icon={faWallet} />
              </span>
              <span className="fmis-sidebar-label">Wallet</span>
            </span>
            <FontAwesomeIcon
              icon={faChevronDown}
              className={`fmis-sidebar-arrow ${isWalletOpen ? 'open' : ''}`}
            />
          </button>

          {isWalletOpen && (
            <ul className="fmis-sidebar-submenu">
              <li>
                <Link
                  to="/StockPurchase"
                  className={`fmis-sidebar-sublink ${isActive('/StockPurchase') ? 'active' : ''}`}
                >
                  Stock Purchase
                </Link>
              </li>
            </ul>
          )}
        </li>

        {/* Reports (Accordion) */}
        <li className="fmis-sidebar-item">
          <button
            type="button"
            className="fmis-sidebar-trigger"
            onClick={toggleReports}
            aria-expanded={isReportsOpen}
          >
            <span className="fmis-sidebar-trigger-content">
              <span className="fmis-sidebar-icon-badge orange">
                <FontAwesomeIcon icon={faChartPie} />
              </span>
              <span className="fmis-sidebar-label">Reports</span>
            </span>
            <FontAwesomeIcon
              icon={faChevronDown}
              className={`fmis-sidebar-arrow ${isReportsOpen ? 'open' : ''}`}
            />
          </button>

          {isReportsOpen && (
            <ul className="fmis-sidebar-submenu">
              <li>
                <Link
                  to="/SalesReports"
                  className={`fmis-sidebar-sublink ${isActive('/SalesReports') ? 'active' : ''}`}
                >
                  Sales Reports
                </Link>
              </li>
              <li>
                <Link
                  to="/CommissionReports"
                  className={`fmis-sidebar-sublink ${isActive('/CommissionReports') ? 'active' : ''}`}
                >
                  Commission Reports
                </Link>
              </li>
              <li>
                <Link
                  to="/StockReports"
                  className={`fmis-sidebar-sublink ${isActive('/StockReports') ? 'active' : ''}`}
                >
                  Stock Reports
                </Link>
              </li>
            </ul>
          )}
        </li>

        {/* Low Balance Report */}
        <li className="fmis-sidebar-item">
          <Link
            to="/LowBalanceReport"
            className={`fmis-sidebar-link ${isActive('/LowBalanceReport') ? 'active' : ''}`}
          >
            <span className="fmis-sidebar-link-content">
              <span className="fmis-sidebar-icon-badge amber">
                <FontAwesomeIcon icon={faBatteryHalf} />
              </span>
              <span className="fmis-sidebar-label">Low Balance Report</span>
            </span>
          </Link>
        </li>

        {/* ================= 4. SERVICES & SALES ================= */}
        <li className="fmis-sidebar-category">Services &amp; Sales</li>

        {/* Recharge */}
        <li className="fmis-sidebar-item">
          <Link
            to="/Recharge"
            className={`fmis-sidebar-link ${isActive('/Recharge') ? 'active' : ''}`}
          >
            <span className="fmis-sidebar-link-content">
              <span className="fmis-sidebar-icon-badge emerald">
                <FontAwesomeIcon icon={faMobileScreenButton} />
              </span>
              <span className="fmis-sidebar-label">Recharge</span>
            </span>
          </Link>
        </li>

        {/* Register Auto Refill */}
        <li className="fmis-sidebar-item">
          <Link
            to="/RegisterAutoRefill"
            className={`fmis-sidebar-link ${isActive('/RegisterAutoRefill') ? 'active' : ''}`}
          >
            <span className="fmis-sidebar-link-content">
              <span className="fmis-sidebar-icon-badge rose">
                <FontAwesomeIcon icon={faRotate} />
              </span>
              <span className="fmis-sidebar-label">Register Auto Refill</span>
            </span>
          </Link>
        </li>

        {/* Choose Your Number */}
        <li className="fmis-sidebar-item">
          <Link
            to="/Choosenum"
            className={`fmis-sidebar-link ${isActive('/Choosenum') ? 'active' : ''}`}
          >
            <span className="fmis-sidebar-link-content">
              <span className="fmis-sidebar-icon-badge purple">
                <FontAwesomeIcon icon={faPhone} />
              </span>
              <span className="fmis-sidebar-label">Choose Your Number</span>
            </span>
          </Link>
        </li>

        {/* SIM Request Info */}
        <li className="fmis-sidebar-item">
          <Link
            to="/SimRequestInfo"
            className={`fmis-sidebar-link ${isActive('/SimRequestInfo') ? 'active' : ''}`}
          >
            <span className="fmis-sidebar-link-content">
              <span className="fmis-sidebar-icon-badge sky">
                <FontAwesomeIcon icon={faSimCard} />
              </span>
              <span className="fmis-sidebar-label">SIM Request Info</span>
            </span>
          </Link>
        </li>
      </ul>

      {/* Logout Row */}
      <div className="fmis-sidebar-footer">
        <button
          type="button"
          onClick={Logout}
          className="fmis-sidebar-logout-btn"
          title="Sign out of FMIS portal"
        >
          <span className="fmis-sidebar-icon-badge" style={{ background: 'rgba(239, 68, 68, 0.1)', color: '#ef4444' }}>
            <FontAwesomeIcon icon={faArrowRightFromBracket} />
          </span>
          <span>Logout</span>
        </button>
      </div>
    </aside>
  );
};

export default Sidebar;
