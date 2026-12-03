// import React, { useState, useEffect } from 'react'
// import Baseurl from '../Baseurl';
// import '../Loginpage/CtopupLogin.css';
// import '../TransactionStatus/Dealerstatus.css';
// import { Link } from 'react-router-dom';
// const ChangePass = () => {
 
//   const username = localStorage.getItem('username');
//   const username1 = username.replace(/"/g, '');
//   const Password  = localStorage.getItem('Password');
//   let old_password = "";
// if (Password){
//     old_password = Password.replace(/"/g, '');
// }
  
//   const hrmsId = localStorage.getItem('hrmsid');
//   const hrmsId1 = hrmsId.replace(/"/g, '');
//   const usermsdin = localStorage.getItem('mssdin');
//   const usermssdin = usermsdin.replace(/"/g, '');
//   const [otpmessage, setOtpMessage] = useState('');
//   const [showPopup, setShowPopup] = useState(false);
//   const [otp, setOtp] = useState('');
//   const [otppop, setOtppop] = useState(false);
//   const [message, setmessage] = useState('');
//   const [changepassword, setChangepassword] = useState('');
//   const [showPopup1, setShowPopup1] = useState('');
//   const [password1,setPassword] = useState(false);
//   const [confirm,setConfirm] = useState('');
//   const cleanedPhoneNumber = usermsdin.replace(/"/g, '');
 
// const mobileNumber =usermsdin.replace(/"/g, '');
 
//   const last4Digits = mobileNumber.slice(-4);
//   const maskedNumber = last4Digits.padStart(mobileNumber.length, "*");
 
 
  
 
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
//     fetchSendOtp();
//     setOtpMessage(false);
//   }
 
// console.log(old_password)
 
//   const [input, setInput] = useState({
 
//     hrmsid: hrmsId1,
//     username: username1,
//     old_password: old_password,
//     new_password: "",
//     operation: "change_password",
//     ConfirmPassword: "",
 
//   })
 
 
//   const handleClosePopup = () => {
 
//     if (otp !== '') {
//       fetchValidateOtp();
//       setmessage('');
 
//     }
//     else {
 
 
//       setmessage('otp is required');
//     }
//   }
//   const handleCancelPopup = () => {
//     // setOtp('');
//     // setShowPopup(true);
//     // setmessage('');
//     window.location.reload();
 
//   }
 
 
//   const handleOtpChange = (e) => {
//     const { name, value, type } = e.target;
//     let processedValue = value;
//     if (type === "tel") {
//       processedValue = value.replace(/\D/g, "");
//     setOtp(processedValue);
//   }
// }
 
// const [validationErrors, setValidationErrors] = useState({
//   new_password: '',
//   ConfirmPassword: '',
// });
//   const handleChange2 = (e) => {
//     const { name, value, type } = e.target;
 
 
//     if (type === "password" && name === "new_password") {
//       // Password validation
//       const regexCapital = /[A-Z]/;
//       const regexNumber = /\d/;
//       const regexSpecial = /[!@#$%^&*(),.?":{}|<>]/;
//       const regexMinLength = /^.{8,}$/;
 
//       const hasCapital = regexCapital.test(value);
//       const hasNumber = regexNumber.test(value);
//       const hasSpecial = regexSpecial.test(value);
//       const hasMinLength = regexMinLength.test(value);
 
//       setValidationErrors((prev) => ({
//         ...prev,
//         new_password:
//           (!hasCapital ? 'Contains both lower (a-z) and upper case letters (A-Z) ' : '') +
//           (!hasNumber ? ' one number (0-9)  ' : '') +
//           (!hasSpecial ? ' one  symbol ($%&^*@#) ' : '') +
//           (!hasMinLength ? 'Contains at least 8 characters ' : ''),
 
//           // Passwords must have upper and lower case letters,
//           //  at least 1 number and special character,
//           //   not match or contain email,
//           //    and be at least 8 characters long.
//           //    Secure password tips:
 
//           //    More than 8 characters
//           //    Both lowercase and uppercase letters
//           //    At least one numeric character
 
//       }));
//     }
//     if (type === "password" && name === "ConfirmPassword") {
//       // Password validation
//       const regexCapital = /[A-Z]/;
//       const regexNumber = /\d/;
//       const regexSpecial = /[!@#$%^&*(),.?":{}|<>]/;
//       const regexMinLength = /^.{8,}$/;
 
//       const hasCapital = regexCapital.test(value);
//       const hasNumber = regexNumber.test(value);
//       const hasSpecial = regexSpecial.test(value);
//       const hasMinLength = regexMinLength.test(value);
 
