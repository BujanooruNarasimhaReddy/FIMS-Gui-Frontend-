import React, { useState, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { getWalleturl } from '../configloader';
import './SubHeader.css';

function SubHeader() {
  const location = useLocation();
  const [heading, setHeading] = useState('');
  const [balance, setBalance] = useState({
    prepaidBalance: '',
    cbpBalance: '',
  });
  const [WalletUrl, setWalletUrl] = useState('');
  const [isLoading, setIsLoading] = useState(true);

  const usermsidn = localStorage.getItem('ctopupmsisdn');
  const usermsidn1 = usermsidn ? usermsidn.replace(/"/g, '') : '';
  const category = localStorage.getItem('category');

  // Fetch wallet URL on component mount
  useEffect(() => {
    const fetchWalletUrl = async () => {
      try {
        const walletUrl = await getWalleturl();
        if (walletUrl && walletUrl !== '') {
          setWalletUrl(walletUrl);
        } else {
          console.error('Wallet URL is empty');
        }
      } catch (error) {
        console.error('Error fetching wallet URL:', error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchWalletUrl();
  }, []);

  // Fetch balance when wallet URL and MSISDN are available
  useEffect(() => {
    if (usermsidn1 && WalletUrl && !isLoading) {
      handleSubmit();
    }
  }, [usermsidn1, WalletUrl, isLoading]);

  const handleSubmit = async () => {
    if (!WalletUrl) {
      return;
    }

    const fullUrl = `${WalletUrl}/wallet-api/balance?msisdn=${usermsidn1}`;

    const OPTIONS = {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
      },
    };

    try {
      const response = await fetch(fullUrl, OPTIONS);
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      if (data.status === 200) {
        setBalance(data.data || {});
      }
    } catch (error) {
      console.error('Error fetching balance:', error);
    }
  };

  useEffect(() => {
    const pathToHeading = {
      '/': 'Dashboard Overview',
      '/Dashboard': 'Dashboard Overview',
      '/TransactionStatus': 'Self Care - Transaction Status',
      '/DealerMpinReset': 'Self Care - Dealer MPIN Reset',
      '/Dealerwalletstock': 'Self Care - Dealer Wallet Stock',
      '/FranchiseCommission': 'Self Care - Franchise Commission',
      '/StockReports': 'Reports - Stock Reports',
      '/SalesReports': 'Reports - Sales Reports',
      '/CommissionReports': 'Reports - Commission Reports',
      '/LowBalanceReport': 'Reports - Low Balance Report',
      '/Recharge': 'Recharge Services',
      '/Changempin': 'Account - Change MPIN',
      '/SimRequestInfo': 'SIM Request Information',
      '/SimInventory': 'SIM Inventory Management',
      '/VanitySale': 'Vanity Sale',
      '/RegisterAutoRefill': 'Register Auto Refill',
      '/StockPurchase': 'Wallet - Stock Purchase',
      '/StockCheck': 'Status Check',
      '/PaymentReceipt': 'Wallet - Payment Receipt',
      '/Choosenum': 'Choose Your Number',
      '/DifferApprovals': 'Deferred Approvals',
      '/MnpApprovals': 'MNP Approvals',
      '/Frcstv': 'FRC / STV Approvals',
      '/Simupgrade': 'SIM Upgrade Approvals',
      '/Cbp': 'CBP Approvals',
      '/CAF': 'CAF Approvals',
      '/FOS': 'FOS Approvals',
    };

    setHeading(pathToHeading[location.pathname] || 'Dashboard');
  }, [location.pathname]);

  return (
    <div className="fmis-sub-header-container">
      <div className="fmis-sub-header-card">
        {/* Left: Active Page Breadcrumb / Title */}
        <div className="fmis-subheader-title-wrap">
          <h2 className="fmis-subheader-title">{heading}</h2>
        </div>

        {/* Right: Key Financial & Dealer Metrics */}
        <div className="fmis-subheader-metrics">
          <div className="fmis-metric-chip ctopup" title="Current CTOPUP Prepaid Balance">
            <div>
              <div className="fmis-metric-label">CTOPUP</div>
              <div className="fmis-metric-value">
                {isLoading ? '...' : `₹${balance.prepaidBalance || '0'}`}
              </div>
            </div>
          </div>

          <div className="fmis-metric-chip cbp" title="Current CBP Account Balance">
            <div>
              <div className="fmis-metric-label">CBP</div>
              <div className="fmis-metric-value">
                {isLoading ? '...' : `₹${balance.cbpBalance || '0'}`}
              </div>
            </div>
          </div>

          <div className="fmis-metric-chip dealer" title="Authorized Dealer Partner Category">
            <div>
              <div className="fmis-metric-label">Dealer Type</div>
              <div className="fmis-metric-value">{category || 'Franchisee'}</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default SubHeader;