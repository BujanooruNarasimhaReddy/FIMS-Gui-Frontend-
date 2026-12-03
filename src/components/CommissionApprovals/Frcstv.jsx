import React, { useEffect, useState } from "react";
import { getFrcurl } from "../configloader";
import '../SelfCare/CreateDealer.css';
import '../SelfCare/Dealerstatus.css';

function Frcstv() {
      const [Frcurl, setFrcurl] = useState("");
      const [loading, setLoading] = useState(false);
      const [approving, setApproving] = useState(false);
      const [showPopup, setShowPopup] = useState(false);
      const [message, setMessage] = useState("");
      const [selectedMonth, setSelectedMonth] = useState("");
      const [months, setMonths] = useState([]);
      const [hasFetched, setHasFetched] = useState(false);
      const [previewList, setPreviewList] = useState([]);
       const [circle, setCircles] = useState([]);
    const [selectedCircle, setSelectedCircle] = useState("");
      const usermsidn = localStorage.getItem("ctopupmsisdn");
      const cleanedPhoneNumber = usermsidn ? usermsidn.replace(/"/g, "") : "";
    
      useEffect(() => {
        const fetchRouterUrl = async () => {
          try {
            const url = await getFrcurl();
            setFrcurl(url);
          } catch (error) {
            console.error("Error fetching base URL:", error);
          }
        };
        fetchRouterUrl();
      }, []);
    
      useEffect(() => {
        if (Frcurl) {
          fetchPendingMonths();
          fetchCircle();
        }
      }, [Frcurl]);
    
    const fetchPendingMonths = async () => {
      try {
        const response = await fetch(
          `${Frcurl}/franchise/pending-months?franchise_msisdn=${cleanedPhoneNumber}`
        );
    
        const result = await response.json();

console.log("Full Response:", result);
console.log("Result Data:", result.data);  
        setMonths(Array.isArray(result) ? result : []);
      } catch (error) {
        console.error("Error fetching months:", error);
      }
    };


      const fetchCircle = async () => {
  try {
    const response = await fetch(`${Frcurl}/api/v1/master/circles`
    );

    const result = await response.json();

    console.log("Pending Months Response:", result);

    setCircles(Array.isArray(result) ? result : []);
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
          const apiUrl = `${Frcurl}/franchise/approvals?franchise_msisdn=${cleanedPhoneNumber}&month=${selectedMonth}&circle_id=${selectedCircle}`;
          const response = await fetch(apiUrl, {
            method: "GET",
            headers: { "Content-Type": "application/json" },
          });
          if (!response.ok) {
            throw new Error(`HTTP Error: ${response.status}`);
          }
          const data = await response.json();
          console.log("Approvals Response:", data);
          const list = Array.isArray(data) ? data : Array.isArray(data?.data) ? data.data : [];
          setPreviewList(list);
        } catch (error) {
          console.error("Error fetching approval status:", error);
          setMessage("Failed to fetch approval data");
          setShowPopup(true);
        } finally {
          setLoading(false);
          setHasFetched(true);
        }
      };
    
      const handleOkPopup = () => {
        setShowPopup(false);
        setSelectedMonth("");
        setHasFetched(false);
        setPreviewList([]);
        window.location.reload();
      };

      const getRate = (rate, amount, taxableAmount) => {
        if (rate != null) return `${rate}%`;
        if (!amount || !taxableAmount || Number(taxableAmount) === 0) return "—";
        return `${((Number(amount) / Number(taxableAmount)) * 100).toFixed(2)}%`;
      };

      const fmtAmount = (value) =>
        value != null ? `₹${Number(value).toFixed(2)}` : "—";

      const handleGenerateInvoice = async (preview) => {
        if (!preview) return;
        try {
          setApproving(true);
          const response = await fetch(`${Frcurl}/franchise/api/v1/invoices/generate`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              invoiceNumber: preview.invoiceNumber,
              status: "APPROVED",
              circleId:selectedCircle,
              month: preview.commissionMonth,
              remarks: "Franchise Generated",
              franchiseUserMsisdn: preview.franchiseMsisdn,
              franchiseUserName: "franchiseuser",
            }),
          });
          if (!response.ok) {
            throw new Error(`HTTP Error: ${response.status}`);
          }
          await response.json();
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
     <div className='main ms-3' style={{ marginLeft: "5px" }}>
      <div className='card me-3 ms-5 mt-4' style={{ background: 'lightgray', border: '0px solid #fc692a', width: "87.5%" }}>
        <div className='heading-wallet mb-2 m-2'>
          <h4 style={{ color: "#000", textAlign: 'left', padding: "5px", marginLeft: "2px" }}>
            FRC/STV Commission Invoice Approvals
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
  {months.map((month, index) => (
    <option key={index} value={month}>
      {month}
    </option>
  ))}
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
      <option key={item.circle_id} value={item.circle_id}>
        {item.state_name}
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
                setSelectedMonth("");
                setHasFetched(false);
                setPreviewList([]);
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
        ) : previewList.length > 0 ? (
          previewList.map((preview, index) => (
          <div className="card shadow-sm mb-4 mx-2" key={index}>
  {/* Card Header */}
  <div className="card-header bg-light d-flex justify-content-between align-items-center border-bottom">
    <div>
      <h5 className="text-dark mb-0 fw-normal" style={{ fontSize: '1.05rem' }}>
        Eligible Month : <span className="fw-semibold">{preview.commissionMonth}</span>
      </h5>
      <div className="text-muted mt-1" style={{ fontSize: '0.8rem' }}>
        Invoice No: <strong className="text-dark">{preview.invoiceNumber}</strong>
      </div>
    </div>
    {preview.status && (
      <span className="badge bg-info-subtle text-info border border-info-subtle px-2 py-1 rounded-pill">
        {preview.status}
      </span>
    )}
  </div>

  <div className="card-body p-4 bg-white">
    {/* From / To Address Section */}
    <div className="row g-4 mb-4 pb-3 border-bottom text-start" style={{ fontSize: '0.85rem', lineHeight: '1.5' }}>
      <div className="col-md-6 border-end">
        <p className="mb-1"><strong className="text-uppercase">From:</strong></p>
        <p className="mb-1"><strong>FRANCHISEE/DEALER: <p>{preview.franchiseMsisdn}</p></strong> {preview.franchiseName}</p>
        <p className="mb-1"><strong>FRANCHISE Address:</strong>{preview.dealerAddress}</p>
        <p className="mb-1"><strong>MSISDN:</strong> {preview.franchiseMsisdn}</p>
        <p className="mb-1"><strong>GSTIN No :</strong> {preview.franchiseGstin} {preview.franchisePan && `| PAN: ${preview.franchisePan}`}</p>
        <p className="mb-0"><strong>HSN Code :</strong> {preview.hsnCode}</p>
      </div>
      <div className="col-md-6 ps-md-4">
        <p className="mb-1"><strong className="text-uppercase">To:</strong></p>
        <p className="mb-1"><strong>{preview.bsnlName}</strong></p>
        <p className="mb-1 text-muted">{preview.bsnlAddress}</p>
        <p className="mb-0"><strong>GSTIN No :</strong> {preview.bsnlGstin}</p>
      </div>
    </div>

    {/* Invoice Table Layout */}
    <div className="table-responsive text-start" style={{ fontSize: '0.85rem' }}>
      <table className="table table-sm table-bordered align-middle text-center mb-0" style={{ border: '1px solid #dee2e6' }}>
        <thead>
          <tr className="text-muted border-bottom" style={{ fontSize: '0.75rem', fontWeight: '600' }}>
            <th className="pb-2">SR NO.</th>
            <th className="pb-2">SERVICE TYPE</th>
            <th className="pb-2">ELIGIBLE MONTH</th>
            <th className="pb-2">INCENTIVE TAXABLE AMOUNT (Rs.)</th>
            <th className="p-0 border-bottom-0">
              <div className="pb-1 border-bottom">GST TDS</div>
              <div className="d-flex justify-content-around py-1" style={{ fontSize: '0.7rem' }}>
                <span>RATE (%)</span>
                <span>AMOUNT (Rs.)</span>
              </div>
            </th>
            <th className="p-0 border-bottom-0">
              <div className="pb-1 border-bottom">TDS</div>
              <div className="d-flex justify-content-around py-1" style={{ fontSize: '0.7rem' }}>
                <span>RATE (%)</span>
                <span>AMOUNT (Rs.)</span>
              </div>
            </th>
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
            <td className="py-3 fw-bold">{preview.commissionType}</td>
            <td className="py-3 text-muted fw-normal">{preview.commissionMonth}</td>
            <td className="py-3">{fmtAmount(preview.taxableAmount)}</td>
            <td className="py-3 p-0">
              <div className="d-flex justify-content-around fw-normal">
                <span>{getRate(preview.gstTdsRate, preview.gstTdsAmount, preview.taxableAmount)}</span>
                <span className="fw-semibold">{fmtAmount(preview.gstTdsAmount)}</span>
              </div>
            </td>
            <td className="py-3 p-0">
              <div className="d-flex justify-content-around fw-normal">
                <span>{getRate(preview.tdsRate, preview.tdsAmount, preview.taxableAmount)}</span>
                <span className="fw-semibold">{fmtAmount(preview.tdsAmount)}</span>
              </div>
            </td>
            <td className="py-3 p-0">
              <div className="d-flex justify-content-around fw-normal">
                <span>{getRate(preview.cgstRate, preview.cgstAmount, preview.taxableAmount)}</span>
                <span className="fw-semibold">{fmtAmount(preview.cgstAmount)}</span>
              </div>
            </td>
            <td className="py-3 p-0">
              <div className="d-flex justify-content-around fw-normal">
                  {preview.secondaryGstType === "SGST" ? (
      <>
        <span>{preview.secondaryGstRate?.toFixed(2)}%</span>
        <span className="fw-semibold">
          ₹{preview.secondaryGstAmount?.toFixed(2)}
        </span>
      </>
    ) : (
      <>
        <span>0%</span>
        <span>₹00</span>
      </>
    )}
              </div>
            </td>
            <td className="py-3 p-0">
              <div className="d-flex justify-content-around fw-normal">

           {preview.secondaryGstType === "IGST" ? (
      <>
        <span>{preview.secondaryGstRate?.toFixed(2)}%</span>
        <span className="fw-semibold">
          ₹{preview.secondaryGstAmount?.toFixed(2)}
        </span>
      </>
    ) : (
      <>
         <span>0%</span>
        <span>₹00</span>
      </>
    )}


     
              </div>
            </td>
            <td className="py-3 p-0">
              <div className="d-flex justify-content-around fw-normal">
                
                  {preview.secondaryGstType === "UGST" ? (
      <>
        <span>{preview.secondaryGstRate?.toFixed(2)}%</span>
        <span className="fw-semibold">
          ₹{preview.secondaryGstAmount?.toFixed(2)}
        </span>
      </>
    ) : (
      <>
        <span>0%</span>
        <span>₹00</span>
      </>
    )}
              </div>
            </td>
            <td className="py-3">{fmtAmount(preview.invoiceAmount)}</td>
          </tr>

          {/* Table Meta Adjustments Row */}
          <tr className="border-top">
            <td colSpan="4" className="text-start ps-3 py-3 align-top">
              <div className="mb-1 text-muted">Recovery Amount(Rs.): <span className="text-dark fw-bold">{fmtAmount(preview.recoveryAmount)}</span></div>
              <div className="mb-1 text-muted">Recovery Remarks: <span className="text-dark fw-bold">{preview.recoveryRemarks || "—"}</span></div>
            </td>
            <td colSpan="4" className="text-end pe-4 py-3 align-middle">
              <div className="fw-bold text-dark">Total GST: {fmtAmount(preview.totalGstAmount)}</div>
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    {/* Advance Incentive Highlight Row */}
    <div className="text-end pe-4 py-2 border-top border-bottom text-uppercase fw-bold text-dark" style={{ fontSize: '0.82rem', letterSpacing: '0.5px' }}>
      Advance Incentive Paid: <span className="me-4">{fmtAmount(preview.advanceIncentivePaid)}</span> Due Amount: {fmtAmount(preview.dueAmount)}
    </div>

    {/* Net Invoice Amount Highlight Strip */}
    <div className="d-flex justify-content-between align-items-center bg-light border p-2 px-3 my-3 rounded-2" style={{ fontSize: '0.9rem' }}>
      <div className="fw-bold text-dark">
        Net Invoice amount : <span className="text-muted fw-normal">(Invoice amount - recovery amount)</span>
      </div>
      <div className="fw-bold" style={{ color: '#d97706', fontSize: '1.05rem' }}>
        Rs. {preview.netInvoiceAmount?.toFixed(2)}
      </div>
    </div>

    {/* Action Area */}
    <div className="text-end pt-2">
      <button
        className="btn btn-primary px-4 py-2 border-0 fw-semibold"
        style={{ fontSize: '0.85rem', borderRadius: '6px', backgroundColor: '#1e5474' }}
        onClick={() => handleGenerateInvoice(preview)}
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
  )
}

export default Frcstv
