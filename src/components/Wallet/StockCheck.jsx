import React, { useState, useEffect } from "react";
import { getRouterUrl } from "../configloader";
import '../Wallet/PaymentReceipt.css';
const StatusCheck = () => {
  const [routerUrl, setRouterUrl] = useState("");
  const [refid, setRefId] = useState("");
  const [message, setMessage] = useState("");
  const [showPopup, setShowPopup] = useState(false);
  const [loading, setLoading] = useState(false);
  const [showTable, setShowTable] = useState(false);
  const [tableData, setTableData] = useState(null);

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
    setShowTable(false);

    try {
      const response = await fetch(
        `${routerUrl}/ctopup-franchise-gui/stock-payment-info?tid=${refid}`,
        {
          method: "GET",
          headers: { "Content-Type": "application/json" },
        }
      );

      const data = await response.json();
      console.log("Response:", data);

      if (data.status === 200 && data.data) {
        setMessage("✅ Transaction found successfully!");
        setTableData(data.data);
        setShowTable(true);
      } else {
        setMessage(data.message || "❌ Transaction not found.");
        setShowPopup(true);
      }
    } catch (error) {
      console.error("Error fetching payment status:", error);
      setMessage("⚠️ An error occurred while checking the status.");
      setShowPopup(true);
    } finally {
      setLoading(false);
    }
  };

  const handleOkPopup = () => {
    window.location.reload("")
  };
const handleClick = () => {
      window.location.reload("")
}
  return (
    <div className="main ms-3" style={{ marginLeft: "5px" }}>
      <div
        className="card me-3 ms-5 mt-4"
        style={{
          background: "lightgray",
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
              marginLeft: "2px",
            }}
          >
            Status Check
          </h4>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="row m-2">
            <label className="form-label ms-1 col-md-4 col-10">
              Reference Number <span style={{ color: "#fc692a" }}>*</span>
              <input
                className="form-input"
                type="text"
                placeholder="Enter Reference Number"
                value={refid}
                name="refid"
                onChange={(e) => setRefId(e.target.value)}
                required
              />
            </label>

            <div>
              <button
                className="border-0 rounded px-2 py-1 text-white m-1 my-3"
                style={{ fontSize: "0.9rem", backgroundColor: "#fc692a" }}
                type="submit"
                disabled={loading}
              >
                {loading ? "Checking..." : "Check Status"}
              </button>
              <button
                className="border-0 rounded px-2 py-1 text-white m-1"
                style={{ fontSize: "0.9rem", backgroundColor: "#fc692a" }}
                type="button"

                disabled={loading}
                onClick={handleClick}
              >
                Cancel
              </button>
            </div>
          </div>
        </form>

        {showPopup && (
          <div className="popup mt-5" style={{ width: '370px' }}>
            <div className="popup-content  d-flex justify-content-center align-items-center" style={{ boxShadow: '10px 40px 10px rgba(0, 0, 0, 0.1)', border: '1px solid #fc692a' }}>
              <p>{message}</p>
              <button
                className='border-0 rounded text-white m-3 '
                onClick={handleOkPopup}>OK</button>
            </div>
          </div>
        )}

{showTable && (
  <div
    style={{
      maxHeight: "400px",
      overflowY: "auto",
      margin: "20px",
      border: "1px solid #ddd",
      borderRadius: "8px",
      fontSize:"16px"
    }}
  >
    <table className="table table-bordered text-center">
      <thead className="status-header">
        <tr>
          <th>Ref ID</th>
          <th>Ctopup No</th>
          <th>Amount</th>
          <th>Erp Cust Code</th>
          <th>Dealer ID</th>
          <th style={{fontSize:"15px"}}>Sales Org Code</th>
          <th>Sales Off Code</th>
          <th>Sale Type</th>
          <th>Contact No</th>
          <th>Email</th>
          <th>Return URL</th>
          <th>Agency</th>
          <th>BSNL TxID</th>
          <th>Status</th>
          <th>Remarks</th>
          <th>Integrator ID</th>
          <th>Zone</th>
          <th>S2S URL</th>
          <th>IP</th>
          <th>Process Status</th>
          <th>Created Date</th>
          <th>Modified Date</th>
        </tr>
      </thead>

      <tbody>
        {tableData ? (
          <tr>
            <td>{tableData.refid}</td>
            <td>{tableData.ctopupno}</td>
            <td>{tableData.amount}</td>
            <td>{tableData.erpcustcode}</td>
            <td>{tableData.dealerid}</td>
            <td>{tableData.salesorgcode}</td>
            <td>{tableData.salesoffcode}</td>
            <td>{tableData.saletype}</td>
            <td>{tableData.contactno}</td>
            <td>{tableData.email}</td>
            <td>{tableData.return_url}</td>
            <td>{tableData.agency}</td>
            <td>{tableData.bsnltxid}</td>
            <td>{tableData.status}</td>
            <td>{tableData.remarks || "—"}</td>
            <td>{tableData.integratorid || "—"}</td>
            <td>{tableData.zone}</td>
            <td>{tableData.s2sUrl}</td>
            <td>{tableData.ip}</td>
            <td>{tableData.processStatus}</td>
            <td>{new Date(tableData.createdDate).toLocaleString()}</td>
            <td>
              {tableData.modifiedDate
                ? new Date(tableData.modifiedDate).toLocaleString()
                : "—"}
            </td>
          </tr>
        ) : (
          <tr>
            <td colSpan="22">No data available</td>
          </tr>
        )}
      </tbody>
    </table>
  </div>
)}



      </div>
    </div>
  );
};

export default StatusCheck;
