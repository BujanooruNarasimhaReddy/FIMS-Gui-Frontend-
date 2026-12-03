import React from 'react';

const Otppopup = ({ otp, setOtp, otpmessage, setOtpMessage, timerActive, seconds, resendOtp, onSubmit, maskedNumber }) => {
  const handleOtpChange = (e) => {
    const value = e.target.value.replace(/\D/g, '').slice(0, 4);
    setOtp(value);
    setOtpMessage('');
  };
const onCancel = () => {
  window.location.reload("");
}
  return (
    <div className="popup shadow mt-4 ms-5">
      <div className="popup-content p-1">
        <label className='form-label d-flex align-items-center ms-3'>
          Enter OTP received for {maskedNumber}
        </label>
        <input
          className='form-input w-100 m-1'
          type="text"
          maxLength={4}
          placeholder="Enter OTP"
          required
          name="otp"
          onChange={handleOtpChange}
          value={otp}
        />
        <span style={{ color: "#fc692a", textAlign: 'center' }}>{otpmessage}</span>
        <div className='d-flex justify-content-between align-items-center mt-1'>
          {timerActive ? (
            <div className="timer m-1">
              Time Remaining: {Math.floor(seconds / 60)}:{seconds % 60 < 10 ? `0${seconds % 60}` : seconds % 60}
            </div>
          ) : (
            <span style={{ textDecoration: 'underline', color: 'blue', cursor: 'pointer' }} onClick={resendOtp}>
              Resend OTP
            </span>
          )}
        </div>
        <div className='d-flex justify-content-end mt-2'>
          <button className='border-0 rounded text-white m-1' onClick={onSubmit}>Submit</button>
          <button className='border-0 rounded text-white m-1' onClick={onCancel}>Cancel</button>
        </div>
      </div>
    </div>
  );
};

export default Otppopup;

