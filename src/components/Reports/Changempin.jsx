import React, { useState ,useEffect} from 'react';
import '../Reports/Changempin.css';
import { getDburl,getRouterUrl } from '../configloader';
const  Changempin = () => {

  const usermsidn = localStorage.getItem("ctopupmsisdn");
  let usermsisdn1 = "";
  if (usermsidn) {
    usermsisdn1 = usermsidn.replace(/"/g, '');
  }
 let cleanedPhoneNumber ='';
  let mobileNumber = '';
  let maskedNumber ='';
  let last4Digits ='';
if(usermsidn) {
 cleanedPhoneNumber =   usermsidn ? usermsidn.replace(/"/g, '') : '';
  
   mobileNumber = cleanedPhoneNumber ? cleanedPhoneNumber.replace(/"/g, '') : '';
last4Digits = mobileNumber.slice(-4);
maskedNumber = last4Digits.padStart(mobileNumber.length, "*");
}
  const [loading, setLoading] = useState(false);
const [showNewPassword, setShowNewPassword] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
const [otpmessage, setOtpMessage] = useState('');
const [showPopup, setShowPopup] = useState(false);
const [otp, setOtp] = useState('');
const [otppop, setOtppop] = useState(false);
  
  const [errors, setErrors] = useState({});
  const [oldMpin, setOldMpin] = useState("");
  const [newMpin, setNewMpin] = useState("");
  const [conformNewMpin, setConfirmNewMpin] = useState("");

  const [showPopup1, setShowPopup1] = useState(false);
  const [dealerCreated, setDealerCreated] = useState(null);
  const [message, setMessage] = useState("");
  const [alert, setAlert] = useState(false);
  const [alert1, setAlert1] = useState(false);

  const [timerActive, setTimerActive] = useState(false);
  const [seconds, setSeconds] = useState(60);
  const [routerUrl, setRouterUrl] = useState("");
        const [dbUrl, setDbUrl] = useState("");
    
    
      useEffect(() => {
        const fetchRouterUrl = async () => {
          try {
            const url = await getRouterUrl();
            const dbUrl = await getDburl();
       
            setRouterUrl(url);
            setDbUrl(dbUrl);
          } catch (error) {
            console.error("Error fetching base URL:", error);
          }
        };
     
        fetchRouterUrl();
      }, []);
  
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
  const handleOtpChange = (e) => {
    const { name, value, type } = e.target;
    let processedValue = value;
    if (type === "tel") {
      processedValue = value.replace(/\D/g, "");
    }
    setOtp(processedValue);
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
  
  const handleCancelPopup = (e) => {
    e.preventDefault();
    setOtp('');
    setShowPopup1(false);
    setMessage('');
    window.location.reload();
  };


  
const fetchSendOtp = async () => {
   const df1 = localStorage.getItem("ctopupmsisdn");
    var cleanedPhoneNumber = df1 ? df1.replace(/"/g, "") : "";

    const OPTIONS = {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({msisdn:cleanedPhoneNumber, operation: '10069' , topic: "Change_Mpin" })
    };

    try {
      const response = await fetch(
        `${dbUrl}/masterdata-db-api/sendOtp`,
        OPTIONS
      );
    const data = await response.json();
 
    if (data.status == 200) {
      setShowPopup(true);
      setTimerActive(true);
    }
    else {
      setOtp('');
      setShowPopup(false);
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
        `${dbUrl}/masterdata-db-api/validateOtp?otp=${otp}&operation=10069&msisdn=${cleanedPhoneNumber}`,
        OPTIONS
      );
    const data = await response.json();
  
    setOtpMessage(data.message)
    if (data.status == 200) {
      handleSubmit()
      setShowPopup(false); 
      setOtpMessage(false);
    }
    else {
      setOtp('');
      setOtppop(true);
      setOtpMessage(data.message)
    }
  } catch (error) {
    console.error("Error fetching circles:", error);
  }
};
 const handleButtonClick = async (event) => {
  event.preventDefault();

  setTimerActive(true);
  setSeconds(60);
  setOtp("");
  setOtppop("");
  setOtpMessage(false);

  let formIsValid = true;
  const newErrors = {};

  // Required field validation
  if (!oldMpin) {
    newErrors.oldMpin = "Old MPIN is Required";
    formIsValid = false;
  }

  if (!newMpin) {
    newErrors.newMpin = "New MPIN is Required";
    formIsValid = false;
  }

  if (!conformNewMpin) {
    newErrors.conformNewMpin = "Confirm MPIN is Required";
    formIsValid = false;
  }

  setErrors(newErrors);

  if (!formIsValid) {
    return;
  }

  // Old and New MPIN should not match
  if (oldMpin === newMpin) {
    setAlert(true);
    return;
  }

  // Confirm MPIN must match New MPIN
  if (conformNewMpin !== newMpin) {
    setAlert1(true);
    return;
  }

  fetchSendOtp();
};



const handleSubmit = async () => {
  // Start loader
  setLoading(true);



  // ✔ Valid input → Call API
  const requestOptions = {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      oldMpin,
      newMpin,
      conformNewMpin,
      ctopupMsisdn: usermsisdn1,
    }),
  };

  try {
    const res = await fetch(
      `${routerUrl}/ctopup-franchise-gui/changeMpin`,
      requestOptions
    );

    const data = await res.json();

    setDealerCreated(data);
    setMessage(data.message);
    setShowPopup1(true); // Show popup for all responses

  } catch (error) {
    console.error("Error creating dealer:", error);
  } finally {
    // 🔚 Stop loader in ALL cases
    setLoading(false);
  }
};


  
  const handleChange = (event) => {
    const { name, value } = event.target;
    let processedValue = value.replace(/\D/g, "");

    if (name === "oldMpin") {
      processedValue = processedValue.slice(0, 6);
      setOldMpin(processedValue);
    } else if (name === "newMpin") {
      processedValue = processedValue.slice(0, 6);
      setNewMpin(processedValue);
    } else if (name === "conformNewMpin") {
      processedValue = processedValue.slice(0, 6);
      setConfirmNewMpin(processedValue);
    }
    setErrors({ ...errors, [name]: '' });
  };
const handleClosePopup1 = () => {
setAlert(false);
setAlert1(false);
};
const handleClosePopup2 = () => {
  localStorage.clear();      // clear tokens, user data
  sessionStorage.clear();    // if used
  window.location.href = "/";  // redirect to login/home
}

  const handleClick = () => {
    window.location.reload();
  };

  return (
  <div className='main ' style={{marginLeft:"50px"}}>
    <div className='card me-3 mt-4' style={{ backgroundColor: 'lightgray' ,border: '0px solid #fc692a',width:"93%" }}>
    <div className='heading-wallet  mb-2 m-2 '>
       <strong>    <h4 style={{ color: "#000", textAlign: 'left',padding:"5px",marginLeft:"2px"}}>Change MPIN</h4></strong> 
      </div>
     
   
      <form className='m-2 row' onSubmit={handleButtonClick}>
        <div className='mt-3 ms-2'>
       <label className='form-label col-md-4 col-10 position-relative'>
  Old MPIN<span style={{ color: '#fc692a' }}>*</span>
  <div className="position-relative">
    <input
      className='form-input pe-5' // Add padding to prevent overlap with icon
      type={showPassword ? 'text' : 'password'}
      name='oldMpin'
      value={oldMpin}
      placeholder='Enter Old MPIN'
      disabled={showPopup1 || alert || alert1}
      onChange={handleChange}
    />

    <span
      className="figma-eye1 "
      style={{
        cursor: "pointer",
        right: "15px",
      }}
      onClick={() => setShowPassword(!showPassword)}
    >
      {showPassword ? (
        // Eye-slash SVG (hide password)
        <svg
          width="24"
          height="24"
          viewBox="0 0 48 48"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <g clipPath="url(#clip0)">
            <path
              d="M35.88 35.88C32.4612 38.486 28.2982 39.9297 24 40C10 40 2 24 2 24C4.48778 19.3638 7.93827 15.3132 12.12 12.12M19.8 8.48C21.1767 8.15776 22.5861 7.99668 24 8C38 8 46 24 46 24C44.786 26.2712 43.3381 28.4095 41.68 30.38M28.24 28.24C27.6907 28.8295 27.0283 29.3023 26.2923 29.6302C25.5563 29.9582 24.7618 30.1345 23.9562 30.1487C23.1506 30.1629 22.3503 30.0148 21.6032 29.713C20.8561 29.4112 20.1774 28.9621 19.6077 28.3923C19.0379 27.8226 18.5888 27.1439 18.287 26.3968C17.9852 25.6497 17.8371 24.8494 17.8513 24.0438C17.8655 23.2382 18.0418 22.4437 18.3698 21.7077C18.6977 20.9717 19.1705 20.3093 19.76 19.76M2 2L46 46"
              stroke="#1E1E1E"
              strokeWidth="4"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </g>
          <defs>
            <clipPath id="clip0">
              <rect width="48" height="48" fill="white" />
            </clipPath>
          </defs>
        </svg>
      ) : (
        // Eye SVG (show password)
        <svg
          width="24"
          height="24"
          viewBox="0 0 48 48"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <path
            d="M2 24C2 24 10 8 24 8C38 8 46 24 46 24C46 24 38 40 24 40C10 40 2 24 2 24Z"
            stroke="#1E1E1E"
            strokeWidth="4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M24 30C27.3137 30 30 27.3137 30 24C30 20.6863 27.3137 18 24 18C20.6863 18 18 20.6863 18 24C18 27.3137 20.6863 30 24 30Z"
            stroke="#1E1E1E"
            strokeWidth="4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      )}
    </span>

    {errors.oldMpin && <p className="error-message">{errors.oldMpin}</p>}
  </div>
</label>

     <label className='form-label col-md-4 col-10'>
  New MPIN<span style={{ color: '#fc692a' }}>*</span>
  <div className="input-wrapper">
    <input
      className='form-input'
  type={showNewPassword ? "text" : "password"}
      name='newMpin'
      disabled={showPopup1 || alert || alert1}
      value={newMpin}
      placeholder='Enter New MPIN'
      onChange={handleChange}
    />

    {/* SVG toggle icon */}
    <span className="figma-eye1" onClick={() => setShowNewPassword(!showNewPassword)}>
      {showNewPassword ? (
        // Eye-slash SVG
        <svg width="24" height="24" viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg">
          <g clipPath="url(#clip0)">
            <path
              d="M35.88 35.88C32.4612 38.486 28.2982 39.9297 24 40C10 40 2 24 2 24C4.48778 19.3638 7.93827 15.3132 12.12 12.12M19.8 8.48C21.1767 8.15776 22.5861 7.99668 24 8C38 8 46 24 46 24C44.786 26.2712 43.3381 28.4095 41.68 30.38M28.24 28.24C27.6907 28.8295 27.0283 29.3023 26.2923 29.6302C25.5563 29.9582 24.7618 30.1345 23.9562 30.1487C23.1506 30.1629 22.3503 30.0148 21.6032 29.713C20.8561 29.4112 20.1774 28.9621 19.6077 28.3923C19.0379 27.8226 18.5888 27.1439 18.287 26.3968C17.9852 25.6497 17.8371 24.8494 17.8513 24.0438C17.8655 23.2382 18.0418 22.4437 18.3698 21.7077C18.6977 20.9717 19.1705 20.3093 19.76 19.76M2 2L46 46"
              stroke="#1E1E1E"
              strokeWidth="4"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </g>
          <defs>
            <clipPath id="clip0">
              <rect width="48" height="48" fill="white" />
            </clipPath>
          </defs>
        </svg>
      ) : (
        // Eye SVG
        <svg width="24" height="24" viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg">
          <path
            d="M2 24C2 24 10 8 24 8C38 8 46 24 46 24C46 24 38 40 24 40C10 40 2 24 2 24Z"
            stroke="#1E1E1E"
            strokeWidth="4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M24 30C27.3137 30 30 27.3137 30 24C30 20.6863 27.3137 18 24 18C20.6863 18 18 20.6863 18 24C18 27.3137 20.6863 30 24 30Z"
            stroke="#1E1E1E"
            strokeWidth="4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      )}
    </span>

    {errors.newMpin && <p className="error-message">{errors.newMpin}</p>}
  </div>
</label>

          <label className='form-label  col-md-4 col-10'>
            Confirm New MPIN<span style={{ color: '#fc692a' }}>*</span> <br />
            <div className="input-wrapper">
              <input
                className='form-input'
                type='tel'
                name='conformNewMpin'
                value={conformNewMpin}
                disabled={showPopup1 || alert || alert1}
                placeholder='Enter Confirm New MPIN'
                onChange={handleChange}
              />
              {errors.conformNewMpin && <p className="error-message">{errors.conformNewMpin}</p>}
            </div>
          </label>
        </div>

        <div className='row m-2'>
          <div className='col ms-1'>
            
            <button className='border-0 rounded px-2 py-1 text-white m-1 my-3' style={{ fontSize: '0.9rem' }} type='submit' disabled={showPopup1 || alert || alert1}>
              Submit
            </button>
            <button className='border-0 rounded px-2 py-1 text-white m-1' style={{ fontSize: '0.9rem' }} type='button' onClick={handleClick} disabled={showPopup1 || alert || alert1}>
              Cancel
            </button>
          </div>
        </div>
      </form>
      {showPopup1 && (
        <div className="popup mt-4">
          <div className="popup-content d-flex justify-content-center align-items-center" style={{ boxShadow: '10px 40px 60px rgba(0, 0, 0, 0.1)', border: '1px solid #fc692a' }}>
            <p>{message}</p>
            <button className='border-0 rounded text-white m-3' onClick={handleClosePopup2}>OK</button>
          </div>
        </div>
      )}
      {alert && (
        <div className="popup" style={{ marginTop: '60px', width: '350px' }}>
          <div className="popup-content d-flex justify-content-center align-items-center" style={{ boxShadow: '10px 40px 60px rgba(0, 0, 0, 0.1)', border: '1px solid #fc692a' }}>
            <p>Old M-pin & New M-pin should not be Same</p>
            <button className='border-0 rounded text-white m-3' onClick={handleClosePopup1}>OK</button>
          </div>
        </div>
      )}
      {alert1 && (
        <div className="popup mt-5">
          <div className="popup-content d-flex justify-content-center align-items-center" style={{ boxShadow: '10px 40px 60px rgba(0, 0, 0, 0.1)', border: '1px solid #fc692a' }}>
            <p>New M-pin & Confirm M-pin should be Same</p>
            <button className='border-0 rounded text-white m-3' onClick={handleClosePopup1}>OK</button>
          </div>
        </div>
      )}
           {showPopup && (
            <div className="popup shadow mt-4 ms-5">
              <div className="popup-content p-1">
                <label className='form-label d-flex align-items-center ms-3'>
                  Enter OTP received for {maskedNumber}
                </label>
                <input
                  className='form-input w-100 m-1'
                  type="text"
                  maxLength={8}
                  placeholder="Enter OTP Number"
                  required
                  name="otp"
                  onChange={handleOtpChange}
                  value={otp}
                />
                <span style={{ color: "#fc692a", textAlign: 'center' }}>{message}</span>
                <div className='d-flex justify-content-between align-items-center mt-1'>
                  {timerActive ? (
                    <div className="timer m-1">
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
                  >
                    Submit
                  </button>
                  <button
                    className='border-0 rounded text-white m-1'
                    onClick={handleCancelPopup}
                  >
                    Cancel
                  </button>
                </div>
              </div>
            </div>
          )}

                  {loading && (
                    <div className="loading-overlay">
                      <div className="loading-popup">
                        <span className="spinner-border spinner-border-sm" role="status" aria-hidden="true"></span>
                        <span>Please wait</span>
                      </div>
                    </div>

                  )}
    </div>
  </div>
  );
}

export default Changempin;
