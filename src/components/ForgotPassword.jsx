// import React, { useState, useEffect } from "react";
// import Baseurl from './Baseurl';
// import './Loginpage/CtopupLogin.css';
// import './TransactionStatus/Dealerstatus.css';
// import { Link } from "react-router-dom";
 
// const ForgotPassword = () => {
//   const [errors, setErrors] = useState({});
//   const [hrmsid, setHrmsid] = useState("");
//   const [isBlur , setIsBlur] = useState(false);
//   // const [validateOtp, setValidateOtp] = useState("");
//   const [msisdn, setMsisdn] = useState("");
//   const [isSubmitting , setIsSubmitting] = useState(false)
//   const [isSubmitting1 , setIsSubmitting1] = useState(false)
//   const usermsdin = localStorage.getItem("mssdin");
//   const mobileNumber = usermsdin?.replace(/"/g, "") || "";
//   const [otpValidated, setOtpValidated] = useState(false);
//   // const [mobileNumber1, setMobilenumber1] = useState([]);
//   const [username, setUsername] = useState("");
//   const [showCard, setShowCard] = useState(true);
//   const [showCard1, setShowCard1] = useState(false);
//   const [new_password, setNew_password] = useState("");
//   const [confirmPassword, setConfirmPassword] = useState("");
//   const [showPopup, setShowPopup] = useState(false);
//   const [showPopup1, setShowPopup1] = useState(false);
//   const [showPopup2, setShowPopup2] = useState(false);
//   const [otp, setOtp] = useState("");
//   const [forgotPassword, setForgotPassword] = useState("");
//   const [otppop, setOtppop] = useState(false);
//   const [operation, setOperation] = useState("forget_password");
//   const [message, setmessage] = useState('');
//   const [otpmessage, setOtpmessage] = useState('');
//   const [password, setPassword] = useState("");
//   const [confirm, setConfirm] = useState("");
//   const [passwordError, setPasswordError] = useState("");
//   const [input, setInput] = useState([]);
 
//   const [passwordError1, setPasswordError1] = useState("");
 
  
//   const last4Digits = msisdn.slice(-4);
//   const maskedNumber = last4Digits.padStart(msisdn.length, "*");
 
 
 
 
//   const handleSubmit = async (e) => {
//     e.preventDefault();
    
 
//     // Form validation
//     const newErrors = {};
//     if (!hrmsid.trim()) {
//       newErrors.hrmsid = "Hrms Id is required";
//     }
//     if (!username.trim()) {
//       newErrors.username = "Username is required";
//     }
//     setErrors(newErrors);
 
//     // If form is valid, generate OTP
//     if (Object.keys(newErrors).length === 0) {
//       await validateUser();
//     }
//   };
 
//   // Timer State ///
 
//   const [timerActive, setTimerActive] = useState(false);
//   const [seconds, setSeconds] = useState(60); // 3 minutes in seconds
 
//   useEffect(() => {
//     if (timerActive && seconds > 0) {
//       const timerId = setInterval(() => {
//         setSeconds(prevSeconds => prevSeconds - 1);
//       }, 1000);
//       return () => clearInterval(timerId);
//     } else {
//       setTimerActive(false);
//     }
//   }, [timerActive, seconds]);
 
 
//   const ResendOtp = () => {
//     setTimerActive(true);
//     setSeconds(60);
//     generateOTP(msisdn);
//   }
 
 
 
//   const validateUser = async () => {
 
//     const OPTIONS = {
//       method: "POST",
//       headers: { "Content-Type": "application/json" },
//       body: JSON.stringify({ hrmsid, username }),
//     };
 
//     try {
//       const response = await fetch(
//         `${Baseurl}/ctopup-user-api/forgetPassword?hrmsid=${hrmsid}&username=${username}`,
//         OPTIONS
//       );
//       const data1 = await response.json();
//       console.log("1 step result :" + JSON.stringify(data1));
//       setIsSubmitting(false);
//       if (data1.status === 200) {
//         setIsSubmitting(false);
//         setMsisdn(data1.data.mobileNumber);
//         console.log();
//         generateOTP(data1.data.mobileNumber);
//       } else {
//         setIsSubmitting(false);
//         setShowPopup1(true)
//         setForgotPassword(data1.message);
//       }
//     } catch (error) {
//       console.error("Error fetching data:", error);
//     }
//   };
 
//   //  Send otp //
 
//   const generateOTP = async (msisdn) => {
//     console.log(msisdn);
//     const OTP_OPTIONS = {
//       method: "POST",
//       headers: { "Content-Type": "application/json" },
//     };
 
