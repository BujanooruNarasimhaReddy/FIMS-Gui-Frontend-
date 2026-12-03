import React, { useState, useEffect } from "react";
import { useNavigate } from 'react-router-dom';
import { getRouterUrl } from "../configloader";
const StockPurchase = () => {
  const [errors, setErrors] = useState({});
    const [loading, setLoading] = useState(true);
    const [message, setMessage] = useState("");
      const [showPopup, setShowPopup] = useState(false);
  const [inputs, setInputs] = useState({
    ctopupno: "",
    amount: "",
    saletype: "",
    email: "",
  });
const usermsisdn = localStorage.getItem('ctopupmsisdn')
  ? Number(localStorage.getItem('ctopupmsisdn').replace(/"/g, ''))
  : '';
  const [routerUrl, setRouterUrl] = useState("");
    
        useEffect(() => {
          const fetchRouterUrl = async () => {
            try {
              const url = await getRouterUrl();
              setRouterUrl(url);
            
            } catch (error) {
              console.error("Error fetching base URL:", error);
            }
          };
       
          fetchRouterUrl();
        }, []);
  
const handleChange = (e) => {
  const { name, value } = e.target;

  // Allow only numbers for amount
  if (name === "amount") {
    if (!/^\d*$/.test(value)) return;

    const numValue = Number(value);
    if (numValue > 100000) {
      setErrors((prev) => ({
        ...prev,
        amount: "Amount cannot exceed ₹1,00,000 per day",
      }));
    } else {
      setErrors((prev) => ({ ...prev, amount: "" }));
    }
  }

  // ✅ Clear validation error when user changes any field
  setErrors((prev) => ({
    ...prev,
    [name]: "", // clear error for that specific input
  }));

  setInputs((prev) => ({
    ...prev,
    [name]: value,
  }));
};


  const navigate = useNavigate();

  const handleStatusCheck = () => {
    navigate('/StockCheck');
  };


const handleSubmit = async (e) => {
  e.preventDefault();
  setLoading(true);
  let newErrors = {};

  // ✅ Validate mobile number from session
  if (!usermsisdn || usermsisdn.toString().length !== 10) {
    newErrors.ctopupno = "Invalid Mobile Number in session";
  }

  // ✅ Validate amount
  if (!inputs.amount) {
    newErrors.amount = "Amount is required";
  } else if (Number(inputs.amount) > 100000) {
    newErrors.amount = "Amount cannot exceed ₹1,00,000 per day";
  }

  // ✅ Validate wallet type
  if (!inputs.saletype || inputs.saletype.trim() === "") {
    newErrors.saletype = "Wallet Type is required";
  }

  setErrors(newErrors);
  if (Object.keys(newErrors).length > 0) {
    setLoading(false);
    return;
  }

  // ✅ Prepare request body
  const requestBody = {
    ctopupno: usermsisdn,
    amount: Number(inputs.amount),
    saletype: inputs.saletype,
    email: inputs.email || null,
  };

  console.log("Request Body:", requestBody);

  try {
    const response = await fetch(`${routerUrl}/ctopup-franchise-gui/stock-purchase`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(requestBody),
    });

    const data = await response.json();
    console.log("Response:", data);

    setMessage(data.message || "");

    // ✅ Store refId if present
    if (data?.data?.refId) {
      localStorage.setItem("refId", data.data.refId);
      console.log("Stored refId:", data.data.refId);
    }

    // ✅ Redirect if redirectUrl exists
    if (data?.data?.redirectUrl) {
      console.log("Redirect URL:", data.data.redirectUrl);
      window.location.href = data.data.redirectUrl;
      return; // stop further execution
    }

    setShowPopup(true);
  } catch (error) {
    console.error("Error fetching data:", error);
    setMessage("Something went wrong! Please try again.");
    setShowPopup(true);
  } finally {
    setLoading(false);
  }
};




const handleOkPopup = () => {
  window.location.reload("")
}
  return (
    <>
 

      <div className='main ms-3 ' style={{marginLeft:"5px"}}>
    <div className='card me-3 ms-5 mt-4' style={{ backgroundColor: 'lightgray', border: '0px solid #fc692a',width:"87.5%"  }}>
              <div className='heading-wallet  mb-2 m-2 '>
            <h4
              style={{
                color: "#000",
                textAlign: 'left',
                padding: "5px",
                marginLeft: "2px",
              }}
            >
               Stock Purchase
            </h4>
          </div>

          <form onSubmit={handleSubmit}>
            <div className='row m-2'>
              {/* Mobile Number */}
         <label className='form-label ms-1  col-md-4 col-10'>
  Mobile Number <span style={{ color: '#fc692a' }}>*</span>
  <input
    className='form-input'
    type="tel"
    name="usermsisdn"
    value={usermsisdn}          // ✅ pre-filled value from localStorage
    readOnly                   // ✅ makes it non-editable
    style={{ backgroundColor: '#f2f2f2', cursor: 'not-allowed' }}  // optional styling
  />
</label>

              {/* Amount */}
              <label className='form-label mt-2  col-md-4 col-10'>
                Amount <span style={{ color: '#fc692a' }}>*</span>
                <input
                  type="text"
                  name="amount"
                  value={inputs.amount}
                  onChange={handleChange}
                  className="form-control"
                  maxLength={6}
                  placeholder="Enter amount"
                />
                <p style={{color: '#fc692a', minHeight: "10px", margin: 0 }}>
                  {errors.amount || ""}
                </p>
              </label>
            </div>

            <div className='row m-2'>
              {/* Wallet Type */}
              <div className=' col-md-4 col-10'>
  <label className='form-label  col-md-4 col-10'>
                  Wallet Type <span style={{ color: '#fc692a' }}>*</span>
                </label>
           <select
  className="form-select"
  name="saletype"                // ✅ matches validation key
  value={inputs.saletype}
  onChange={handleChange}
>
  <option value="">--Select Wallet Type--</option>
  <option value="CTOPUP">CTOPUP</option>
  <option value="CBP">CBP</option>
</select>
<p style={{ color: '#fc692a' }}>{errors.saletype || ""}</p>
            
          
              </div>
              
         <div className=" col-md-4 col-10">
  <label className="form-label ">
    Email
  </label>
  <input
    className="form-control "
    type="email"
    name="email"
    value={inputs.email}
    onChange={handleChange}
    placeholder="Enter Email (optional)"
  />
</div>



            
              {/* Email */}
            
            </div>

            {/* Buttons */}
            <div className='col ms-3'>
              <button
                className='border-0 rounded px-2 py-1 text-white m-1 my-3'
                style={{ fontSize: '0.9rem', backgroundColor: '#fc692a' }}
                type='submit'
              >
                PayNow
              </button>
              <button
                className='border-0 rounded px-2 py-1 text-white m-1'
                style={{ fontSize: '0.9rem', backgroundColor: '#fc692a' }}
                type='button'
              >
                Cancel
              </button>
              <button
                className='border-0 rounded px-2 py-1 text-white m-1'
                style={{ fontSize: '0.9rem', backgroundColor: '#007bff' }}
                type='button'
                onClick={handleStatusCheck}
              >
                Status Check
              </button>
            </div>
          </form>
              {showPopup && (
          <div className="popup mt-5" style={{ width: '370px' }}>
            <div
              className="popup-content d-flex justify-content-center align-items-center"
              style={{ boxShadow: '10px 40px 10px rgba(0, 0, 0, 0.1)', border: '1px solid #fc692a' }}
            >
              <p>{message}</p>
              <button className="border-0 rounded text-white m-3" onClick={handleOkPopup}>
                OK
              </button>
            </div>
          </div>
        )}
        </div>
      </div>
    </>
  );
};

export default StockPurchase;
