import React, { useState, useEffect } from "react";
import "./Choosenum.css";
import {  getDburl, getSimurl } from "../configloader";
import { useNavigate } from "react-router-dom";
function Choosenum() {
  const [selectedHeader, setSelectedHeader] = useState("Premium");
  const [selectedType, setSelectedType] = useState("");
  const [searchValue, setSearchValue] = useState("");
  const [searchType, setSearchType] = useState("contains");
const [tabledata, setTabledata] = useState([]);
  const [routerUrl, setRouterUrl] = useState("");
   const [showtable, setshowtable] = useState(false)
  const [showpremiumnotPopup, setShowpremiumnotPopup] = useState(false);
  const [shownonpremiumnotPopup, setShownonpremiumnotPopup] = useState(false);
  const [showpopmsg, setShowpopmsg] = useState(false);
  const [message, setMessage] = useState(false);
  const [popupStatus, setPopupStatus] = useState(null);
  const circleId = localStorage.getItem("circleId");
  const ctopupmsisdn = JSON.parse(localStorage.getItem("ctopupmsisdn"));
    const [loading, setLoading] = useState(false);
  const [selectedNumber, setSelectedNumber] = useState(null);
  const [amount, setAmount] = useState("");
  const [digit, setDigit] = useState("");
  const [Phonenumber, setPhonenumber] = useState("");
  const [contactnum, setContactnum] = useState("");
  // const [CircleId, SetCircleId] = useState("");
  const [selectionError, setSelectionError] = useState("");
  const [errors, setErrors] = useState({});
const [submitErrors, setSubmitErrors] = useState({});
  const navigate = useNavigate();
  /* ------------------ FETCH BASE URL ------------------ */
  useEffect(() => {
    const fetchUrls = async () => {
      try {
        const url = await getSimurl();
        setRouterUrl(url);
      } catch (err) {
        console.error("Error fetching router URL:", err);
      }
    };
    fetchUrls();
  }, []);

const validateSearchForm = () => {
  let isValid = true;

  const newErrors = {
    selectedType: "",
    circleId: "",
    searchValue: "",
    alternateNumber: ""
  };

  if (!selectedType) {
    newErrors.selectedType = "Please select a search type";
    isValid = false;
  }

  

  if (!contactnum) {
    newErrors.alternateNumber = "Please enter an alternate mobile number";
    isValid = false;
  } else if (!/^\d{10}$/.test(contactnum)) {
    newErrors.alternateNumber = "Please enter a valid 10-digit mobile number";
    isValid = false;
  }

  if (selectedType === "threeDigits") {
    if (!searchValue) {
      newErrors.searchValue = "Please enter up to 3 digits";
      isValid = false;
    } else if (searchValue.length > 3) {
      newErrors.searchValue = "Max 3 digits allowed";
      isValid = false;
    }
  }

  if (selectedType === "sumDigits") {
    if (!/^[1-9]$/.test(searchValue)) {
      newErrors.searchValue = "Enter a digit between 1–9";
      isValid = false;
    }
  }

  setErrors(newErrors);
  return isValid;
};

 const validateSubmitForm = () => {
  const newSubmitErrors = {};

  if (!selectedNumber) {
    newSubmitErrors.selectedNumber = "Please select a number";
  }

  setSubmitErrors(newSubmitErrors);
  return Object.keys(newSubmitErrors).length === 0;
};


  /* ------------------ FORM SUBMIT ------------------ */
const handleFormSubmit = async (e) => {
  e.preventDefault();

  if (!validateSearchForm()) return;

const body = {
  searchValue,
  searchType: selectedType === "sumDigits" ? "equals" : searchType,
  status: "all",
  circleId,
};


  console.log("API BODY:", body);

  // Decide endpoint based on header
  let endpoint = "";

  if (selectedHeader === "Premium") {
    endpoint = "/api/premium-numbers/search";
  } else if (selectedHeader === "Non-Premium") {
    endpoint = "/api/non-premium-numbers/search";
  } else {
    console.error("Invalid selectedHeader:", selectedHeader);
    return;
  }

  try {
    const response = await fetch(`${routerUrl}${endpoint}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const data = await response.json();
    console.log("API RESPONSE:", data.data);
 if (data.data.totalCount > 0) {
  setTabledata(data.data.numbers); // array
  setshowtable(true);
} else {
  setTabledata([]);                // empty array
  setshowtable(true);              // still show "No data found"
}
  } catch (error) {
    console.error("API Error:", error);
  }
};


  /* ------------------ INPUT HANDLERS ------------------ */
  const handleNumberChange = (e, maxLength) => {
    const value = e.target.value;
    if (!/^\d*$/.test(value) || value.length > maxLength) return;
    setSearchValue(value);
  };
const handlevalidateclick = () => {
  if (!selectedNumber) {
    setSelectionError("Please select a number");
    return;
  }

  setSelectionError(""); // clear error
  setshowtable(false);

  if (selectedHeader === "Premium") {
    setShowpremiumnotPopup(true);
    setShownonpremiumnotPopup(false);
  } else {
    setShowpremiumnotPopup(false);
    setShownonpremiumnotPopup(true);
  }
};
const handleOkPopup1 = async (e) => {
  e.preventDefault();
  if (!validateSubmitForm()) return;
  setShowpremiumnotPopup(false);
  setShownonpremiumnotPopup(false);
  setLoading(true);
if (!routerUrl || !Phonenumber) {
  setPopupStatus("error");
  setMessage("Please select a number first.");
  setShowpopmsg(true);
   setLoading(false);
  return;
}

const body = {
 
    dealerNumber: ctopupmsisdn,
    selectedNumber: Phonenumber,
    alternateNumber: contactnum,
    circleId:circleId,
    amount: amount

};


  console.log("API BODY:", body);

  // Decide endpoint based on header
  let endpoint = "";

  if (selectedHeader === "Premium") {
    endpoint = "/api/premium-numbers/select";
  } else if (selectedHeader === "Non-Premium") {
    endpoint = "/api/non-premium-numbers/select";
  } else {
    console.error("Invalid selectedHeader:", selectedHeader);
    return;
  }

try {
  const response = await fetch(`${routerUrl}${endpoint}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });

  const data = await response.json();

  // HTTP level error
  if (!response.ok) {
    throw new Error(data?.message || `HTTP error! status: ${response.status}`);
  }

  // API level success/failure
  if (data.success == true) {
     setLoading(false);
      setshowtable(false);
    setShowpremiumnotPopup(false);
    setShownonpremiumnotPopup(false);
    setPopupStatus("success");
    
    setMessage(data?.message);
  } else {
     setLoading(false);
    setShowpremiumnotPopup(false);
    setShownonpremiumnotPopup(false);
    setPopupStatus("error");
    setMessage(data?.message);
  }

  // Show popup once
  setShowpopmsg(true);

  console.log("API RESPONSE:", data?.data);

  // Table handling
  if (data?.data?.totalCount > 0) {
    setTabledata(data.data.numbers || []);
    setshowtable(false);
  } else {
    setTabledata([]);
    setshowtable(false); // to show "No data found"
  }

} catch (error) {
  console.error("API Error:", error);

  setPopupStatus("error");
  setMessage(error.message);
  setShowpopmsg(true);
}

 setShownonpremiumnotPopup(false);
  setShowpremiumnotPopup(false)
};
  const searchOptions = [
  { label: "Contains", value: "contains" },
  { label: "Starts With", value: "startsWith" },
  { label: "Ends With", value: "endsWith" }
];
  /* ------------------ UI ------------------ */
  return (
    <div className="choose-wrapper ms-3" style={{ overflow: "auto", minHeight: "100vh" }}>
      <div className="choose-card me-3 ms-lg-5 mt-4" style={{ width: "87%" }}>

        {/* HEADER FILTER */}
        <div className="filter-buttons d-flex col-lg-6 col-sm-12 ms-2">
          {["Premium", "Non-Premium"].map((type) => (
            <button
              key={type}
              type="button"
              className={`w-25 ${selectedHeader === type ? "active" : ""}`}
              onClick={() => setSelectedHeader(type)}
            >
              {type}
            </button>
          ))}
        </div>

        <form onSubmit={handleFormSubmit}>
          <p className="subtitle ms-2">Please fill in the fields below</p>

          <div className="form-box col-lg-10 col-sm-12">
            <p className="title">Enter your choice, get your number</p>
<div className="d-flex flex-column flex-md-row">
  {/* SELECT */}
    <label htmlFor="">
            <select
              className={`form-select  me-5 mt-3 ${errors.selectedType}`}
              value={selectedType}
              onChange={(e) => {
                setSelectedType(e.target.value);
                setSearchValue("");
              }}
            >
              <option value="">Select Required</option>
              <option value="threeDigits">Three Digits</option>
              <option value="sumDigits">Sum of Digits</option>
             
            </select>
              {errors.selectedType && (
                  <div className="invalid-feedback d-block" style={{ color: "#dc3545", fontSize: "14px" }}>
                    {errors.selectedType}
                  </div>
                )}
                </label>
            <label htmlFor="">
              Alternate Number
              <input 
              className={`form-control ${errors.alternateNumber ? 'is-invalid' : ''}`}
              placeholder="Enter the Alternate Number"
              type="text"
               name="contactnum"
                 value={contactnum} 
                 minLength={10}
                 maxLength={10}
              onChange={(e) => {
  const value = e.target.value;

  if (/^\d{0,10}$/.test(value)) { // max 10 digits
    setContactnum(value);

    // optional: clear error while typing
    setErrors((prev) => ({ ...prev, alternateNumber: "" }));
  }
}}
                id="" />
                  {errors.alternateNumber && (
                  <div className="invalid-feedback d-block" style={{ color: "#dc3545", fontSize: "14px" }}>
                    {errors.alternateNumber}
                  </div>
                )}
            </label>

            {/* INPUT */}
        {selectedType === "threeDigits" && (
  <div className=" ms-5 d-flex flex-column">
    <input
        className={`form-control  mt-3 ${errors.searchValue ? 'is-invalid' : ''}`}
      type="text"
      placeholder="Enter up to 3 digits"
      value={searchValue}
      onChange={(e) => handleNumberChange(e, 3)}
    />
    <small className="text-muted">Enter up to 3 digits only</small>
      {errors.searchValue && (
                    <div className="invalid-feedback d-block" style={{ color: "#dc3545", fontSize: "14px" }}>
                      {errors.searchValue}
                    </div>
                  )}
  </div>
)}

{selectedType === "sumDigits" && (
  <div className=" ms-5 d-flex flex-column">
    <input
      type="text"
        className={`form-control  mt-3 ${errors.searchValue ? 'is-invalid' : ''}`}
      placeholder="Enter 1 digit"
      value={searchValue}
      onChange={(e) => handleNumberChange(e, 1, true)}
    />
    <small className="text-muted">Enter only digits 1–9</small>
       {errors.searchValue && (
                    <div className="invalid-feedback d-block" style={{ color: "#dc3545", fontSize: "12px" }}>
                      {errors.searchValue}
                    </div>
                  )}
  </div>
)}

</div>
            {/* SEARCH TYPE */}
             {selectedType === "threeDigits" && (
          <div className="filter-buttons mt-3 w-75">
  {searchOptions.map((option) => (
    <button
      key={option.value}
      type="button"
      className={searchType === option.value ? "active" : "contains"}
      onClick={() => setSearchType(option.value)}
    >
      {option.label}
    </button>
  ))}


</div>

             )}

          

            {/* SUBMIT */}
           <div class="d-flex justify-content-center align-items-center mt-5">

              <button className="search-btn" type="submit">
                Search
              </button>
            </div>

          </div>
        </form>


      </div>
{showtable && (
  <div className="pop-overlays">
    <div 
      className="nice-popups" 
      style={{ 
        maxHeight: "80vh", 
        display: "flex",          // Enable flexbox
        flexDirection: "column",   // Stack children vertically
        position: "relative",
        padding: "0"              // Reset padding to manage it internally
      }}
    >
      {/* 1. FIXED HEADER AREA */}
      <div className="p-3 border-bottom text-center">
        <b 
          onClick={() => setshowtable(false)} 
          style={{ 
            position: "absolute", 
            top: "15px", 
            right: "20px", 
            cursor: "pointer",
            fontSize: "22px" 
          }}
        >
          &times;
        </b>
        <h3 className="title m-0">Select A Number</h3>
      </div>

      {/* 2. SCROLLABLE LIST AREA */}
      <div 
        style={{ 
          overflowY: "auto",      // Only this part scrolls
          flexGrow: 1,            // Takes up all available middle space
          padding: "15px"
        }}
      >
        {Array.isArray(tabledata) && tabledata.length > 0 ? (
          tabledata.map((item, index) => (
            <div 
              className="number-card d-flex align-items-center justify-content-between p-2 mb-2 border-bottom" 
              key={index}
            >
              <div className="icon me-2">📱</div>
              <div className="info text-start flex-grow-1">
                <div className="number fw-bold">{item.mobileNumber}</div>
                <div className="sum text-muted small">
                  Sum of Digits: {item.sumOfDigits}
                </div>
              </div>
              <div className="price me-3 fw-bold">
  {item.amount ? `₹${item.amount}` : ""}
</div>
              <div className="select">
                <input
                  type="radio"
                  name="popupSelectedNumber"
                  checked={selectedNumber === item.mobileNumber}
                  onChange={() => {
                    setSelectedNumber(item.mobileNumber);
                    setPhonenumber(item.mobileNumber);
                    setAmount(item.amount);
                    setDigit(item.sumOfDigits);
                  }}
                />
              </div>
            </div>
          ))
        ) : (
          <div className="no-data py-5 text-center">
            <b className="text-muted">No data available</b>
          </div>
        )}
      </div>

      {/* 3. CONSTANT BOTTOM BUTTON AREA */}
      {Array.isArray(tabledata) && tabledata.length > 0 && (
        <div className="p-3 border-top bg-white w-100" style={{ borderRadius: "0 0 20px 20px" }}>
          <button 
  className="validate-btn w-100"
  onClick={handlevalidateclick}
  disabled={!selectedNumber}
>
  Submit Selection
</button>
        </div>
      )}
    </div>
  </div>
)}


{showpremiumnotPopup && (
  <div className="pop-overlays">
    <div className="nice-popups">

      <h4 className="title">Nice selection!</h4>
      <p className="subtitle">Reserve Your Number Now</p>

      <div className="details">
        <div className="row">
          <span>Number Selected</span>
          <strong>{Phonenumber}</strong>
        </div>
        <div className="row">
          <span>Sum of Digits</span>
          <strong>{digit}</strong>
        </div>
        <div className="row">
          <span>Charges</span>
          <strong>₹{amount}</strong>
        </div>
      </div>

      <div className="info-box">
        <p>• On Validation & Reservation you will get PIN by SMS.</p>
        <p>• Reservation valid for 72 hrs only.</p>
        <p>• Submit your IDs and Address proof, and complete your KYC at your nearest BSNL Customer Care Center/Franchise</p>
      </div>

     <button type="button" className="validate-btn" onClick={handleOkPopup1}>
        Reserve
      </button>
    </div>
  </div>
)}
{shownonpremiumnotPopup && (
  <div className="pop-overlays">
    <div className="nice-popups">

      <h4 className="title">Nice selection!</h4>
      <p className="subtitle">Reserve Your Number Now</p>

      <div className="details">
        <div className="row">
          <span>Number Selected</span>
          <strong>{Phonenumber}</strong>
        </div>
        <div className="row">
          <span>Sum of Digits</span>
          <strong>{digit}</strong>
        </div>
      
      </div>

      <div className="info-box">
        <p>• On Validation & Reservation you will get PIN by SMS.</p>
        <p>• Reservation valid for 72 hrs only.</p>
        <p>• Submit your IDs and Address proof, and complete your KYC at your nearest BSNL Customer Care Center/Franchise</p>
      </div>

     <button type="button" className="validate-btn" onClick={handleOkPopup1}>
       Reserve
      </button>
    </div>
    
  </div>
)}
    {loading && (
                    <div className="loading-overlay">
                      <div className="loading-popup">
                        <span className="spinner-border spinner-border-sm" role="status" aria-hidden="true"></span>
                        <span>Please wait,..</span>
                      </div>
                    </div>

                  )}
                  {selectionError && (
  <div className="text-danger text-center mb-2">
    {selectionError}
  </div>
)}
{showpopmsg && (
  <div className="notification-overlay">
    <div
      className={`notification-popup ${
        popupStatus === "success" ? "success" : "error"
      }`}
    >
      {/* Top Row */}
      <div className="notification-content">
        <div className="notification-icon">
          {popupStatus === "success" ? "✔" : "✖"}
        </div>

        <div className="notification-message">
          {message}
        </div>

        <button
          className="close-x"
          onClick={() => setShowpopmsg(false)}
        >
          &times;
        </button>
      </div>

      {/* Footer */}
      <div className="notification-footer">
        <button
          className="ok-button"
          onClick={() => {
  setShowpopmsg(false);
  setSearchValue("");
  setSelectedType("");
  setContactnum("");
  setSelectedNumber(null);
  setTabledata([]);
  setshowtable(false);
   setLoading(false);
}}
        >
          OK
        </button>
      </div>
    </div>
  </div>
)}
    </div>
  );
}

export default Choosenum;
