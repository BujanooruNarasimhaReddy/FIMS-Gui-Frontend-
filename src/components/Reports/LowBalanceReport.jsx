import React, { useState, useEffect } from "react";
import { getRouterUrl } from "../configloader";
import "../Loginpage/CtopupLogin.css";
import "../SelfCare/CreateDealer.css";
import "../SelfCare/Dealerstatus.css";

const LowBalanceReport = () => {
  const usermsidn = localStorage.getItem("ctopupmsisdn")?.replace(/"/g, "");
  const [loading, setLoading] = useState(false);
  const [showPopup, setShowPopup] = useState(false);
  const [message, setMessage] = useState("");
  const [showTable1, setShowTable1] = useState(false);
  const [downloadUrl, setDownloadUrl] = useState(null);

  const [errors, setErrors] = useState({});

  const [inputs, setInputs] = useState({
    wallet_type: "",
    amount: "",
    // msisdn: "",
    src_msisdn: usermsidn,
  });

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

  // ------------------------------
  // 🔹 Handle Input Change
  // ------------------------------
  const handleChange1 = (e) => {
    const { name, value } = e.target;

    let processedValue = value;
    if (name === "msisdn") {
      processedValue = value.replace(/\D/g, "").slice(0, 10);
    }

    setInputs({ ...inputs, [name]: processedValue });
    setErrors({ ...errors, [name]: "" });
  };

  // ------------------------------
  // 🔹 DOWNLOAD FROM SERVER URL
  // ------------------------------
  const downloadCsv = async () => {
    try {
      setShowPopup(false);
      setLoading(true);

      const fileResponse = await fetch(downloadUrl);
      if (!fileResponse.ok) {
        throw new Error("Failed to download file");
      }

      const blob = await fileResponse.blob();
      const blobUrl = window.URL.createObjectURL(blob);

      const a = document.createElement("a");
      a.href = blobUrl;
      a.download = `LowBalance_Report_${inputs.wallet_type}_${inputs.amount}.zip`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      window.URL.revokeObjectURL(blobUrl);

      setShowTable1(false);
      setMessage("");
      setInputs({
        wallet_type: "",
        amount: "",
        src_msisdn: usermsidn,
      });
    } catch (error) {
      console.error("Error downloading file:", error);
      setMessage(error.message || "Download failed. Please try again.");
      setShowPopup(true);
    } finally {
      setLoading(false);
    }
  };

  // ------------------------------
  // 🔹 SUBMIT FORM (API CALL)
  // ------------------------------
  const handleSubmit = async (event) => {
    event.preventDefault();
    setLoading(true);

    const requestBody = {
      wallet_type: inputs.wallet_type,
      amount: inputs.amount,
      src_msisdn: usermsidn,
    };

    // if (inputs.msisdn.trim() !== "") {
    //   requestBody.msisdn = inputs.msisdn.trim();
    // }

    try {
      const response = await fetch(
        `${routerUrl}/ctopup-franchise-gui/lowBalanceReport`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(requestBody),
        }
      );

      const data = await response.json();
      setMessage(data.message);

      if (data.status === 200) {
        const url = data?.data?.downloadUrl;
 setShowPopup(false);
        if (!url) {
          throw new Error("Download URL not found");
        }

        setDownloadUrl(`${routerUrl}${url}`);
        setShowTable1(true);
      } else {
        setShowTable1(false);
         setShowPopup(true);
      }

     
    } catch (error) {
      console.error("Error fetching Low Balance Report:", error);
      setMessage("Something went wrong! Please try again.");
      setShowPopup(true);
    } finally {
      setLoading(false);
    }
  };

  // ------------------------------
  // 🔹 Popup Buttons
  // ------------------------------
  const handleOkPopup = () => {
    setShowPopup(false);
    setShowTable1(false);
    setMessage("");
    setDownloadUrl(null);
    setInputs({
      wallet_type: "",
      amount: "",
      src_msisdn: usermsidn,
    });
    setErrors({});
  };
  const handleClick = () => handleOkPopup();
  const handleCancel = () => handleOkPopup();

  // ------------------------------
  // 🔹 UI
  // ------------------------------
  return (
    <div className="main ms-3" style={{ marginLeft: "5px" }}>
      <div
        className="card me-3 ms-5 mt-4"
        style={{
          backgroundColor: "lightgray",
          border: "0px solid #fc692a",
          width: "87.5%",
        }}
      >
        <div className="heading-wallet mb-2 m-2">
          <h4
            style={{
              color: "#000",
              textAlign: "left",
              padding: "5px",
              marginLeft: "3px",
            }}
          >
            Low Balance Report
          </h4>
        </div>

        {/* -------- FORM -------- */}
        <form onSubmit={handleSubmit}>
          <div className="row m-3">
            {/* Wallet Type */}
            <label className="form-label col-md-4 col-10">
              Wallet Type <span style={{ color: "#fc692a" }}>*</span>
              <select
                className="form-select"
                value={inputs.wallet_type}
                name="wallet_type"
                disabled={showPopup}
                required
                onChange={handleChange1}
              >
                <option value="">--Select--</option>
                <option value="1">Ctopup</option>
                <option value="2">Cbp</option>
              </select>
            </label>

            {/* Amount */}
            <label className="form-label col-md-4 col-10">
              Amount <span style={{ color: "#fc692a" }}>*</span>
              <select
                className="form-select"
                value={inputs.amount}
                name="amount"
                required
                disabled={showPopup}
                onChange={handleChange1}
              >
                <option value="">--Select--</option>
                <option value="500">Less than 500</option>
                <option value="1000">Less than 1000</option>
              </select>
            </label>

            {/* Mobile */}
            {/* <label className="form-label col-md-4 col-10">
              Mobile No
              <input
                className="form-input"
                type="tel"
                placeholder="Enter Mobile Number"
                maxLength={10}
                value={inputs.msisdn}
                disabled={showPopup}
                name="msisdn"
                onChange={handleChange1}
              />
            </label> */}
          </div>

          {/* SUBMIT / CANCEL */}
          <div className="row m-1">
            <div className="col ms-1 mt-3">
              <button className="border-0 rounded px-2 py-1 text-white m-1 mb-5" type="submit">
                Submit
              </button>
              <button className="border-0 rounded px-2 py-1 text-white m-1 ms-3" type="button" onClick={handleClick}>
                Cancel
              </button>
            </div>
          </div>

          {/* POPUP */}
        

          {/* Export Button */}
          {showTable1 && (
            <div className="sales-export mb-3 mt-3">
              <div className="row justify-content-md-start justify-content-center">
                <div className="col-auto text-md-start text-center">
                  <button
                    className="border-0 rounded px-2 py-1 text-white m-1 me-2 mb-3"
                    type="button"
                    onClick={downloadCsv}
                  >
                    Export to CSV
                  </button>
                  <button
                    className="border-0 rounded px-2 py-1 text-white m-1 ms-2"
                    type="button"
                    onClick={handleCancel}
                  >
                    Cancel
                  </button>
                </div>
              </div>
            </div>
          )}
        </form>

        {loading && (
          <div className="loading-overlay">
            <div className="loading-popup">
              <span className="spinner-border spinner-border-sm"></span>
              <span>Please wait, downloading report...</span>
            </div>
          </div>
        )}
          {showPopup && (
            <div className="popup mt-5" style={{ width: "320px" }}>
              <div
                className="popup-content d-flex justify-content-center align-items-center"
                style={{
                  boxShadow: "10px 40px 10px rgba(0, 0, 0, 0.1)",
                  border: "1px solid #fc692a",
                }}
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
  );
};

export default LowBalanceReport;
