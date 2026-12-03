import React, { useState, useEffect } from "react";
import "../Loginpage/CtopupLogin.css";
import "../SelfCare/Dealerstatus.css";
import { getRouterUrl } from "../configloader";
const SalesReports = () => {
  const usermsidn = localStorage.getItem("ctopupmsisdn");
  let cleanedPhoneNumber = "";
  let mobileNumber = "";

  if (usermsidn) {
    cleanedPhoneNumber = usermsidn.replace(/"/g, "");
    mobileNumber = cleanedPhoneNumber.replace(/"/g, "");
  }
  const [show, setShow] = useState(true);
  const [loading, setLoading] = useState(false);
  
  const [showTable, setShowTable] = useState(false);
  const [message, setMessage] = useState(false);
  const [showPopup, setShowPopup] = useState(false);
  const [errors, setErrors] = useState({});
  const [downloadUrl, setDownloadUrl] = useState(null);
  const [inputs, setInputs] = useState({
    wallet_type: "",
    request_type: "",
    msisdn: "",
    fromDate: "",
    toDate: "",
    src_msisdn: mobileNumber,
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
const handleSubmit = async (e) => {
  e.preventDefault();

  setLoading(true);
  setErrors({});

  const newErrors = {};

  const requiredFields = [
    "wallet_type",
    "request_type",
    "fromDate",
    "toDate",
  ];

  requiredFields.forEach((field) => {
    if (!inputs[field]) {
      newErrors[field] = `${field.replace("_", " ")} is Required`;
    }
  });

  if (Object.keys(newErrors).length > 0) {
    setErrors(newErrors);
    setLoading(false);
    return;
  }

  if (inputs.fromDate > inputs.toDate) {
    setErrors({
      fromDate: (
        <>
          From Date must be less than <br />
          or equal to To Date
        </>
      ),
      toDate: (
        <>
          To Date must be greater than <br />
          or equal to From Date
        </>
      ),
    });

    setLoading(false);
    return;
  }

  const formatDate = (d) => {
    const [y, m, day] = d.split("-");
    return `${day}-${m}-${y}`;
  };

  const requestBody = {
    wallet_type: inputs.wallet_type,
    request_type: inputs.request_type,
    fromDate: formatDate(inputs.fromDate),
    toDate: formatDate(inputs.toDate),
    src_msisdn: mobileNumber,
    ...(inputs.msisdn && { msisdn: inputs.msisdn }),
  };

  const OPTIONS = {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(requestBody),
  };

  const fetchWithTimeout = (
    url,
    options,
    timeout = 60000
  ) => {
    return Promise.race([
      fetch(url, options),
      new Promise((_, reject) =>
        setTimeout(
          () => reject(new Error("Request Timeout")),
          timeout
        )
      ),
    ]);
  };

  try {
    const response = await fetchWithTimeout(
      `${routerUrl}/ctopup-franchise-gui/salesReports`,
      OPTIONS,
      60000
    );

    const data = await response.json();

    console.log("Sales Report Response:", data);

    setMessage(data.message);
    if (data.status === 200) {
      const downloadUrl = data?.data?.downloadUrl;

      if (!downloadUrl) {
        throw new Error("Download URL not found");
      }

     setDownloadUrl(`${routerUrl}${downloadUrl}`);
      setLoading(false);
      setShow(false);
      setShowTable(true);
    } else {
      setShowPopup(true);
    }
  } catch (error) {
    console.error("Error fetching sales reports:", error);

    setMessage(
      error.message || "Something went wrong. Please try again."
    );

    setShowPopup(true);
  } finally {
    setLoading(false);
  }
};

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
      a.download = `SalesReport_${inputs.fromDate}_to_${inputs.toDate}.zip`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      window.URL.revokeObjectURL(blobUrl);

      setShowTable(false);
      setMessage("");
      setInputs({
        wallet_type: "",
        request_type: "",
        msisdn: "",
        fromDate: "",
        toDate: "",
        src_msisdn: mobileNumber || "",
      });
      setShow(true);
    } catch (error) {
      console.error("Error downloading file:", error);
      setMessage(error.message || "Download failed. Please try again.");
      setShowPopup(true);
    } finally {
      setLoading(false);
    }
  };

  const handleOkPopup = () => {
    setShowPopup(false);
    setShow(true);
    setShowTable(false);
    setMessage("");
    setDownloadUrl(null);
    setInputs({
      wallet_type: "",
      request_type: "",
      msisdn: "",
      fromDate: "",
      toDate: "",
      src_msisdn: mobileNumber,
    });
    setErrors({});
  };


  const handleChange1 = (e) => {
    const { name, value } = e.target;
    let processedValue = value.replace(/\D/g, "").slice(0, 10);
    setInputs({ ...inputs, [name]: processedValue });
    setErrors({ ...errors, [name]: "" });
  };

  const currentDate = new Date();
  currentDate.setHours(0, 0, 0, 0);
  const selectedDate = new Date(
    Math.min(currentDate.getFullYear(), 9999),
    currentDate.getMonth(),
    currentDate.getDate(),
  );
  const formattedSelectedDate = `${selectedDate.getFullYear()}-${(
    selectedDate.getMonth() + 1
  )
    .toString()
    .padStart(2, "0")}-${selectedDate.getDate().toString().padStart(2, "0")}`;


  const handleFromdate = (e) => {
    const { name, value } = e.target;
    setInputs({ ...inputs, [name]: value });
    setErrors({ ...errors, [name]: "" });
  };

  const handleTodate = (e) => {
    const { name, value } = e.target;
    setInputs({ ...inputs, [name]: value });
    setErrors({ ...errors, [name]: "" });
  };


  return (
    <div className="main ms-3 " style={{ marginLeft: "5px" }}>
      <div
        className="card me-3 ms-5 mt-4"
        style={{
          backgroundColor: "lightgray",
          border: "0px solid #fc692a",
          width: "87.5%",
        }}
      >
        <div className="heading-wallet  mb-2 m-2 ">
          <h4
            style={{
              color: "#000",
              textAlign: "left",
              padding: "5px",
              marginLeft: "2px",
            }}
          >
            Sales Reports
          </h4>
        </div>
        <form onSubmit={handleSubmit}>
          <div className="row m-2 ">
            <label className="form-label   col-md-4 col-10">
              {" "}
              Wallet Type <span style={{ color: "#fc692a" }}>*</span>
              <select
                className="form-select"
                value={inputs.wallet_type}
                name="wallet_type"
                disabled={showPopup || showTable}
                onChange={handleChange1}
              >
                <option value="">--Select--</option>
                <option value="1">Ctopup</option>
                <option value="2">Cbp</option>
              </select>
              {errors.wallet_type && (
                <p style={{ color: "#fc692a" }}>{errors.wallet_type}</p>
              )}
            </label>
            <label className="form-label col-md-4 col-10">
              {" "}
              Request Type <span style={{ color: "#fc692a" }}>*</span>
              <select
                className="form-select"
                value={inputs.request_type}
                name="request_type"
                disabled={showPopup || showTable}
                onChange={handleChange1}
              >
                <option value="">--Select--</option>
                <option value="1">Summary</option>
                <option value="2">Detailed</option>
              </select>
              {errors.request_type && (
                <p style={{ color: "#fc692a" }}>{errors.request_type}</p>
              )}
            </label>

            <label className="form-label col-md-4 col-10">
              Mobile No
              <input
                className="form-input"
                type="tel"
                onChange={handleChange1}
                placeholder="Enter Mobile Number"
                maxLength={10}
                disabled={showPopup || showTable}
                value={inputs.msisdn}
                name="msisdn"
              />
            </label>
          </div>

          <div className="row m-2">
            <label className="form-label  col-md-4 col-10 mt-2">
              From Date <span style={{ color: "#fc692a" }}>*</span>
              <div className="date-input-width">
                <input
                  className="form-control"
                  type="date"
                  onChange={handleFromdate}
                  placeholder="Enter The From date"
                  value={inputs.fromDate}
                  name="fromDate"
                  disabled={showPopup || showTable}
                  max={formattedSelectedDate}
                />
              </div>
              {errors.fromDate && (
                <p style={{ color: "#fc692a" }}>{errors.fromDate}</p>
              )}
            </label>
            <label className="form-label col-md-4 col-10 mt-2 ">
              To Date <span style={{ color: "#fc692a" }}>*</span>
              <div className="date-input-width">
                <input
                  className="form-control"
                  type="date"
                  onChange={handleTodate}
                  value={inputs.toDate}
                  name="toDate"
                  disabled={showPopup || showTable}
                  placeholder="Enter The To date"
                  max={formattedSelectedDate}
                />
              </div>
              {errors.toDate && (
                <p style={{ color: "#fc692a" }}>{errors.toDate}</p>
              )}
            </label>
          </div>

          {show && (
            <div className="row m-1 ">
              <div className="col ms-1 mt-3">
                <button
                  className="border-0 rounded px-2 py-1 text-white m-1 mb-5"
                  style={{ fontSize: "0.9rem" }}
                  type="submit"
                  disabled={showPopup}
                >
                  Submit
                </button>
                <button
                  className="border-0 rounded px-2 py-1 text-white m-1 ms-3"
                  style={{ fontSize: "0.9rem" }}
                  type="button"
                  onClick={handleOkPopup}
                  disabled={showPopup}
                >
                  Cancel
                </button>
              </div>
            </div>
          )}
        </form>
        {showPopup && (
          <div className="popup mt-5" style={{ width: "370px" }}>
            <div
              className="popup-content  d-flex justify-content-center align-items-center"
              style={{
                boxShadow: "10px 40px 10px rgba(0, 0, 0, 0.1)",
                border: "1px solid #fc692a",
              }}
            >
              <p>{message}</p>
              <button
                className="border-0 rounded text-white m-3 "
                onClick={handleOkPopup}
              >
                OK
              </button>
            </div>
          </div>
        )}


        {loading && (
          <div className="loading-overlay">
            <div className="loading-popup">
              <span
                className="spinner-border spinner-border-sm"
                role="status"
                aria-hidden="true"
              ></span>
              <span>Please wait, downloading report..</span>
            </div>
          </div>
        )}
             {showTable && (
                    
                      <div className="row m-1">
                        <div className="col ms-1 mt-2 mb-4">
                          <button
                            className="btn btn-success border-0 rounded px-2 py-1 text-white m-1"
                            style={{ fontSize: '0.9rem' }}
                            type="button"
                            onClick={downloadCsv}
                          >
                            Export to CSV
                          </button>
                          <button
                            className="btn btn-danger border-0 rounded px-2 py-1 text-white m-1 ms-2"
                            style={{ fontSize: '0.9rem' }}
                            type="button"
                            onClick={handleOkPopup}
                          >
                            Cancel
                          </button>
                        </div>
                      </div>
                   
                  )}
      </div>
    </div>
  );
};

export default SalesReports;