//     try {
//       const response = await fetch(
//         `${Baseurl}/ctopup/otpGenerate?msisdn=${msisdn}&operation=forgot_Password`,
//         OTP_OPTIONS
//       );
//       const data = await response.json();
//       console.log(data);
//       setIsSubmitting(true);
//       if (data.status === 200) {
//         setIsSubmitting(false);
//         setShowPopup(true);
//         setTimerActive(true);
//       } else {
//         setIsSubmitting(false);
//         setShowPopup1(data.message);
//         setOtp('');
//         setShowPopup(false);
//       }
//     } catch (error) {
//       console.error("Error fetching circles:", error);
 
//     }
//   };
 
 
 
//   // Validate otp api //
 
//   const fetchValidateOtp = async () => {
//     const OPTIONS = {
//       method: "POST",
//       headers: { "Content-Type": "application/json" },
//     };
//     try {
//       const response = await fetch(
//         `${Baseurl}/ctopup/validateOtp?otp=${otp}&operation=forgot_Password&msisdn=${msisdn}`,
//         OPTIONS
//       );
//       const data1 = await response.json();
//       console.log(data1);
     
//       // setOtpmessage(data.message);
//       if (data1.status == 200) {
//         setShowPopup(false);
//         setShowCard1(true);
//         setShowCard(false);
       
//         setOtppop(true)
//         setOtpmessage(data1.message);
//         setOtp("");
//       }
//       else {
//         setOtppop(true)
//         setOtpmessage(data1.message);
//         setOtp('');
//       }
//     } catch (error) {
 
//       console.error("Error fetching validate otp:", error);
//       // Handle error condition, such as showing an error message to the user
//     }
 
//   };
//   const changePassword = async (event) => {
//     event.preventDefault();
//     const newErrors = {};
//     if (!new_password.trim()) {
//       newErrors.new_password = "New password is required";
//     }
//     if (!confirmPassword.trim()) {
//       newErrors.confirmPassword = "Confirm password is required";
//     }
//     setErrors(newErrors);
//     if (new_password.trim() && confirmPassword.trim()) {
//       const OPTIONS = {
//         method: "POST",
//         headers: { "Content-Type": "application/json" },
//         body: JSON.stringify({ operation, new_password, hrmsid, username }),
//       };
//       if (new_password === confirmPassword) {
//         if (validatePassword(new_password)) {
//           setPasswordError("");
//           try {
//             const response = await fetch(
//               `${Baseurl}/ctopup-user-api/changePassword`,
//               OPTIONS
//             );
//             const data = await response.json();
//             setForgotPassword(data.message);
//             if (data.status == 200) {
//               setShowCard(false);
//               setShowPopup1(true);
//               setShowCard1(true);
//             } else {
//               setShowCard(false);
//               setShowPopup2(true);
//               setShowCard1(true);
//             }
//           } catch (error) {
//             console.error("Error fetching password:", error);
//           }
//         } else {
//           setPasswordError(
//             "Password must contain 1[A-Z],1[0-9],1[$@..] & minlength 8 ."
//           );
//         }
//       } else {
//         setShowPopup2(true);
//         setForgotPassword("New password and confirm password do not match.");
//       }
//     }
//   };
 
 
//   // Update handleCancelPopup function to reset OTP validation status
//   const handleCancelPopup = () => {
 
 
//     window.location.reload();
 
    
//   };
 
//   const handleChangeHrmsid = (event) => {
//     setHrmsid(event.target.value);
//   };
 
//   const handleChangepass = (event) => {
//     const { name, value } = event.target;
 
    
//     if (name === "new_password") {
//       setNew_password(value);
//       if (!validatePassword(value)) {
//         setIsSubmitting1(false);
//         setPasswordError(
//           "Password must contain 1[A-Z],1[0-9],1[$@..] & minlength 8 ."
//         );
//       } else {
//         setPasswordError("");
//       }
//     } else if (name === "new_password") {
//       setConfirm(value);
//     }
 
//   };
//       const validatePassword = (password) => {
//       const capitalLetter = /[A-Z]/;
//       const number = /[0-9]/;
//       const specialSymbol = /[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]+/;
      
//       return (
//         capitalLetter.test(password) &&
//         number.test(password) &&
//         specialSymbol.test(password) &&
//         password.length >= 8
//       );
//     };
 
//   const handleChangepass1 = (event) => {
//     setConfirmPassword(event.target.value);
//   };
 
//   const handleChangeUsername = (event) => {
//     setUsername(event.target.value);
//   };
 
//   const handleOtpChange = (e) => {
//     const { name, value, type } = e.target;
//     let processedValue = value;
  
//     if (type === "tel") {
//       processedValue = value.replace(/\D/g, "");
//       processedValue = processedValue.slice(0, 4);
//     }
  