//       setValidationErrors((prev) => ({
//         ...prev,
//         ConfirmPassword:
//         (!hasCapital ? 'Contains both lower (a-z) and upper case letters (A-Z) ' : '') +
//         (!hasNumber ? ' one number (0-9)  ' : '') +
//         (!hasSpecial ? ' one  symbol ($%&^*@#) ' : '') +
//         (!hasMinLength ? 'Contains at least 8 characters ' : ''),
//       }));
//     }
//     let processedValue = value;
//     if (type === "password") {
//       processedValue = value.replace(/\D/g, "");
//       processedValue = processedValue.slice(0, 10);
//     }
//     setInput((prev) => {
      
//       return { ...prev, [name]: value.trimStart() };
//     })
 
   
//   };
//   console.log(input);
 
 
 
//   const handleOkPopup = () => {
//     window.location.href = "/";
//   };
  
 
 
 
//   const handleMobileNumberSubmit = (e) => {
//     console.log(validationErrors.new_password);
//     e.preventDefault();
//     if (
//     input.old_password !== input.new_password  
      
//     ) {
//       if  
//       (input.new_password === input.ConfirmPassword)
//     {
//       if( validationErrors.new_password === ''){
//       fetchSendOtp();
//       setShowPopup(true);
//       setPassword(false);
//       }
//     }
//     else {
//       setConfirm('NewPassword and ConfirmPassword should be same');
//       setPassword(true);
//     }
//     }
//     else {
//       setConfirm("NewPassword should not be same as Old Password");
//       setPassword(true);
  
//     }
  
 
//   }
 
 
 
//   // Send Otp  API   //
 
//   const fetchSendOtp = async () => {
 
//     const OPTIONS = {
//       method: 'POST',
//       headers: { 'Content-Type': 'application/json' },
//     };
//     try {
//       const response = await fetch(`${Baseurl}/ctopup/otpGenerate?msisdn=${cleanedPhoneNumber}&operation=changepassword`, OPTIONS);
//       const data = await response.json();
//       console.log(data)
 
//       if (data.status == 200) {
//         setShowPopup(true);
//         setTimerActive(true);
//       }
 
 
//       else {
//         setOtp('');
//         setShowPopup(false);
//       }
 
 
 
//     } catch (error) {
//       console.error("Error fetching circles:", error);
//     }
//   };
 
//   // Vaildate Otp   API    //
 
//   const fetchValidateOtp = async () => {
//     const OPTIONS = {
//       method: 'POST',
//       headers: { 'Content-Type': 'application/json' },
 
//     }
//     try {
//       const response = await fetch(`${Baseurl}/ctopup/validateOtp?otp=${otp}&operation=changepassword&msisdn=${cleanedPhoneNumber}`, OPTIONS);
//       const data = await response.json();
//       console.log(data);
//       setOtpMessage(data.message);
//       if (data.status === 200) {
//         fetchChangePassword();
//         setShowPopup(false);
//           setOtpMessage(false);
 
//       }
 
//       else {
//         setOtp('');
//         setOtppop(true);
//         setOtpMessage(data.message);
//       }
 
//     } catch (error) {
//       console.error("Error fetching circles:", error);
//     }
//   };
 
 
//   // Change Password  API //
 
//   const fetchChangePassword = async () => {
 
//     const data1 ={
//       hrmsid: input.hrmsid,
//       username: input.username,
//       old_password: input.old_password,
//       new_password: input.new_password,
//       operation: input.operation,
//       ConfirmPassword: input.ConfirmPassword,
//     }
//     const OPTIONS = {
//       method: 'POST',
//       headers: { 'Content-Type': 'application/json' },
//       body: JSON.stringify(data1),
//     };
//     try {
//       const response = await fetch(`${Baseurl}/ctopup-user-api/changePassword`, OPTIONS);
//       const data = await response.json();
//       console.log(data);
//       setChangepassword(data.message)
//       if (data.status == 200) {
//         setShowPopup1(true);
 
 
//       } else if (data.status == 404) {
//         setShowPopup1(true);
//         setChangepassword(data.message)
 
 
//       }
//       else if (data.status == 401) {
//         setShowPopup1(true);
//         setChangepassword(data.message)
 
 
//       }
//       else if (data.status == 400) {
//         setShowPopup1(true);
//         setChangepassword(data.message)
 
 
//       }
 
 
//     } catch (error) {
//       console.error("Error fetching circles:", error);
//       setShowPopup1(true);
   
