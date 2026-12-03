import React, { useState, useEffect } from 'react';
import '../SelfCare/CreateDealer.css';
import { getWalleturl,getDburl, } from '../configloader';
import All from './All';

const Dealerwalletstock = () => {

  const usermsidn = localStorage.getItem("ctopupmsisdn");
  let cleanedPhoneNumber = '';
  let mobileNumber = '';
  let maskedNumber = '';
  let last4Digits = '';

  if (usermsidn) {
    cleanedPhoneNumber = usermsidn ? usermsidn.replace(/"/g, '') : '';

    mobileNumber = cleanedPhoneNumber ? cleanedPhoneNumber.replace(/"/g, '') : '';
    last4Digits = mobileNumber.slice(-4);
    maskedNumber = last4Digits.padStart(mobileNumber.length, "*");
  }

  const [otppop, setOtppop] = useState(false);
  const [otp, setOtp] = useState('');
  const [otpmessage, setOtpMessage] = useState('');
  const [message, setMessage] = useState('');



  const [showPopup1, setShowPopup1] = useState(false);
  const [dealer, setDealer] = useState('');
  const [showPopup, setShowPopup] = useState(false);
  const [errors, setErrors] = useState('');
  const [inputs, setInputs] = useState({
    dest_msisdn: '',
    wallet_type: '',
  });

    const [WalletUrl, setWalletUrl] = useState("");
       const [Dburl, setDburl] = useState("");
   useEffect(() => {
      const fetchRouterUrl = async () => {
        try {
          const WalletUrl = await getWalleturl();
                  const Dburl = await getDburl();
     setWalletUrl(WalletUrl);
    setDburl(Dburl)
        } catch (error) {
          console.error("Error fetching base URL:", error);
        }
      };
   
      fetchRouterUrl();
    }, []);


  const [timerActive, setTimerActive] = useState(false);
  const [seconds, setSeconds] = useState(60);

  useEffect(() => {
    if (timerActive && seconds > 0) {
      const timerId = setInterval(() => {
        setSeconds(prevSeconds => prevSeconds - 1);
      }, 1000);
      return () => clearInterval(timerId);
    } else {
      setTimerActive(false);
    }
  }, [timerActive, seconds]);

  const ResendOtp = () => {
    setTimerActive(true);
    setSeconds(60);
    fetchSendOtp();
    setOtp("");
    setOtppop("");
    setOtpMessage(false);

  };


  // 1st step Send OTP //

  const fetchSendOtp = async () => {

        const df1 = localStorage.getItem("ctopupmsisdn");
    var cleanedPhoneNumber = df1 ? df1.replace(/"/g, "") : "";

    const OPTIONS = {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({msisdn:cleanedPhoneNumber, operation: '10069' , topic: "Dealer_Wallet_Stock" })
    };

    try {
      const data = await fetch(
        `${Dburl}/masterdata-db-api/sendOtp`,
        OPTIONS
      );

      if (data.status == 200) {
        setShowPopup1(true);
        setTimerActive(true);
      }
      else {
        setOtp('');
        setShowPopup1(false);
      }
    } catch (error) {
      console.error("Error fetching circles:", error);
    }
  };

  // 2nd step Validate OTP //

const fetchValidateOtp = async () => {
  const df = localStorage.getItem("ctopupmsisdn");
  var cleanedPhoneNumber = df ? df.replace(/"/g, "") : "";

  const OPTIONS = {
    method: "POST",
    headers: { "Content-Type": "application/json" },
  };

  try {
    const response = await fetch(
      `${Dburl}/masterdata-db-api/validateOtp?otp=${otp}&operation=10069&msisdn=${cleanedPhoneNumber}`,
      OPTIONS
    );

    const data = await response.json();  // ✅ Parse JSON

    setOtpMessage(data.message); // ✅ Now message will show

    if (response.status === 200) {
      handleSubmit();
      setShowPopup1(false);
      setOtpMessage(false);
    } else {
      setOtp("");
      setOtppop(true);
      setOtpMessage(data.message);
    }
  } catch (error) {
    console.error("Error fetching circles:", error);
    setOtpMessage("Something went wrong. Please try again.");
  }
};



  const handleCancelPopup = (e) => {
    e.preventDefault();
    setOtp('');
    setShowPopup1(true);
    setMessage('');
    window.location.reload();
  };

  const handleClosePopup = () => {
    if (otp !== '') {
      fetchValidateOtp();
      setMessage('');
    } else {
      setMessage("Otp is required");
      setOtpMessage("");
    }
  };



  const handleOtpChange = (e) => {
    const { name, value, type } = e.target;
    let processedValue = value;
    if (type === "tel") {
      processedValue = value.replace(/\D/g, "");
    }
    setOtp(processedValue);
  };

  const handleOkPopup = () => {
    setShowPopup1(false);
    window.location.reload();
  };

  const handleOtpsuccessChange = async (e) => {
    e.preventDefault();
    const formErrors = {};
    if (!inputs.dest_msisdn) {
      formErrors.dest_msisdn = "Agent Msisdn is required";
    }
    if (!inputs.wallet_type) {
      formErrors.wallet_type = "Wallet Type is required";
    }
    setErrors(formErrors);
    if (Object.keys(formErrors).length === 0) {
      fetchSendOtp();
      setShowPopup1(true);
    };
  }
  const handleSubmit = async () => {
    const OPTIONS = {
      method: 'GET',
      headers: { 'Content-Type': 'application/json' },
    };

    try {

      const url = `${WalletUrl}/wallet-api/walletCheckApp?srcMsisdn=${cleanedPhoneNumber}&destMsisdn=${inputs.dest_msisdn}&walletType=${inputs.wallet_type}`;
      const response = await fetch(url, OPTIONS);
      const data = await response.json();

      setDealer(data.message);
      if (data.status == 200) {
        setShowPopup(true);
      }
      else {
        setShowPopup(true);
      }

    } catch (error) {
      console.error("Error fetching wallet stock:", error);
    }
  };

  const handleMobileNumberChange = (e) => {
    const { name, value } = e.target;
    let processedValue = value.replace(/\D/g, "").slice(0, 10);
    setInputs(prevInputs => ({ ...prevInputs, [name]: processedValue }));
    setErrors({});
  };

  const handleWalletChange = (e) => {
    const { name, value } = e.target;
    setInputs(prevInputs => ({ ...prevInputs, [name]: value }));
    setErrors({});
  };

  const handleClick = () => {
    window.location.reload('')
  }

  return (
    <div className='main ms-3 ' style={{ marginLeft: "5px" }}>
      <div className='card  me-3 ms-5 mt-4' style={{ background: 'lightgray', border: '0px solid #fc692a', width: "87.5%" }}>
        <div className='heading-wallet  mb-2 m-2 '>
          <h4 style={{ color: "#000", textAlign: 'left', padding: "5px", marginLeft: "2px" }}>Agent Current Stock</h4>
        </div>
        <form onSubmit={handleOtpsuccessChange}>
          <div className='row m-2 '>
            <label className='form-label ms-1 col-md-4 col-10'>
              Agent Msisdn<span style={{ color: '#fc692a' }}>*</span>
              <input
                className='form-input'
                type="tel"
                name='dest_msisdn'
                minLength={10}
                maxLength={10}
                disabled={showPopup1 || showPopup}

                onChange={handleMobileNumberChange}
                value={inputs.dest_msisdn}
                placeholder="Enter Agent Msisdn"
              />
              {errors.dest_msisdn && <p style={{ color: "#fc692a" }}>{"Agent Mssidn is Required"}</p>}
            </label>

            <label className='form-label col-md-4 col-10'>Wallet Type <span style={{ color: '#fc692a' }}>*</span>
              <select
                className='form-select'
                name='wallet_type'
                value={inputs.wallet_type}
                onChange={handleWalletChange}

                disabled={showPopup1 || showPopup}
              >
                <option value="">--Select--</option>
                <option value="0">Ctopup</option>
                <option value="1">Cbp</option>
              </select>
              {errors.wallet_type && <p style={{ color: "#fc692a" }}>
                {"Wallet Type is Required"}</p>}
            </label>
          </div>

          <div className='row m-2'>
            <div className='col ms-1'>
              <button className='border-0 rounded px-2 py-1 text-white m-1 ' style={{ fontSize: '0.8rem' }} type='submit'
                disabled={showPopup1 || showPopup}
              >Check</button>
              <button className='border-0 rounded px-2 py-1 text-white m-1 ' style={{ fontSize: '0.8rem' }} type='button'
                onClick={handleClick}
                disabled={showPopup1 || showPopup}
              >Cancel</button>
            </div>
          </div>
          <div className=' mt-3 mb-3 ms-4'>
            <All />
          </div>
          {showPopup1 && (
            <div className="popup " style={{ marginTop: '60px', width: '350px', }}>
              <div className="popup-content p-2">
                <label
                  className='form-label d-flex align-items-center ms-3'>Enter Otp Received for the {maskedNumber}</label>
                <input className='form-input  w-100'
                  type="tel" placeholder="Enter Otp Number"
                  required
                  maxLength={8}
                  minLength={8}
                  name="otp"
                  onChange={handleOtpChange}
                  value={otp}
                />
                <span style={{ color: "#fc692a", textAlign: 'center' }}>{message}</span>
                <div className='d-flex justify-content-between align-items-center mt-1'>
                  {timerActive ? (
                    <div className="timer m-1 ">
                      Time Remaining: {Math.floor(seconds / 60)}:{seconds % 60 < 10 ? `0${seconds % 60}` : seconds % 60}
                    </div>
                  ) : (
                    <span style={{ textDecoration: 'underline', color: 'blue', cursor: 'pointer' }} onClick={ResendOtp}>
                      Resend OTP
                    </span>
                  )}
                  {otppop ? <span style={{ color: "#fc692a", textAlign: 'center' }}>{otpmessage}</span> : ''}
                </div>
                <div className='d-flex justify-content-end mt-2'>
                  <button
                    className='border-0 rounded text-white m-1'
                    onClick={handleClosePopup}
                    type="button"

                  >
                    Submit
                  </button>
                  <button
                    className='border-0 rounded text-white m-1'
                    onClick={handleCancelPopup}
                    type="button"

                  >
                    Cancel
                  </button>
                </div>
              </div>
            </div>

          )}

        </form>
        {showPopup && (
          <div className="popup " style={{ marginTop: '60px', width: '370px', }}>
            <div className="popup-content  d-flex justify-content-center align-items-center" style={{ boxShadow: '10px 40px 60px rgba(0, 0, 0, 0.1)', border: '1px solid #fc692a' }}>
              <p>{dealer}</p>
              <button
                className='border-0 rounded text-white m-3 '
                onClick={handleOkPopup}>OK</button>

            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Dealerwalletstock;