//     setOtp(processedValue.trim());
//   };
  
 
//   // const handleClosePopup = () => {
//   //   Handle close popupopup2p action
//   //   fetchValidateOtp(mobileNumber);
//   // };
 
//   const handleClosePopup = () => {
//     if (otp !== '') {
//       fetchValidateOtp();
//       setmessage('');
//     }
 
//     else {
//       setmessage('otp is required');
//     }
//   };
 
 
 
//   const handleOkPopup = () => {
//     window.location.href = "/";
//   };
//   const handleOkPopup2 = () => {
//   setShowPopup2(false);
  
//   };
//   const handleOkPopup1 = () => {
//     window.location.href = "/";
//   };
 
//   const blurClass = (isBlur || showPopup) ? 'blur-form' : '';
 
//   const formStyles = {
//     filter: (isBlur || showPopup || showPopup1) ? 'blur(3px)' : 'none', // Apply the blur effect conditionally
//     pointerEvents: (isBlur || showPopup || showPopup1 ) ? 'none' : 'auto', // Disable pointer events conditionally
//   };
 
 
 
//   return (
//     <div className='backgroundimg '>
//       <div style={formStyles}  className={`${blurClass}d-flex justify-content-center align-items-center p-5`} disabled={isBlur} >
//         {showCard && (
//           <div
//             className="card  mt-5 me-3"
//             style={{ background: "lightgray", border: "1px solid #fc692a" }}
//           >
//             <h4
//               style={{
//                 backgroundColor: "#fc692a",
//                 color: "#fff",
//                 textAlign: "center",
//                 padding: "5px",
//               }}
//             >
//               Forgot Password{" "}
//             </h4>
//             <form onSubmit={handleSubmit} className="mx-5">
//               <div className="mx-2 d-flex  flex-column justify-content-center">
//                 <label className="form-label   ">
//                   Hrms Id
//                   <span style={{ color: "#fc692a" }}>*</span> <br />
//                   <input
//                     className="form-input w-100"
//                     type="text"
//                     placeholder="Enter Hrms Id"
//                     required
//                     onChange={handleChangeHrmsid}
//                     name="hrmsid"
//                     value={hrmsid}
//                   />
//                   {errors.hrmsid && (
//                     <p className="error-message" style={{ color: "#fc692a" }}>
//                       {errors.hrmsid}
//                     </p>
//                   )}
//                 </label>
                
//                 <label className="form-label ">
//                   Username
//                   <span style={{ color: "#fc692a" }}>*</span>
//                   <input
//                     className="form-input  w-100"
//                     type="text"
//                     placeholder="Enter Username"
//                     onChange={handleChangeUsername}
//                     required
//                     name="username"
//                     value={username}
//                   />
//                   {errors.username && (
//                     <p className="error-message" style={{ color: "#fc692a" }}>
//                       {errors.username}
//                     </p>
//                   )}
//                 </label>
//               </div>
            
//               <div className="row m-2">
//                 <div className="col d-flex justify-content-center">
//                   <button
//                     className="border-0 rounded px-3 py-1 text-white m-2"
//                     type="submit"
//                     disabled={isSubmitting}
//                   >
//                     Submit
//                   </button>
//                   <button
//                     className="border-0 rounded px-3 py-1 text-white m-2"
//                     type="button"
//                     onClick={handleCancelPopup}
//                   >
//                     Cancel
//                   </button>
//                  <span className="my-2 ms-3 ">
//                  <Link
//                     to='/'
//                   >
//                     Login
//                   </Link>
//                  </span>
//                 </div>
//               </div>
//             </form>
//           </div>
//         )}
//         {showCard1 && (
//           <form onSubmit={changePassword} >
//             <div
//               className="card  mt-5 me-3"
//               style={{ background: "lightgray", border: "1px solid #fc692a" }}
//             >
//               <h4
//                 style={{
//                   backgroundColor: "#fc692a",
//                   color: "#fff",
//                   textAlign: "center",
//                   padding: "5px",
//                 }}
//               >
//                 Forgot Password
//               </h4>
//               <div  className="mx-5 d-flex  flex-column justify-content-center">
//                 <label className="form-label" >
//                   New Password
//                   <span style={{ color: "#fc692a" }}>*</span>
//                   <input
//                     className="form-input w-100 "
//                     type="text"
//                     placeholder="Enter New password"
//                     required
//                     onChange={handleChangepass}
//                     name="new_password"
//                     value={new_password}
//                   />
//                   {passwordError && (
//           <p className="mx-3">
//             Error:{" "}
//             <span
//               style={{ color: "#fc692a", textAlign: "center" }}
//               className="mx-2"
//             >
//               {passwordError}
//             </span>
//           </p>
//         )}
//                 </label>
//                 <br />
//                 <label className="form-label" style={{marginTop:'-20px'}}>
//                   Confirm Password
//                   <span style={{ color: "#fc692a" }}>*</span>
//                   <input
//                     className="form-input w-100 "
//                     type="password"
//                     placeholder="Enter confirm Password"
//                     onChange={handleChangepass1}
//                     required
//                     name="confirmPassword"
//                     value={confirmPassword}
//                   />
//                   {errors.username && (
//                     <p className="error-message" style={{ color: "#fc692a" }}>
//                       {errors.username}
//                     </p>
//                   )}
//                 </label>
 
 
//               </div>
 
