import React, { useState, useEffect } from 'react';
import { getRouterUrl,getDburl } from '../configloader';
import '../Loginpage/CtopupLogin.css';
import '../SelfCare/CreateDealer.css';
import '../SelfCare/Dealerstatus.css';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faEye, faEyeSlash } from '@fortawesome/free-solid-svg-icons';
const Recharge = () => {
  const usermsidn = localStorage.getItem("ctopupmsisdn");
  let cleanedPhoneNumber = '';
  let mobileNumber = '';
  let maskedNumber = '';
  let last4Digits = '';

  if (usermsidn) {
    cleanedPhoneNumber = usermsidn.replace(/"/g, '');
    mobileNumber = cleanedPhoneNumber;
    last4Digits = mobileNumber.slice(-4);
    maskedNumber = last4Digits.padStart(mobileNumber.length, "*");
  }




  const [showPassword, setShowPassword] = useState(false);
  const[transaction,setTransaction] = useState([]);
   const[txnid,settxnid] = useState("");
   const[dealercomm,setdealercomm] = useState("");
    const[dlrBlncafter,setdlrBlncafter] = useState("");
     const[dlrblncbefore,setdlrblncbefore] = useState("");
      const[Amount,setAmount] = useState("");
   const [showPopup2,setShowPopup2] = useState(false);
  const [errors, setErrors] = useState({});
  const [showPopup, setShowPopup] = useState(false);
  const [showPopup1, setShowPopup1] = useState(false);
  const [recharge, setRecharge] = useState("");
  const [shownotPopup, setShownotPopup] = useState(false);
  const [otppop, setOtppop] = useState(false);
  const [otp, setOtp] = useState('');
  const [otpmessage, setOtpMessage] = useState('');
  const [message, setMessage] = useState('');
  const [inputs, setInputs] = useState({
   
    msisdn: "",
    amount: "",
    mpin: "",
    src_msisdn: mobileNumber,
    // iccid:'888855666',
    // transactionId:'',
   
  });

const [routerUrl, setRouterUrl] = useState("");
   const [dburl, setDburl] = useState("");
    
    
      useEffect(() => {
        const fetchRouterUrl = async () => {
          try {
            const url = await getRouterUrl();
                 const dburl = await getDburl();
            setRouterUrl(url);
          setDburl(dburl);
          } catch (error) {
            console.error("Error fetching base URL:", error);
          }
        };
     
        fetchRouterUrl();
      }, []);


  // const getrechargeRequestTypeString = (rechargeRequestType) => {
  //   switch (rechargeRequestType) {
  //     case '1':
  //       return 'TopUp';
  //     case '2':
  //       return 'Recharge';
  //     default:
  //       return 'Unknown';
  //   }
  // };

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

  const handleOkPopup1 = () => {
    setShownotPopup(false);
  };

  const handleOtpChange = (e) => {
    const { name, value, type } = e.target;
    let processedValue = value;
    if (type === "tel") {
      processedValue = value.replace(/\D/g, "");
    }
    setOtp(processedValue);
  };
const handleChange = (e) => {
  const { name, value } = e.target;
  let processedValue = value;

  // Apply numeric-only logic only on required fields
  if (name === "mobile" || name === "amount" || name === "msisdn" || name === "mpin") {
    processedValue = value.replace(/\D/g, "").slice(0, 10);
  }

  setInputs((prevInputs) => ({
    ...prevInputs,
    [name]: processedValue,
  }));

  setErrors({ ...errors, [name]: "" });
};

  // 1st step Send OTP // 

  const fetchSendOtp = async () => {
    const OPTIONS = {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
         body: JSON.stringify({ msisdn:cleanedPhoneNumber, operation: '10069' , topic: "Recharge"})
  };

    try {
      const response = await fetch(`${dburl}/masterdata-db-api/sendOtp`, OPTIONS);
      const data = await response.json();
    
      if (data.status == 200) {
        setShowPopup1(true);
        setTimerActive(true);
      } else {
        setOtp('');
        setShowPopup1(false);
      }
    } catch (error) {
      console.error("Error fetching circles:", error);
    }
  };

  // 2nd step Validate OTP
  const fetchValidateOtp = async () => {
    const OPTIONS = {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
    };
    try {
      const response = await fetch(`${dburl}/masterdata-db-api/validateOtp?otp=${otp}&operation=10069&msisdn=${cleanedPhoneNumber}`, OPTIONS);
      const data = await response.json();
  
      setOtpMessage(data.message);
      if (data.status == 200) {
        handleSubmit1();
        setShowPopup1(false);
        setOtpMessage(false);
      } else {
        setOtp('');
        setOtppop(true);
        setOtpMessage(data.message);
      }
    } catch (error) {
      console.error("Error fetching circles:", error);
    }
  };

const handleSubmit = async (event) => {
  event.preventDefault();

  setOtppop(false);
  setTimerActive(true);
  setSeconds(60);
  setMessage("");
  setOtpMessage(false);

  let formIsValid = true;
  const newErrors = {};

  // Validation
  if (!inputs.msisdn?.trim()) {
    newErrors.msisdn = "Destination MSISDN is required";
    formIsValid = false;
  }


  if (!inputs.amount?.trim()) {
    newErrors.amount = "Amount is required";
    formIsValid = false;
  }

  if (!inputs.mpin?.trim()) {
    newErrors.mpin = "MPIN is required";
    formIsValid = false;
  }

  // Show errors and stop submit
  if (!formIsValid) {
    setErrors(newErrors);
    return;
  }

  // API call
     setTimerActive(true);
    setSeconds(60);
    fetchSendOtp();
    setOtp("");
    setOtppop("");
    setOtpMessage(false);
};


  const handleSubmit1 = async () => {
    const OPTIONS = {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(inputs),
    };

    try {
      const response = await fetch(`${routerUrl}/ctopup-franchise-gui/recharge`, OPTIONS);
      const data = await response.json();
  settxnid(data.data.transactionId === 0 ? "N/A" : data.data.transactionId);
    setdealercomm(data.data.dealerCommission);
    setdlrBlncafter(data.data.dealerBalanceAfter);
    setdlrblncbefore(data.data.dealerBalanceBefore);    
      setAmount(data.data.price);

    
    if (data.data.statusCode === 2000) {
  setShowPopup2(true);     // success popup
  setShowPopup(false);     // hide error popup
  setRecharge(data.message);
} else {
  setShowPopup2(false);    // hide success popup
  setShowPopup(true);      // show error popup
  setRecharge(data.message);
}

    } catch (error) {
      console.error("Error fetching circles:", error);
    }
  };

  const handleCancel = () => {
    setInputs("");
    window.location.reload('');

  };

  const handleOkPopup = () => {
window.location.reload("");
  };
  

  return (
 <div className='main ms-3 ' style={{marginLeft:"5px"}}>
      <div className='card me-3 ms-lg-5 mt-4' style={{ backgroundColor: 'lightgray', border: '0px solid #fc692a',width:"87%" }}>
         <div className='heading-wallet  mb-2  m-2 '>
        <h4 style={{ color: "#000", textAlign: 'left',padding:"5px",marginLeft:"2px"}}>Recharge</h4>
        </div>
        <form onSubmit={handleSubmit}>
         <div className='row  align-items-center justify-content-center '>
            <label className="form-label col-md-3  col-10">Destination Msisdn <span style={{ color: '#fc692a' }}>*</span>
              <input className='form-input'
               placeholder='Enter Destination Msisdn'
                name="msisdn"
                maxLength={10}
                value={inputs.msisdn}
                onChange={handleChange}
                disabled={showPopup || shownotPopup || showPopup1}
              />
              {errors.msisdn && <p style={{ color: "#fc692a" }}>{errors.msisdn}</p>}
            </label>
            <label className="form-label col-md-3 col-10">Amount <span style={{ color: '#fc692a' }}>*</span>
              <input className='form-input'
               placeholder='Enter Amount'              
                value={inputs.amount}
                name="amount"
                onChange={handleChange}
                disabled={showPopup || shownotPopup || showPopup1}
              />
              {errors.amount && <p style={{ color: "#fc692a" }}>{errors.amount}</p>}
            </label>

  <label className="form-label col-md-4 col-10 ms-3 mt-3">
    Mpin <span style={{ color: "#fc692a" }}>*</span>
    <div className="position-relative date-input-width1 ">
      <input
        className="form-input "
        placeholder="Enter Mpin"
        value={inputs.mpin}
        name="mpin"
        type={showPassword ? "text" : "password"}
        maxLength={6}
        disabled={showPopup || shownotPopup || showPopup1}
        onChange={handleChange}
      />
      {errors.mpin && <p style={{ color: "#fc692a" }}>{errors.mpin}</p>}
      <FontAwesomeIcon
        icon={showPassword ? faEye : faEyeSlash}
        className="eye-icon1"
        onClick={() => setShowPassword(!showPassword)}
      />
    </div>
  </label>

          </div>
   

          <div className='row m-1 ms-5 d-flex align-items-center justify-content-center '>
            <div className='col ms-5 mt-3 align-items-center justify-content-center'>
              <button
                className='border-0 rounded px-2 py-1 text-white m-1 mb-5'
                style={{ fontSize: '0.9rem' }}
                type="submit"
                disabled={showPopup || shownotPopup || showPopup1 || showPopup2}
              >
                Submit
              </button>
              <button
                className='border-0 rounded px-2 py-1 text-white m-1 ms-3'
                style={{ fontSize: '0.9rem' }}
                type="button"
                onClick={handleCancel}
             
              >
                Cancel
              </button>
            </div>
          </div>
        </form>

        {showPopup1 && (
          <div className="popup" style={{ marginTop: '60px', width: '350px' }}>
            <div className="popup-content p-2">
              <label className='form-label d-flex align-items-center ms-3'>Enter Otp Received for the {maskedNumber}</label>
              <input className='form-input w-100'
                type="tel" placeholder="Enter Otp Number"
                required
                maxLength={8}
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


{showPopup && (
  <div className="popup mt-5" style={{ width: '350px' }}>
    <div className="popup-content d-flex justify-content-center align-items-center"  style={{
          boxShadow: "0px 4px 20px rgba(0, 0, 0, 0.1)",
          border: "1px solid #fc692a",
          borderRadius: "10px",
          padding: "20px",
          backgroundColor: "#fff",
        }}>
    <p className='m-2'>
    {recharge} 
      </p> 
           <button
        className='border-0 rounded text-white m-3'
        onClick={handleOkPopup}>OK</button>
    </div>
  </div>
)}


{
  showPopup2 && (
    <div className="popup mt-5" style={{ width: "450px" }}>
      <div
        className="popup-content d-flex flex-column justify-content-center"
        style={{
          boxShadow: "0px 4px 20px rgba(0, 0, 0, 0.1)",
          border: "1px solid #fc692a",
          borderRadius: "10px",
          padding: "20px",
          backgroundColor: "#fff",
        }}
      >
        <h5 className="text-center mb-3" style={{ color: "#fc692a" }}>
         {recharge} ✓
        </h5>

        <div style={{ lineHeight: "1.6" }}>
          <p><strong>Transaction ID:</strong> {txnid}</p>
          <p><strong>Amount:</strong> ₹{Amount}</p>
          <p><strong>Dealer Commission:</strong> ₹{dealercomm}</p>
          <p><strong>Balance Before:</strong> ₹{dlrblncbefore}  <b>/</b> <strong>Balance After:</strong> ₹{dlrBlncafter}</p>
          <p></p>
        </div>

        <button
          className="border-0 rounded text-white mt-3"
          style={{
            backgroundColor: "#fc692a",
            padding: "8px 20px",
            alignSelf: "center",
          }}
          onClick={handleOkPopup}
        >
          OK
        </button>
      </div>
    </div>
  )
}

   
        {shownotPopup && (
          <div className="popup mt-2">
            <div className="popup-content d-flex justify-content-center align-items-center" style={{ boxShadow: '10px 40px 60px rgba(0, 0, 0, 0.1)', border: '1px solid #fc692a' }}>
              <p>Please check the Denomination</p>
              <button
                className='border-0 rounded text-white m-3'
                onClick={handleOkPopup1}>OK</button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Recharge;