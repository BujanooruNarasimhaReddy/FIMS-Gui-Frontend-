import React, { useEffect, useState } from "react";
import { getcbpeurl } from "../configloader";
import '../SelfCare/CreateDealer.css';
import '../SelfCare/Dealerstatus.css';
import './CbpInvoice.css';

function Cbp() {
  const [cbpurl, setcbpurl] = useState("");
  const [approvalData, setApprovalData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [approving, setApproving] = useState(false);
  const [showPopup, setShowPopup] = useState(false);
  const [message, setMessage] = useState("");
  const [selectedMonth, setSelectedMonth] = useState("");
  const [months, setMonths] = useState([]);
  const [hasFetched, setHasFetched] = useState(false);
  const firstName = localStorage.getItem('firstname');
  const usermsidn = localStorage.getItem("ctopupmsisdn");
  const cleanedPhoneNumber = usermsidn ? usermsidn.replace(/"/g, "") : "";
    const [circle, setCircles] = useState([]);
    const [selectedCircle, setSelectedCircle] = useState("");
  useEffect(() => {
    const fetchRouterUrl = async () => {
      try {
        const url = await getcbpeurl();
        setcbpurl(url);
      } catch (error) {
        console.error("Error fetching base URL:", error);
      }
    };
    fetchRouterUrl();
  }, []);

  useEffect(() => {
    if (cbpurl) {
      fetchPendingMonths();
      fetchCircle();
    }
  }, [cbpurl]);

const fetchPendingMonths = async () => {
  try {
    const response = await fetch(`${cbpurl}/franchise/pending-months?franchise_msisdn=${cleanedPhoneNumber}`
    );

    const result = await response.json();

    console.log("Pending Months Response:", result);

    setMonths(Array.isArray(result) ? result : []);
  } catch (error) {
    console.error("Error fetching months:", error);
  }
};

  const fetchPaymentStatus = async (e) => {
    if (e) e.preventDefault();
    if (!selectedMonth) {
      setMessage("Please select a month");
      setShowPopup(true);
      return;
    }
    try {
      setLoading(true);
      const apiUrl = `${cbpurl}/franchise/approvals?franchise_msisdn=${cleanedPhoneNumber}&month=${selectedMonth}&circleId=${selectedCircle}`;
      const response = await fetch(apiUrl, {
        method: "GET",
        headers: { "Content-Type": "application/json" },
      });
      if (!response.ok) {
        throw new Error(`HTTP Error: ${response.status}`);
      }
      const data = await response.json();
      setApprovalData(data);
    } catch (error) {
      console.error("Error fetching approval status:", error);
      setMessage("Failed to fetch approval data");
      setShowPopup(true);
    } finally {
      setLoading(false);
      setHasFetched(true);
    }
  };

        const fetchCircle = async () => {
  try {
    const response = await fetch(`${cbpurl}/franchise/circles`
    );

    const result = await response.json();

    console.log("Pending Months Response:", result);

    setCircles(Array.isArray(result) ? result : []);
  } catch (error) {
    console.error("Error fetching months:", error);
  }
};

  const handleOkPopup = () => {
    setShowPopup(false);
    setApprovalData([]);
    setSelectedMonth("");
    setHasFetched(false);
    window.location.reload();
  };

  const generateInvoice = async (workflow) => {
    try {
      setApproving(true);
      const response = await fetch(`${cbpurl}/franchise/api/v1/invoices/generate`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          invoiceNumber: workflow.invoiceNumber,
          month:selectedMonth,
          status: "APPROVED",
          remarks: "Verified and approved",
          franchiseUserMsisdn: cleanedPhoneNumber,
          franchiseUserName:firstName,
          circleId:selectedCircle
        }),
      });
      if (!response.ok) {
        throw new Error(`HTTP Error: ${response.status}`);
      }
      const data = await response.json();
      setMessage("Invoice Generated Successfully");
      setShowPopup(true);
      fetchPaymentStatus();
    } catch (error) {
      console.error("Invoice Generation Failed:", error);
      setMessage("Failed to Generate Invoice");
      setShowPopup(true);
    } finally {
      setApproving(false);
    }
  };

  return (
    <div className='main ms-3 mb-5' style={{ marginLeft: "5px" , overflowY:"auto" }}>
      <div className='card me-3 ms-5 mt-4' style={{ background: 'lightgray', border: '0px solid #fc692a', width: "87.5%" }}>
        <div className='heading-wallet mb-2 m-2'>
          <h4 style={{ color: "#000", textAlign: 'left', padding: "5px", marginLeft: "2px" }}>
            CBP Invoice Approvals
          </h4>
        </div>
<form onSubmit={fetchPaymentStatus}>
        <div className="row m-2 mb-3">
          <div className="col-md-4 col-10">
            <label className="form-label fw-bold">
              Select Month
              <span style={{ color: "#FE7235" }}> *</span>
            </label>
            <select
              className="form-select"
              value={selectedMonth}
              onChange={(e) => setSelectedMonth(e.target.value)}
              disabled={showPopup}
              required
            >
              <option value="">Select Month</option>
              {months?.length > 0 ? (
                months.map((item, index) => (
                  <option key={index} value={item.month}>
                    {item.month}
                  </option>
                ))
              ) : (
                <option disabled>No Pending Months</option>
              )}
            </select>
          </div>
           <div className="col-md-4 col-10">
            <label className="form-label fw-bold">
              Select Circle
              <span style={{ color: "#FE7235" }}> *</span>
            </label>
            <select
              className="form-select"
              value={selectedCircle}
              onChange={(e) => setSelectedCircle(e.target.value)}
              disabled={showPopup}
              required
            >
              <option value="">Select Circle</option>
             {circle?.length > 0 ? (
       circle.map((item) => (
      <option key={item.circleId} value={item.circleId}>
        {item.stateName}
      </option>
    ))
) : (
  <option disabled>No Circle</option>
)}
            </select>
          </div>
          <div className="col-md-4 col-10 d-flex align-items-end">
            <button
              type="submit"
              className='border-0 rounded px-2 py-1 text-white m-1 my-3'
              style={{ fontSize: '0.9rem' }}
              disabled={loading || showPopup}
            >
              {loading ? "Loading..." : "Fetch"}
            </button>
            <button
              disabled={showPopup}
              className='border-0 rounded px-2 py-1 text-white m-1 my-3'
              style={{ fontSize: '0.9rem' }}
              onClick={() => {
                setApprovalData([]);
                setSelectedMonth("");
                setSelectedCircle("");
                setHasFetched(false);
              }}
            >
              Clear
            </button>
          </div>
        </div>
</form>
        {loading ? (
          <div className="text-center mt-5 mb-4">
            <div className="spinner-border text-primary"></div>
          </div>
        ) : approvalData.length > 0 ? (
          approvalData.map((workflow, index) => {
            const details = workflow.commissionDetails;
            const summary = workflow.summary;
            const invSummary = workflow.invoiceSummary;
            const secondaryGstLabel = workflow.isUnionTerritory ? 'UGST' : 'SGST';
            const secondaryGstTotal = workflow.isUnionTerritory
                ? (workflow.ugstAmount || 0)
                : (summary.totalSgstAmount || 0);

            return (
              <div className="invoice-container" key={index}>

                {/* Invoice Title */}
                <div className="invoice-title">
                  CBP COMMISSION PROVISIONAL INVOICE
                </div>

                {/* Invoice Header */}
                <div className="invoice-header-row">
                  <div className="invoice-number">
                    <label>INVOICE No:</label>
                    <input
                      type="text"
                      value={workflow.invoiceNumber}
                      readOnly
                    />
                  </div>
                  <div className="invoice-date">
                    <strong>INVOICE Date:</strong>{" "}
                    {new Date(workflow.invoiceDate).toLocaleString("en-GB")}
                  </div>
                </div>

                {/* From / To Section */}
                <div className="invoice-party-section">
                  <div className="party-column">
                    <div className="party-title">From:</div>
                    <div><strong>FRANCHISE/DEALER:</strong> {workflow.franchiseName}</div>
                    <div><strong strong> FRANCHISE Address:</strong>{workflow.franchiseAddress}</div>
                    <div><strong>MSISDN:</strong> {workflow.franchiseMsisdn}</div>
                    <div><strong>GSTIN No:</strong> {workflow.franchiseGstin}</div>
                    <div><strong>HSN Code:</strong> {workflow.hsnCode}</div>
                  </div>
                  <div className="party-column to-column">
                    <div className="party-title">To:</div>
                    <div><strong>{workflow.bsnlName}</strong></div>
                    <div>{workflow.bsnlAddress}</div>
                    <div><strong>GSTIN No:</strong> {workflow.bsnlGstin}</div>
                  </div>
                </div>

                {/* Invoice Table */}
                <div className="invoice-table-wrapper">
                  <table className="provisional-invoice-table">
                    <thead>
                      <tr>
                        <th rowSpan="2">SR.<br />NO.</th>
                        <th rowSpan="2">SERVICE TYPE</th>
                        <th rowSpan="2">ELIGIBLE<br />MONTH</th>
                        <th rowSpan="2">TYPE</th>
                        <th rowSpan="2">SLAB</th>
                        <th rowSpan="2">COMMISSION<br />AMOUNT<br />(TAXABLE) (A)</th>
                        <th rowSpan="2">TDS<br />AMOUNT (B)</th>
                        <th rowSpan="2">OTF Paid<br />(Advance<br />Payment) (A-B)</th>
                        <th colSpan="2">CGST</th>
                        <th colSpan="2">SGST</th>
                          <th colSpan="2">IGST</th>
                        <th colSpan="2">UGST</th>
                      </tr>
                      <tr>
                        <th>COST RATE (%)<br />AMOUNT (Rs.)</th>
                        <th>AMOUNT (Rs.)</th>
                        <th>COST RATE (%)<br />AMOUNT (Rs.)</th>
                        <th>AMOUNT (Rs.)</th>
                           <th>COST RATE (%)<br />AMOUNT (Rs.)</th>
                        <th>AMOUNT (Rs.)</th>
                        <th>COST RATE (%)<br />AMOUNT (Rs.)</th>
                        <th>AMOUNT (Rs.)</th>
                      </tr>
                    </thead>
                    <tbody>
                      {details.map((detail, dIdx) => (
                        <tr key={dIdx}>
                          {dIdx === 0 && (
                            <>
                              <td rowSpan={details.length}>1</td>
                              <td rowSpan={details.length} className="service-type">
                                {workflow.commissionType}
                              </td>
                              <td rowSpan={details.length}>{workflow.commissionMonth}</td>
                            </>
                          )}
                          <td>{detail.type}</td>
                          <td>{detail.slab}</td>
                          <td>₹{(detail.commissionAmount || 0).toFixed(2)}</td>
                          <td>₹{(detail.tdsAmount || 0).toFixed(2)}</td>
                          <td>₹{(detail.otfPaid || 0).toFixed(2)}</td>
                          <td>{detail.cgstRate || 0}%</td>
                          <td>₹{(detail.cgstAmount || 0).toFixed(2)}</td>
                          <td>{detail.sgstRate || 0}%</td>
                          <td>₹{(detail.sgstAmount || 0).toFixed(2)}</td>
                            <td>{detail.igstRate || 0}%</td>
                          <td>₹{(detail.igstAmount || 0).toFixed(2)}</td>
                          <td>{detail.ugstRate || 0}%</td>
                          <td>₹{(detail.ugstAmount || 0).toFixed(2)}</td>
                        </tr>
                      ))}

                      {/* Recovery / Total Row */}
                      <tr>
                        <td colSpan="5" className="recovery-cell">
                          <div>Recovery Amount(Rs.): <strong>{workflow.recoveryAmount}</strong></div>
                        </td>
                        <td className="total-label">TOTAL</td>
                        <td>₹{summary?.totalTdsAmount?.toFixed(2)}</td>
                        <td>₹{summary?.totalOtfPaid?.toFixed(2)}</td>
                        <td colSpan="2">
                          Total CGST: <strong>₹{summary?.totalCgstAmount?.toFixed(2)}</strong>
                        </td>
                        <td colSpan="2">
                          Total {secondaryGstLabel}: <strong>₹{secondaryGstTotal?.toFixed(2)}</strong>
                        </td>
                        <td colSpan="2">
                          Total IGST: <strong>₹{summary?.totalIgstAmount?.toFixed(2)}</strong>
                        </td>
                        <td colSpan="2">
                          Total UGST: <strong>₹{summary?.totalUgstAmount?.toFixed(2)}</strong>
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>

                {/* Summary Table */}
                <table className="invoice-summary-table">
                  <thead>
                    <tr>
                      <th>COMMISSION AMOUNT<br />(Rs.)</th>
                      <th>GST<br />(Rs.)</th>
                      <th>INVOICE AMOUNT<br />(Rs.)</th>
                      <th>TDS<br />(Rs.)</th>
                      <th>GST TDS<br />(Rs.)</th>
                      <th>GROSS PAYABLE<br />(Rs.)</th>
                      <th>ADVANCE PAYMENT<br />(Rs.)</th>
                      <th>NET PAYABLE<br />(Rs.)</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <td>₹{invSummary.commissionAmount.toFixed(2)}</td>
                      <td>₹{invSummary.gstAmount.toFixed(2)}</td>
                      <td>₹{invSummary.invoiceAmount.toFixed(2)}</td>
                      <td>₹{invSummary.tdsAmount.toFixed(2)}</td>
                      <td>₹{invSummary.gstTdsAmount.toFixed(2)}</td>
                      <td>₹{invSummary.grossPayable.toFixed(2)}</td>
                      <td>₹{invSummary.advancePayment.toFixed(2)}</td>
                      <td>₹{invSummary.netPayable.toFixed(2)}</td>
                    </tr>
                  </tbody>
                </table>

                {/* Notes */}
                <div className="invoice-notes">
                  <div><strong>NOTE:</strong></div>
                  <div>1. CBP provisional Invoice is provided in Sanchartsoft purely based on the OTF Commission paid and TDS deducted by zonal Ctopup system.</div>
                  <div>2. SSA has to cross check the commission paid and TDS deduction rates thoroughly before entering the provisional invoice details into ERP system.</div>
                </div>

                {/* Confirm Button */}
                <div className="invoice-confirm-section">
                  <button
                    type="button"
                    className="invoice-confirm-btn"
                    onClick={() => generateInvoice(workflow)}
                    disabled={approving || showPopup}
                  >
                    {approving ? (
                      <>
                        <span className="spinner-border spinner-border-sm me-2" role="status"></span>
                        Processing...
                      </>
                    ) : (
                      "Confirm"
                    )}
                  </button>
                </div>

              </div>
            );
          })
        ) : (
          hasFetched && !loading && (
            <div className="alert alert-warning mx-2">
              No Pending Approvals Found
            </div>
          ))}

        {showPopup && (
          <div className="popup mt-5" style={{ width: '370px' }}>
            <div
              className="popup-content d-flex justify-content-center align-items-center"
              style={{
                boxShadow: '10px 40px 10px rgba(0, 0, 0, 0.1)',
                border: '1px solid #fc692a',
                borderRadius: '10px',
                padding: '20px',
                backgroundColor: '#fff',
              }}
            >
              <p className="m-2">{message}</p>
              <button
                className='border-0 rounded text-white m-3'
                style={{
                  backgroundColor: '#fc692a',
                  padding: '8px 20px',
                  borderRadius: '10px',
                }}
                onClick={handleOkPopup}
              >
                OK
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default Cbp;