//               <div className="row m-2">
//                 <div className="col d-flex justify-content-center">
//                 <button
//   className={`border-0 rounded px-3 py-1 text-white m-2`}
//   type="submit"
 
// >
//   Submit
// </button>
//                   <button
//                     className="border-0 rounded px-3 py-1 text-white m-2"
//                     type="button"
//                     onClick={handleCancelPopup}
//                   >
//                     Cancel
//                   </button>
//                 </div>
//               </div>
//             </div>
//             {showPopup1 && (
//               <div className="popup2 d-flex justify-content-center align-items-center ">
//                 <div
//                   className="popup-content  d-flex justify-content-center align-items-center "
//                   style={{
//                     boxShadow: "1px 4px 6px rgba(0, 0, 0, 0.1)",
//                     border: "1px solid #fc692a",
                
//                   }}
//                 >
//                   <p>{forgotPassword}</p>
//                   <button
//                     className="border-0 rounded text-white m-3 "
//                     onClick={handleOkPopup}
//                     type="button"
//                   >
//                     OK
//                   </button>
//                 </div>
//               </div>
//             )}
//               {showPopup2 && (
//               <div className="popup2 d-flex justify-content-center align-items-center ">
//                 <div
//                   className="popup-content  d-flex justify-content-center align-items-center "
//                   style={{
//                     boxShadow: "1px 4px 6px rgba(0, 0, 0, 0.1)",
//                     border: "1px solid #fc692a",
                  
//                   }}
//                 >
//                   <p>{forgotPassword}</p>
//                   <button
//                     className="border-0 rounded text-white m-3 "
//                     onClick={handleOkPopup2}
//                     type="button"
//                   >
//                     OK
//                   </button>
//                 </div>
//               </div>
//             )}
//           </form>
//         )
//         }
//       </div>
//       {showPopup && (
//                 <div className="popup1 " >
//                   <div className="popup-content1 p-2  "  >
//                     <label
//                       className='form-label d-flex align-items-center ms-3'>Enter Otp Received for the {maskedNumber}</label>
//                     <input className='form-input  w-100 '
//                       type="tel"
//                        placeholder="Enter Otp Number"
//                       required
//                       name="otp"
//                       max={4}
//                       pattern="[0-9]*"
//                       onChange={handleOtpChange}
//                       value={otp}
//                     />
//                     <span style={{ color: "#fc692a", textAlign: 'center' }}>{message}</span>
//                     <div className='d-flex justify-content-between align-items-center mt-1'>
//                       {timerActive ? (
//                         <div className="timer m-1 ">
//                           Time Remaining: {Math.floor(seconds / 60)}:{seconds % 60 < 10 ? `0${seconds % 60}` : seconds % 60}
//                         </div>
//                       ) : (
//                         <span style={{
//                           textDecoration: 'underline', color: 'blue',
//                           cursor: 'pointer'
//                         }} onClick={ResendOtp}>
//                           Resend OTP
//                         </span>
//                       )}
//                       {otppop ? <span style={{ color: "#fc692a", textAlign: 'center' }}>{otpmessage}</span> : ''}
//                     </div>
//                     <div className='d-flex justify-content-end mt-2'>
//                       <button
//                         className='border-0 rounded text-white m-1'
//                         onClick={handleClosePopup}
//                         type="button"
 
//                       >
//                         Submit
//                       </button>
//                       <button
//                         className='border-0 rounded text-white m-1'
//                         onClick={handleCancelPopup}
//                         tpopup2ype="button"
//                       >
//                         Cancel
//                       </button>
//                     </div>
 
//                   </div>
 
//                 </div>
//               )}
//               {showPopup1 && (
//                 <div className="popup1 ">
//                   <div className="popup-content button  d-flex justify-content-center align-items-center" style={{ boxShadow: '10px 40px 60px rgba(0, 0, 0, 0.1)', border: '1px solid #fc692a' }}>
//                     <p>{forgotPassword}</p>
//                     <button
//                       className='border-0 rounded text-white m-3 '
//                       onClick={handleOkPopup1} type="button">OK</button>
 
//                   </div>
//                 </div>
//               )}
//     </div>
//   );
// };
 
// export default ForgotPassword;