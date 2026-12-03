import React, { useState, useEffect } from "react";
import { Table, Form, Button, Alert } from "react-bootstrap";
import {getRouterUrl} from '../components/configloader';
import "../Sim/RegisterAutoRefill.css";

const RegisterAutoRefill = () => {
  const [data, setData] = useState([]);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");
  const franMsisdn = localStorage.getItem("ctopupmsisdn")?.replace(/"/g, "");

  // popup state
    const [showPopup1, setShowPopup1] = useState(false);
  const [showPopup, setShowPopup] = useState(false);

  const [activeRow, setActiveRow] = useState(null);
  const [formData, setFormData] = useState({
    capLimit: "",
    transferLimit: "",
    walletType: "",
    resgistrationstatus: "",
  });



const [routerUrl, setRouterUrl] = useState("");
   
    
    
      useEffect(() => {
        const fetchRouterUrl = async () => {
          try {
            const url = await getRouterUrl();
            setRouterUrl(url);
            fetchSimRequest(url);
          
          } catch (error) {
            console.error("Error fetching base URL:", error);
          }
        };
     
        fetchRouterUrl();
      }, []);



  const fetchSimRequest = async (routerUrl) => {
    try {
      const response = await fetch(
        `${routerUrl}/ctopup-franchise-gui/getResetChain?franMsisdn=${franMsisdn}`
      );

      if (!response.ok) throw new Error("Failed to fetch SIM request data");

      const result = await response.json();

      const formattedData = result.data.map((item, index) => ({
        id: item.dealerId || index + 1,
        dealerName: item.dealerName,
        dealerMsisdn: item.dealerMsisdn,
        dealerId: item.dealerId,
        franchiseId: item.franchiseId,
        franchiseName: item.franchiseName,
        capLimit: item.capLimit || "",
        transferLimit: item.transferLimit || "",
        walletType: String(item.walletType ?? ""),            // string here
        resgistrationstatus: item.resgistrationstatus || "",
        status: item.status
      }));

      setData(formattedData);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

 const handleChange = (e) => {
  const { name, value } = e.target;

  // Allow only numbers for specific fields
  if (name === "capLimit" || name === "transferLimit") {
    // Remove any non-digit characters
    const numericValue = value.replace(/\D/g, "");
    setFormData({ ...formData, [name]: numericValue });
  } else {
    setFormData({ ...formData, [name]: value });
  }
};
  const openPopup = (row) => {

    setActiveRow(row);
    setFormData({
      capLimit: row.capLimit || "",
      transferLimit: row.transferLimit || "",
      walletType: String(row.walletType ?? ""),       // Use nullish coalescing
      resgistrationstatus: String(row.status || ""), // map to string
    });
    setShowPopup(true);
  };



  const closePopup = () => {
    setShowPopup(false);
    setActiveRow(null);
  };


const handleSubmit = async (e) => {
  e.preventDefault();
  if (!activeRow) return;

  try {
    setLoading(true);

    // Show processing popup initially
    setShowPopup(true);
    setShowPopup1(false);

    const bodydata = {
      franchiseMsisdn: franMsisdn,
      franchiseDealerId: activeRow.franchiseId,
      dealerMsisdn: activeRow.dealerMsisdn,
      capLimit: formData.capLimit,
      transferLimit: formData.transferLimit,
      walletType: Number(formData.walletType),              
      registrationStatus: Number(formData.resgistrationstatus), 
    };

    const response = await fetch(
      `${routerUrl}/ctopup-franchise-gui/insertResetChain`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(bodydata),
      }
    );

    if (!response.ok) throw new Error("Failed to submit row");

    const result = await response.json();

    // ✅ Always hide the first popup once we get response
    setShowPopup(false);

    if (result.status === 200) {
      setMessage(result.message);
      setShowPopup1(true);   // ✅ Show success popup

  
    } else {
      setMessage(result.message || "Something went wrong");
      setShowPopup1(true);   // ✅ Show error popup
    }
  } catch (err) {
    setError(err.message);
    setShowPopup(false);  // hide processing
    setShowPopup1(true);  // show error
  } finally {
    setLoading(false);
  }
};


  // Function to handle the Un-Registered button click
  const handleUnRegistered = (row) => {
    // Open the popup
    setShowPopup(true);

    // Reset or set default values in formData
    setFormData({
      ...formData, // keep other form data intact
      walletType: "",            // reset wallet type
      resgistrationstatus: "",
      capLimit: "",
      transferLimit: "",  // reset status
    });

    // You can also do any other logic related to the "row" clicked
    setActiveRow(row);
  };
const handleOkPopup = () => {
  setShowPopup1("");
  window.location.reload("");
}
  const handleclick = () => {
    setShowPopup(false);
  }
  const showExtraColumns = data.some((row) => row.register);

  return (
    <div className="container ms-1 mt-4" style={{ width: "91.5%" }}>
      {loading && <p className="text-center">Loading...</p>}
      {error && <p className="text-danger text-center">{error}</p>}


    <div
  className="table-responsive ms-5"
  style={{
    maxHeight: "70vh", // keep vertical scrolling
    border: "1px solid #ddd",
    marginLeft:"-45px"
  }}
>
  <Table striped bordered hover className="align-middle">
    <thead className="table-light">
      <tr>
        <th>Dealer Name</th>
        <th>Dealer Number</th>
        <th>Dealer Id</th>
        <th>Franchise Id</th>
        <th>Franchise Name</th>
        <th>Register</th>
        {showExtraColumns && (
          <>
            {/* <th>Caplimit</th>
            <th>Transfer Amount</th>
            <th>Wallet Type</th> */}
          </>
        )}
      </tr>
    </thead>
    <tbody>
      {data.length > 0 ? (
        data.map((row) => (
          <tr key={row.id}>
            <td className="text-truncate">{row.dealerName}</td>
            <td>{row.dealerMsisdn}</td>
            <td>{row.dealerId}</td>
            <td>{row.franchiseId}</td>
            <td className="text-truncate">{row.franchiseName}</td>
           <td className="text-center">
  {row.resgistrationstatus ? (
    <button
      className="btn btn-success btn-sm w-75"
      onClick={() => openPopup(row)}
    >
      Registered
    </button>
  ) : (
    <button
      className="btn btn-danger btn-sm w-75"
      onClick={() => handleUnRegistered(row)}
    >
      Click Here of Register
    </button>
  )}
</td>

          </tr>
        ))
      ) : (
        !loading && (
          <tr>
            <td
              colSpan={showExtraColumns ? "9" : "6"}
              className="text-center"
            >
              No Data Found
            </td>
          </tr>
        )
      )}
    </tbody>
  </Table>
</div>

  {showPopup1 && (
          <div className="popup mt-5" style={{width:'370px'}}>
            <div className="popup-content  d-flex justify-content-center align-items-center" style={{ boxShadow: '10px 40px 10px rgba(0, 0, 0, 0.1)', border: '1px solid #fc692a' }}>
              <p>{message}</p>
              <button
                className='border-0 rounded text-white m-3 '
                onClick={handleOkPopup}>OK</button>
            </div>
          </div>
        )}
      {/* Popup */}
      {showPopup && (
        <div
          style={{
            position: "fixed",
            top: "0",
            left: "0",
            width: "100%",
            height: "100%",
            background: "rgba(0,0,0,0.5)",
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
            zIndex: "9999",
          }}
        >
          <div
            style={{
              background: "#fff",
              padding: "20px",
              borderRadius: "8px",
              width: "350px",
            }}


          >
            <h4>Enter Register Details</h4>
            <form onSubmit={handleSubmit}>
              <label >Cap Limit</label>
              <input
                type="text"
                className="form-input"
                required
                name="capLimit"
                placeholder="Enter Caplimit"
                value={formData.capLimit}
                onChange={handleChange}
                style={{ width: "100%", marginBottom: "10px" }}
              />

              <label>Transfer Amount</label>
              <input
                type="text"
                  required
                className="form-input"
                name="transferLimit"
                placeholder="Enter Amount"
                value={formData.transferLimit}
                onChange={handleChange}
                style={{ width: "100%", marginBottom: "10px" }}
              />

              <label>Wallet Type</label>
              <select
                className="form-select"
                name="walletType"
                  required
                value={formData.walletType}
                onChange={handleChange}

              >  <option value="">Select Wallet Type</option>
                <option value="1">Prepaid</option>
                <option value="2">Postpaid</option>
                <option value="3">Both</option>
              </select>


              <label>Status</label>
              <select
                className="form-select"
  required
                name="resgistrationstatus"
                value={formData.resgistrationstatus}
                onChange={handleChange}
              > <option value="">Select Status</option>
                <option value="2000">Active</option>
                <option value="405">Inactive</option>
              </select>



              <div style={{ textAlign: "left" }}>
                <button
                  className='border-0 rounded px-2 py-1 text-white m-1 mb-2 mt-3'
                  style={{ fontSize: '0.9rem',marginLeft:"-150px" }}
                  type="submit"


                >
                  Update
                </button>
                <button
                  className='border-0 rounded px-2 py-1 text-white m-1 ms-1 mt-3'
                  style={{ fontSize: '0.9rem' }}
                  type="button"
            
                  onClick={handleclick}
                >
                  Cancel
                </button>
              </div>

 
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default RegisterAutoRefill;
