import React, { useEffect, useState } from "react";
import { getRouterUrl } from "../configloader"; // ✅ Adjust path if needed
import "./PaymentReceipt.css"; // ✅ We'll define custom scrollbar styles here

const PaymentReceipt = () => {
  const [paymentData, setPaymentData] = useState(null);
  const [message, setMessage] = useState("");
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

    const fetchPaymentStatus = async () => {
      const currentUrl = window.location.href;
      const refId = currentUrl.split("?")[1]; // ✅ gets everything after '?'
      console.log("refId:", refId);

      if (!refId) {
        setMessage("Reference ID not found!");
        return;
      }

      try {
        const apiUrl = `${routerUrl}/ctopup-franchise-gui/stock-payment-status?info=${encodeURIComponent(
          refId
        )}`;

        console.log("Fetching payment status for refId:", refId);
        const response = await fetch(apiUrl, {
          method: "GET",
          headers: { "Content-Type": "application/json" },
        });

        const data = await response.json();
        console.log("Payment Status Response:", data);

        if (data?.data) {
          setPaymentData(data.data);
        } else {
          setPaymentData({
            referenceNo: "N/A",
            transactionId: "N/A",
            integratorId: "N/A",
            datetime: new Date().toLocaleString(),
            method: "N/A",
            bankId: "N/A",
            amount: "₹0.00",
            error: data.message,
          });
        }
      } catch (error) {
        console.error("Error fetching payment status:", error);
        setMessage("Error checking payment status.");
        setPaymentData({
          referenceNo: "N/A",
          transactionId: "N/A",
          integratorId: "N/A",
          datetime: new Date().toLocaleString(),
          method: "N/A",
          bankId: "N/A",
          amount: "₹0.00",
          error: "Unable to fetch payment status",
        });
      }
    };

    fetchPaymentStatus();
  }, [routerUrl]);

  const txnSuccess =
    paymentData && paymentData.txnstatus?.toLowerCase() === "success";

  return (
<div className="receipt-container">
  <div className="receipt-card">
    {/* ✅ Status Heading */}
    {txnSuccess ? (
      <h2 className="receipt-status success">Payment Successful ✅ </h2>
    ) : (
      <h2 className="receipt-status failed">Payment Failed ❌ </h2>
    )}

    {/* ✅ Payment Details */}
    {paymentData ? (
      <div className="receipt-details">
        <p><strong>Reference ID:</strong> {localStorage.getItem("refId")}</p>
        <p><strong>Status:</strong> {paymentData.txnstatus || "N/A"}</p>
        <p><strong>Message:</strong> {paymentData.errormessage || "N/A"}</p>
        <p><strong>Reference No:</strong> {paymentData.referenceNo || "N/A"}</p>
        <p><strong>Transaction ID:</strong> {paymentData.transactionId || "N/A"}</p>
        <p><strong>Integrator ID:</strong> {paymentData.integratorId || "N/A"}</p>
        <p><strong>Payment Method:</strong> {paymentData.method || paymentData.paymentmode || "N/A"}</p>
        <p><strong>Bank ID:</strong> {paymentData.bankId || "N/A"}</p>
        <p><strong>Amount:</strong> ₹{paymentData.amount || "0.00"}</p>
        <p><strong>Transaction Date:</strong> {paymentData.transdate || paymentData.datetime || "N/A"}</p>

        {paymentData.error && (
          <p className="receipt-error">
            <strong>Error:</strong> {paymentData.error}
          </p>
        )}
      </div>
    ) : (
      <p className="receipt-loading">
        {message || "Loading payment details..."}
      </p>
    )}

    {/* ✅ Back Button */}
    <button
      className="receipt-button"
      onClick={() => (window.location.href = "/")}
    >
      Back to Home
    </button>
  </div>
</div>

  );
};

export default PaymentReceipt;
