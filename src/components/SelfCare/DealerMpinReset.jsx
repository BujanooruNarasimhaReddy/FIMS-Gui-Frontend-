import React, { useState, useEffect } from 'react';
import '../SelfCare/Dealerstatus.css';
import Otppopup from '../../components/OtpPopup';
import { getDburl, getRouterUrl } from '../configloader';

const DealerMpinReset = () => {
  const [showPopup1, setShowPopup1] = useState(false);
  const [message, setMessage] = useState('');
  const usermsidn = localStorage.getItem("ctopupmsisdn");
  const cleanedPhoneNumber = usermsidn?.replace(/"/g, '') || '';
  const maskedNumber = cleanedPhoneNumber.slice(-4).padStart(cleanedPhoneNumber.length, "*");
  const [showPopup, setShowPopup] = useState(false);
  const [dest_msisdn, setDest_msisdn] = useState("");
  const [otp, setOtp] = useState('');
  const [otpmessage, setOtpMessage] = useState('');
  // const [showOtpPopup, setShowOtpPopup] = useState(false);
  const [timerActive, setTimerActive] = useState(false);
  const [seconds, setSeconds] = useState(60);
  const [otppop, setOtppop] = useState(false);
  const [message1,setmessage1] = useState('');

   const [routerUrl, setRouterUrl] = useState("");
       const [Dburl, setDburl] = useState("");
     useEffect(() => {
        const fetchRouterUrl = async () => {
          try {
            const WalletUrl = await getRouterUrl();
                    const Dburl = await getDburl();
       setRouterUrl(WalletUrl);
      setDburl(Dburl)
          } catch (error) {
            console.error("Error fetching base URL:", error);
          }
        };
     
        fetchRouterUrl();
      }, []);

    const handleClosePopup = () => {
    if (otp!== '' ) {
      fetchValidateOtp();
      setmessage1('');
    }
   else {
    setmessage1("Otp is required");
    setOtpMessage("");
   }
 
  };

    const handleCancelPopup = (e) => {
    e.preventDefault();
    setOtp('');
    setShowPopup(true);
   setmessage1('');
   window.location.reload();
  }
  useEffect(() => {
    if (timerActive && seconds > 0) {
      const timerId = setInterval(() => {
        setSeconds(prev => prev - 1);
      }, 1000);
      return () => clearInterval(timerId);
    } else {
      setTimerActive(false);
    }
  }, [timerActive, seconds]);

  const handleChange = (e) => {
    const value = e.target.value.replace(/\D/g, '').slice(0, 10);
    setDest_msisdn(value);
  };

  const handleButtonClick = (e) => {
    e.preventDefault();
    fetchSendOtp();
  setShowPopup(true);
  };

  const fetchSendOtp = async () => {
           const df1 = localStorage.getItem("ctopupmsisdn");
       var cleanedPhoneNumber = df1 ? df1.replace(/"/g, "") : "";
   
       const OPTIONS = {
         method: "POST",
         headers: { "Content-Type": "application/json" },
         body: JSON.stringify({msisdn:cleanedPhoneNumber, operation: '10069' , topic: "Dealer_Mpin_Reset" })
       };
   
       try {
         const response = await fetch(
           `${Dburl}/masterdata-db-api/sendOtp`,
           OPTIONS
         );
      const data = await response.json();
      if (data.status === 200) {
       setShowPopup(true);
        setTimerActive(true);

      } else {
          setOtp('');
        setShowPopup(false);
      }
    } catch (error) {
      console.error("OTP generation error:", error);
    }
  };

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
      const data = await response.json();
      setOtpMessage(data.message);
      if (data.status === 200) {
        handleSubmit(); 
            setShowPopup(false);
        setOtpMessage(false);

      }
      else {
        setOtp('');
        setOtppop(true);
        setOtpMessage(data.message)
      }
    } catch (error) {
      console.error("OTP validation error:", error);
    }
  };
  const handleOtpChange = (e) => {
    const { name, value, type } = e.target;
    let processedValue = value;
    if (type === "tel") {
      processedValue = value.replace(/\D/g, "");
    setOtp(processedValue);
  }
}

  const ResendOtp = () => {
    setTimerActive(true);
    setSeconds(60);
    fetchSendOtp();
    setOtpMessage(false);
  }
 
  const handleSubmit = async () => {
    try {
      const response = await fetch(`${routerUrl}/ctopup-franchise-gui/resetChainMpin?srcMsisdn=${cleanedPhoneNumber}&destMsisdn=${dest_msisdn}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({}),
      });
      const data = await response.json();
      setMessage(data.message);
     if (data.status == 200) {
        setShowPopup1(true);
 
      }
      else  {
        setShowPopup1(true);
      }
    }

    catch (error) {
      console.error("Mpin reset error:", error);
    }
  };

  const handleClosePopup1 = () => window.location.reload();

  return (
    <>
       <div className='main ms-3 ' style={{marginLeft:"5px"}}>
      <div className='card me-3 ms-5 mt-4' style={{ background: 'lightgray', border: '0px solid #fc692a',width:"87.5%" }}>
        <div className='heading-wallet  mb-2 m-2 '>
          <h4 style={{ color: "#000", textAlign: 'left',padding:"5px",marginLeft:"2px"}}>Reset Mpin Number</h4>
        </div>
        <form onSubmit={handleButtonClick}>
          <div className='row m-2  '>
            <label className='form-label ms-1 col-md-4 col-10'>
              Reset Mpin <span style={{ color: '#fc692a' }}>*</span>
              <input
                className='form-input'
                type="tel"
                placeholder="Enter Mobile Number"
                name='dest_msisdn'
                value={dest_msisdn}
                onChange={handleChange}
                required
        disabled={showPopup || showPopup1}
              />
            </label>
          </div>
          <div className='row m-2'>
            <div className='col ms-2'>
              <button className='border-0 rounded px-2 py-1 text-white m-1 my-3' style={{ fontSize: '0.9rem' }} type='submit'  disabled={showPopup || showPopup1}>Submit</button>
              <button className='border-0 rounded px-2 py-1 text-white m-1' style={{ fontSize: '0.9rem' }} type='button' onClick={() => window.location.reload()} disabled={showPopup || showPopup1}>Cancel</button>
            </div>
          </div>
        </form>
      </div>
    {showPopup && (
          <div className="popup ">
            <div className="popup-content p-2">
              <label
                className='form-label d-flex align-items-center ms-3'>Enter Otp Received for the {maskedNumber}</label>
              <input className='form-input  w-100'
                type="tel" placeholder="Enter Otp Number"
                required
                maxLength={8}
                name="otp"
                onChange={handleOtpChange}
                value={otp}
              />
               <span  style={{ color: "#fc692a", textAlign: 'center' }}>{message1}</span>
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
                  type="button"
                  onClick={handleClosePopup}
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
      {showPopup1 && (
        <div className="popup" style={{ width: '350px', marginTop: '60px' }}>
          <div className="popup-content d-flex justify-content-center align-items-center" style={{ boxShadow: '10px 40px 60px rgba(0, 0, 0, 0.1)', border: '1px solid #fc692a' }}>
            <p>{message}</p>
            <button className='border-0 rounded text-white m-3' onClick={handleClosePopup1}>OK</button>
          </div>
        </div>
      )}
</div>
   
    </>
  );
};

export default DealerMpinReset;