//     }
//   };
 
 
//   return (
// <div className='p-5 backgroundimg'>
// <div className='card mt-3 me-3 col-6 ' style={{ background: 'lightgray', border: '1px solid #fc692a' }} >
//       <h4 style={{ backgroundColor: '#fc692a', color: '#fff', textAlign: 'center', padding: '5px' }}>Update Password </h4>
//       {/* <h5  style={{textAlign:'center',marginTop:'20px',fontWeight:'900'}}>Reset Login Id</h5> */}
//       <form onSubmit={handleMobileNumberSubmit}>
 
 
 
 
//         <div className='row m-2'>
//           {/* <label className='form-label col-4'>Old Password
//             <span style={{ color: '#fc692a' }}>*</span>
//             <input className='form-input '
//               type="password"
//               required
//               placeholder="Enter Old Password"
//               name="old_password"
             
//               value={input.old_password}
//               onChange={handleChange2}
 
//             />
//           </label> */}
//           <label className='form-label col-6'>New Password
//             <span style={{ color: '#fc692a' }}>*</span>
//             <input className='form-input '
//               type="password"
//               required
//               placeholder="Enter New Password"
//               name="new_password"
       
//               onChange={handleChange2}
//             />
//           {validationErrors.new_password && (
//           <span style={{ color: '#fc692a' }}>{validationErrors.new_password}</span>
//         )}
//           </label>
//           <label className='form-label col-6'>Confirm Password
//             <span style={{ color: '#fc692a' }}>*</span>
//             <input className='form-input '
//               type="password"
//               required
//               placeholder="Enter Confirm Password"
//               name="ConfirmPassword"
  
//               value={input.ConfirmPassword}
//               onChange={handleChange2}
//             />
//             {validationErrors.ConfirmPassword && (
//           <span style={{ color: '#fc692a' }}>{validationErrors.ConfirmPassword}</span>
//         )}
//           </label>
//         </div>
 
 
//       { password1 &&  <p className='mx-3'>Error: <span  style={{ color: "#fc692a", textAlign: 'center' }} className='mx-2' >{confirm}</span> </p>}
//         <div className='row m-2'>
//           <div className='col'>
//             <button className='border-0 rounded px-3 py-1 text-white  m-2'
 
//               type="submit" disabled={showPopup}  >Submit</button>
 
//             <button className='border-0 rounded px-3 py-1 text-white  m-2'
//               onClick={handleCancelPopup}
//               type="button">Cancel</button>
//                     <span className="my-2 ms-3 ">
//                  <Link
//                     to='/'
//                   >
//                     Login
//                   </Link>
//                  </span>
//           </div>
//         </div>
//       </form>
//       {showPopup && (
//         <div className="popup ">
//           <div className="popup-content p-2">
//             <label className='form-label d-flex align-items-center ms-3'>Enter Otp Number for the {maskedNumber}  </label>
//             <input className='form-input  w-100 '
//               type="tel" placeholder="Enter Otp Number"
//               required
//               maxLength={4}
//               name="otp"
//               onChange={handleOtpChange}
//               value={otp}
//             />
//             <span style={{ color: "#fc692a", textAlign: 'center' }}>{message}</span>
//             <div className='d-flex justify-content-between align-items-center mt-1'>
//               {timerActive ? (
//                 <div className="timer m-1 ">
//                   Time Remaining: {Math.floor(seconds / 60)}:{seconds % 60 < 10 ? `0${seconds % 60}` : seconds % 60}
//                 </div>
//               ) : (
//                 <span style={{ textDecoration: 'underline', color: 'blue', cursor: 'pointer' }} onClick={ResendOtp}>
//                   Resend OTP
//                 </span>
//               )}
 
//               {otppop ? <span style={{ color: "#fc692a", textAlign: 'center' }}>{otpmessage}</span> : ''}
//             </div>
//             <div className='d-flex justify-content-end mt-2'>
//               <button
//                 className='border-0 rounded text-white m-1'
//                 onClick={handleClosePopup}
//               >
//                 Submit
//               </button>
//               <button
//                 className='border-0 rounded text-white m-1'
//                 onClick={handleCancelPopup}
//               >
//                 Cancel
//               </button>
//             </div>
 
//           </div>
//         </div>
//       )}
 
//       {showPopup1 && (
//         <div className="popup ">
//           <div className="popup-content  d-flex justify-content-center align-items-center" style={{ boxShadow: '10px 40px 60px rgba(0, 0, 0, 0.1)', border: '1px solid #fc692a' }}>
//             <p>{changepassword}</p>
//             <button
//               className='border-0 rounded text-white m-3 '
//               onClick={handleOkPopup}>OK</button>
//           </div>
//         </div>
//       )}
 
//     </div>
// </div>
//   )
// }
 
 
// export default ChangePass
 