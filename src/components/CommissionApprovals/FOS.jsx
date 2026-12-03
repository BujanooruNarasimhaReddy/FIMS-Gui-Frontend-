import React, { useEffect, useState } from "react";
import { getFOSurl } from "../configloader";
import '../SelfCare/CreateDealer.css';
import '../SelfCare/Dealerstatus.css';

function FOS() {
  const [fosurl, setFosurl] = useState("");
  const [approvalData, setApprovalData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [approving, setApproving] = useState(false);
  const [showPopup, setShowPopup] = useState(false);
  const [message, setMessage] = useState("");
  const [selectedMonth, setSelectedMonth] = useState("");
  const [months, setMonths] = useState([]);
  const [hasFetched, setHasFetched] = useState(false);
  const [remarks, setRemarks] = useState("");
  const firstName = localStorage.getItem('firstname');
  const usermsidn = localStorage.getItem("ctopupmsisdn");
  const cleanedPhoneNumber = usermsidn ? usermsidn.replace(/"/g, "") : "";
  const [circle, setCircles] = useState([]);
  const [selectedCircle, setSelectedCircle] = useState("");
  const [selectedInvoice, setSelectedInvoice] = useState("");
  const [pendingInvoices, setPendingInvoices] = useState([]);

  useEffect(() => {
    const fetchRouterUrl = async () => {
      try {
        const url = await getFOSurl();
        setFosurl(url);
      } catch (error) {
        console.error("Error fetching base URL:", error);
      }
    };
    fetchRouterUrl();
  }, []);

  useEffect(() => {
    if (fosurl) {
      fetchPendingMonths();
      fetchCircle();
    }
  }, [fosurl]);

  const fetchPendingMonths = async () => {
    try {
      const response = await fetch(`${fosurl}/api/registered-invoice/commission-months?franchiseMsisdn=${cleanedPhoneNumber}`);
      const result = await response.json();
      setMonths(Array.isArray(result.data) ? result.data : []);
    } catch (error) {
      console.error("Error fetching months:", error);
    }
  };
    const fetchPendingInvoice = async (month, circle) => {
    try {
      const response = await fetch(`${fosurl}/api/registered-invoice/pending-bill-invoices?commissionMonth=${month}&franchiseMsisdn=${cleanedPhoneNumber}&circleId=${circle}`);
      const result = await response.json();
      setPendingInvoices(Array.isArray(result.data) ? result.data : []);
    } catch (error) {
      console.error("Error fetching pending invoices:", error);
    }
  };

  const fetchCircle = async () => {
    try {
      const response = await fetch(`${fosurl}api/gst-circle-states`);
      const result = await response.json();
      setCircles(Array.isArray(result.data) ? result.data : []);
    } catch (error) {
      console.error("Error fetching circles:", error);
    }
  };

  const fetchPaymentStatus = async (e, silent = false) => {
    if (e) e.preventDefault();
    if (!selectedMonth) {
      if (!silent) {
        setMessage("Please select a month");
        setShowPopup(true);
      }
      return;
    }
    if (!selectedInvoice) {
      if (!silent) {
        setMessage("Please select an invoice");
        setShowPopup(true);
      }
      return;
    }
    try {
      setLoading(true);
      const apiUrl = `${fosurl}/api/registered-invoice/${selectedInvoice}/franchise-approval/invoice-preview`;
      const response = await fetch(apiUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          franchiseUserMsisdn: cleanedPhoneNumber,
          franchiseUsername: firstName,
          franchiseRemarks: remarks,
          gstCircleId: selectedCircle
        }),
      });
      if (!response.ok) {
        throw new Error(`HTTP Error: ${response.status}`);
      }
      const data = await response.json();
      const invoiceData = data?.data;
      setApprovalData(invoiceData ? [invoiceData] : []);
    } catch (error) {
      console.error("Error fetching approval status:", error);
      if (!silent) {
        setMessage("Failed to fetch approval data");
        setShowPopup(true);
      }
    } finally {
      setLoading(false);
      setHasFetched(true);
    }
  };

  const handleOkPopup = () => {
    setShowPopup(false);
    setApprovalData([]);
    setSelectedMonth("");
    setSelectedCircle("");
    setSelectedInvoice("");
    setHasFetched(false);
    setRemarks("");
    window.location.reload();
  };

  const generateInvoice = async (workflow) => {
    try {
      setApproving(true);
      const response = await fetch(`${fosurl}/api/ssa-approval`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          invoiceNo: workflow.invoiceNumber,
          status: "APPROVED",
          remarks: remarks.trim() || "Add Remarks",
          approvedBy: firstName,
          franchiseMsisdn: cleanedPhoneNumber,
          circleId: selectedCircle
        }),
      });
      if (!response.ok) {
        throw new Error(`HTTP Error: ${response.status}`);
      }
      const data = await response.json();
      setMessage("Invoice Generated Successfully");
      setShowPopup(true);
      fetchPaymentStatus(null, true);
    } catch (error) {
      console.error("Invoice Generation Failed:", error);
      setMessage("Failed to Generate Invoice");
      setShowPopup(true);
    } finally {
      setApproving(false);
    }
  };

  return (
    <div className='main ms-3 mb-5' style={{ marginLeft: "5px", overflowY: "auto" }}>
      <div className='card me-3 ms-5 mt-4' style={{ background: 'lightgray', border: '0px solid #fc692a', width: "87.5%" }}>
        <div className='heading-wallet mb-2 m-2'>
          <h4 style={{ color: "#000", textAlign: 'left', padding: "5px", marginLeft: "2px" }}>
            FOS Commission Invoice Approvals
          </h4>
        </div>
        <form onSubmit={fetchPaymentStatus}>
          <div className="row m-2 mb-3">
            <div className="col-md-3 col-10">
              <label className="form-label fw-bold">
                Select Month
                <span style={{ color: "#FE7235" }}> *</span>
              </label>
              <select
                className="form-select"
                value={selectedMonth}
               onChange={(e) => {
    setSelectedMonth(e.target.value);
}}
                disabled={showPopup}
                required
              >
                <option value="">Select Month</option>
                {months?.length > 0 ? (
                  months.map((item, index) => (
                    <option key={index} value={item}>
                      {item}
                    </option>
                  ))
                ) : (
                  <option disabled>No Pending Months</option>
                )}
              </select>
            </div>
             
            <div className="col-md-3 col-10">
              <label className="form-label fw-bold">
                Select Circle
                <span style={{ color: "#FE7235" }}> *</span>
              </label>
              <select
                className="form-select"
                value={selectedCircle}
                onChange={(e) => {
                  const circleVal = e.target.value;
                  setSelectedCircle(circleVal);
                  setSelectedInvoice("");
                  if (selectedMonth) {
                    fetchPendingInvoice(selectedMonth, circleVal);
                  }
                }}
                disabled={showPopup}
                required
              >
                <option value="">Select Circle</option>
                {circle?.length > 0 ? (
                  circle.map((item, index) => (
                    <option key={item.stateCode || index} value={item.stateCode}>
                      {item.stateName}
                    </option>
                  ))
                ) : (
                  <option disabled>No Circle</option>
                )}
              </select>
            </div>
           <div className="col-md-3 col-10">
              <label className="form-label fw-bold">
                Invoice Already
                <span style={{ color: "#FE7235" }}> *</span>
              </label>
              <select
                className="form-select"
                value={selectedInvoice}
                onChange={(e) => setSelectedInvoice(e.target.value)}
                disabled={showPopup}
                required
              >
                <option value="">Select Invoice</option>
                {pendingInvoices?.length > 0 ? (
                  pendingInvoices.map((item, index) => (
                    <option key={index} value={item.invoiceNumber || item}>
                      {item.invoiceNumber || item}
                    </option>
                  ))
                ) : (
                  <option disabled>No Invoices</option>
                )}
              </select>
            </div>
            <div className="col-md-3 col-10 d-flex align-items-end">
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
                  setSelectedInvoice("");
                  setHasFetched(false);
                  setRemarks("");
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
          approvalData.map((workflow, index) => (
            <div className="card shadow-sm mb-4 mx-2" key={index}>
              {/* Card Header */}
              <div className="card-header bg-light d-flex justify-content-between align-items-center border-bottom">
                <div>
                  <h5 className="text-dark mb-0 fw-normal" style={{ fontSize: '1.05rem' }}>
                    Commission Month : <span className="fw-semibold">{workflow.elgMonth}</span>
                  </h5>
                  <div className="text-muted mt-1" style={{ fontSize: '0.8rem' }}>
                    Invoice No: <strong className="text-dark">{workflow.invoiceNumber}</strong>
                  </div>
                </div>
                <span className="badge bg-info-subtle text-info border border-info-subtle px-2 py-1 rounded-pill">
                  {workflow.franchiseStatus}
                </span>
              </div>

              <div className="card-body p-4 bg-white">
                {/* From / To Address Section */}
                <div className="row g-4 mb-4 pb-3 border-bottom text-start" style={{ fontSize: '0.85rem', lineHeight: '1.5' }}>
                  <div className="col-md-6 border-end">
                    <p className="mb-1"><strong className="text-uppercase">From:</strong></p>
                    <p className="mb-1"><strong>FRANCHISE/DEALER:</strong> {workflow.dealerName}</p>
                    <p className="mb-1"><strong>Dealer Code:</strong> {workflow.dealercode}</p>
                    <p className="mb-1"><strong>MSISDN:</strong> {workflow.ctopupno}</p>
                    <p className="mb-1"><strong>GSTIN No :</strong> {workflow.dealerGstin} {workflow.panno && `| PAN: ${workflow.panno}`}</p>
                  </div>
                  <div className="col-md-6 ps-md-4">
                    <p className="mb-1"><strong className="text-uppercase">To:</strong></p>
                    <p className="mb-1"><strong>{workflow.bsnlName}</strong></p>
                    <p className="mb-1 text-muted">{workflow.bsnlAddress}</p>
                    <p className="mb-0"><strong>GSTIN No :</strong> {workflow.bsnlGstin}</p>
                  </div>
                </div>

                {/* Invoice Table */}
                <div className="table-responsive text-start" style={{ fontSize: '0.85rem' }}>
                  <table className="table table-sm table-bordered align-middle text-center mb-0" style={{ border: '1px solid #dee2e6' }}>
                    <thead>
                      <tr className="text-muted border-bottom" style={{ fontSize: '0.75rem', fontWeight: '600' }}>
                        <th className="pb-2">SR NO.</th>
                        <th className="pb-2">SERVICE TYPE</th>
                        <th className="pb-2">ELIGIBLE MONTH</th>
                        <th className="pb-2">INCENTIVE TAXABLE AMOUNT (Rs.)</th>
                        <th className="pb-2">TDS AMOUNT (Rs.)</th>
                        <th className="p-0 border-bottom-0">
                          <div className="pb-1 border-bottom">CGST</div>
                          <div className="d-flex justify-content-around py-1" style={{ fontSize: '0.7rem' }}>
                            <span>RATE (%)</span>
                            <span>AMOUNT (Rs.)</span>
                          </div>
                        </th>
                        <th className="p-0 border-bottom-0">
                          <div className="pb-1 border-bottom">SGST</div>
                          <div className="d-flex justify-content-around py-1" style={{ fontSize: '0.7rem' }}>
                            <span>RATE (%)</span>
                            <span>AMOUNT (Rs.)</span>
                          </div>
                        </th>
                        <th className="p-0 border-bottom-0">
                          <div className="pb-1 border-bottom">IGST</div>
                          <div className="d-flex justify-content-around py-1" style={{ fontSize: '0.7rem' }}>
                            <span>RATE (%)</span>
                            <span>AMOUNT (Rs.)</span>
                          </div>
                        </th>
                        <th className="p-0 border-bottom-0">
                          <div className="pb-1 border-bottom">UGST</div>
                          <div className="d-flex justify-content-around py-1" style={{ fontSize: '0.7rem' }}>
                            <span>RATE (%)</span>
                            <span>AMOUNT (Rs.)</span>
                          </div>
                        </th>
                        <th className="pb-2">INVOICE AMOUNT (Rs.)</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr className="border-bottom-0 fw-semibold text-dark" style={{ fontSize: '0.9rem' }}>
                        <td className="py-3 text-muted fw-normal">1</td>
                        <td className="py-3 fw-bold">FOS</td>
                        <td className="py-3 text-muted fw-normal">{workflow.elgMonth}</td>
                        <td className="py-3">₹{workflow.grossamount?.toFixed(2)}</td>
                        <td className="py-3">₹{(workflow.tdsAmount ?? 0).toFixed(2)}</td>
                        <td className="py-3 p-0">
                          <div className="d-flex justify-content-around fw-normal">
                            <span>{workflow.cgstRate}%</span>
                            <span className="fw-semibold">₹{workflow.cgstAmount?.toFixed(2)}</span>
                          </div>
                        </td>
                        <td className="py-3 p-0">
                          <div className="d-flex justify-content-around fw-normal">
                            <span>{workflow.sgstRate}%</span>
                            <span className="fw-semibold">₹{workflow.sgstAmount?.toFixed(2)}</span>
                          </div>
                        </td>
                        <td className="py-3 p-0">
                          <div className="d-flex justify-content-around fw-normal">
                            <span>{workflow.igstRate}%</span>
                            <span className="fw-semibold">₹{workflow.igstAmount?.toFixed(2)}</span>
                          </div>
                        </td>
                        <td className="py-3 p-0">
                          <div className="d-flex justify-content-around fw-normal">
                            <span>{workflow.ugstRate}%</span>
                            <span className="fw-semibold">₹{workflow.ugstAmount?.toFixed(2)}</span>
                          </div>
                        </td>
                        <td className="py-3">₹{workflow.invoiceAmount?.toFixed(2)}</td>
                      </tr>

                      {/* Table Meta Adjustments Row */}
                      <tr className="border-top">
                        <td colSpan="4" className="text-start ps-3 py-3 align-top">
                          <div className="mb-1 text-muted">Recovery Amount(Rs.): <span className="text-dark fw-bold">{workflow.recoveryAmount}</span></div>
                          <div className="text-muted">GST TDS: <span className="text-dark fw-semibold">{workflow.tdsRate ?? 0}% = ₹{(workflow.tdsAmount ?? 0).toFixed(2)}</span></div>
                        </td>
                        <td colSpan="6" className="text-end pe-4 py-3 align-middle">
                          <div className="fw-bold text-dark">Total GST: ₹{workflow.totalGst?.toFixed(2)}</div>
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>

                {/* Advance Incentive Highlight Row */}
                <div className="text-end pe-4 py-2 border-top border-bottom text-uppercase fw-bold text-dark" style={{ fontSize: '0.82rem', letterSpacing: '0.5px' }}>
                  Advance Incentive Paid: <span className="me-4">₹{workflow.advanceIncentivePaid?.toFixed(2)}</span> Due Amount: ₹{workflow.dueAmount?.toFixed(2)}
                </div>

                {/* Net Invoice Amount Highlight Strip */}
                <div className="d-flex justify-content-between align-items-center bg-light border p-2 px-3 my-3 rounded-2" style={{ fontSize: '0.9rem' }}>
                  <div className="fw-bold text-dark">
                    Net Invoice amount : <span className="text-muted fw-normal">(Invoice amount - recovery amount)</span>
                  </div>
                  <div className="fw-bold" style={{ color: '#d97706', fontSize: '1.05rem' }}>
                    Rs. {workflow.netInvoiceAmount?.toFixed(2)}
                  </div>
                </div>

                {/* Action Area */}
                <div className="d-flex justify-content-between align-items-center pt-2 gap-3">
                  <div className="flex-grow-1 text-start">
                    <label className="form-label fw-semibold mb-1" style={{ fontSize: '0.85rem' }}>
                      Remarks
                    </label>
                    <input
                      type="text"
                      className="form-control"
                      style={{ fontSize: '0.85rem' }}
                      placeholder="Enter remarks"
                      value={remarks}
                      onChange={(e) => setRemarks(e.target.value)}
                      disabled={approving || showPopup}
                    />
                  </div>
                  <div className="pt-3">
                    <button
                      className="btn btn-primary px-4 py-2 border-0 fw-semibold"
                      style={{ fontSize: '0.85rem', borderRadius: '6px', backgroundColor: '#1e5474' }}
                      onClick={() => generateInvoice(workflow)}
                      disabled={approving || showPopup}
                    >
                      {approving ? (
                        <>
                          <span className="spinner-border spinner-border-sm me-2" role="status"></span>
                          Processing...
                        </>
                      ) : (
                        "Generate Invoice"
                      )}
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))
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

export default FOS;
