import React, { useState, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import {Balanceurl} from '../Baseurl';
import {Baseurl} from '../Baseurl';
import './SubHeader.css';

function MobileSubHeader() {
  const location = useLocation();
  const [heading, setHeading] = useState('');
  const [balance, setBalance] = useState({
    prepaidBalance: '',
    cbpBalance: '',
  });

  const usermsidn = localStorage.getItem('ctopupmsisdn');
  const usermsidn1 = usermsidn ? usermsidn.replace(/"/g, '') : '';
  const category = localStorage.getItem('category');

  useEffect(() => {
    if (usermsidn1) {
      handleSubmit();
    }
  }, [usermsidn1]);

  const handleSubmit = async () => {
    const OPTIONS = {
      method: 'GET',
      headers: { 'Content-Type': 'application/json' },
    };

    try {
      const response = await fetch(`${Balanceurl}/wallet-api/balance?msisdn=${usermsidn1}`, OPTIONS);
      const data = await response.json();
      console.log('Balance data:', data);
      if (data.status === 200) {
        setBalance(data.data);
      }
    } catch (error) {
      console.error('Error fetching balance:', error);
    }
  };

  useEffect(() => {
    const pathToHeading = {
      '/Dashboard': 'Dashboard overview & stats',
      '/TransactionStatus': 'Self Care',
      '/DealerMpinReset': 'Self Care',
      '/Dealerwalletstock': 'Self Care',
      '/FranchiseCommission': 'Self Care',
      '/StockReports': 'Reports',
      '/SalesReports': 'Reports',
      '/CommissionReports': 'Reports',
      '/Recharge': 'Recharge',
      '/Changempin': 'Change MPIN',
         '/LowBalanceReport': 'Low Balance Report',
    };

    setHeading(pathToHeading[location.pathname] || ''); 
  }, [location.pathname]);

  return (
    <div className='subheader'>

 
    <div className='row m-5 p-1 d-block d-lg-none justify-content-center'>
      <div 
        className='col-10 card text-black bg-light shadow rounded border-0' 
        style={{
          padding: '8px', 
          maxWidth: '350px', 
          fontSize: '0.9rem', 
          height: 'auto'
        }}
      >
        <div className='d-flex justify-content-between align-items-center flex-wrap'>
          <h5 style={{ color: 'grey', fontSize: '1rem' }}>{heading}</h5>
          <div className='row w-100'>
            <div className='col-4 my-1 text-center'>
              <label style={{ fontSize: '0.85rem' }}>CTOPUP
                <p style={{ margin: 0, fontSize: '0.85rem' }}>₹{balance.prepaidBalance}</p>
              </label>
            </div>
            <div className='col-4 my-1 text-center'>
              <label style={{ fontSize: '0.85rem' }}>CBP
                <p style={{ margin: 0, fontSize: '0.85rem' }}>₹{balance.cbpBalance}</p>
              </label>
            </div>
            <div className='col-4 my-1 text-center'>
              <label style={{ fontSize: '0.85rem' }}>Dealer Type
                <p style={{ margin: 0, fontSize: '0.85rem' }}>{category}</p>
              </label>
            </div>
          </div>
        </div>
      </div>
    </div>
    </div>
  );
}

export default MobileSubHeader;
