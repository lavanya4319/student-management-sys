import React, { useState } from "react";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import StudentLayout from "../../layouts/StudentLayout";
import { useStudentPortal } from "../../context/StudentPortalContext";
import portalApi from "../../services/portalApi";

export default function StudentPayment() {
  const { state } = useLocation();
  const { id } = useParams();
  const navigate = useNavigate();
  const { fees, refreshPortal } = useStudentPortal();
  const [isProcessing, setIsProcessing] = useState(false);
  const [message, setMessage] = useState(null);
  const [method, setMethod] = useState("card");
  const [cardName, setCardName] = useState("");
  const [cardNumber, setCardNumber] = useState("");
  const [cardExpiry, setCardExpiry] = useState("");
  const [cardCvv, setCardCvv] = useState("");
  const [upiId, setUpiId] = useState("");
  const [bank, setBank] = useState("HDFC");
  const [txnId, setTxnId] = useState("");

  const feeId = Number(id);
  const feeFromState = state?.fee;
  const fee = feeFromState || fees.find((f) => Number(f.id) === feeId);

  if (!fee) {
    return (
      <StudentLayout>
        <div className="dashboard-loading">Fee information not available.</div>
      </StudentLayout>
    );
  }

  const handlePaymentSubmit = async (e) => {
    e.preventDefault && e.preventDefault();
    setMessage(null);

    // basic validation per method
    if (method === "card") {
      if (!cardName || !cardNumber || !cardExpiry || !cardCvv) {
        setMessage("Enter complete card details.");
        return;
      }
    }
    if (method === "upi") {
      if (!upiId) {
        setMessage("Enter UPI ID.");
        return;
      }
    }
    if (method === "netbank") {
      if (!txnId) {
        setMessage("Enter transaction/reference id.");
        return;
      }
    }

    setIsProcessing(true);
    try {
      // This is a mock flow: we simply record payment by calling the existing endpoint
      await portalApi.payFee(feeId);
      await refreshPortal();
      setMessage('Payment successful.');
      setTimeout(() => navigate('/student/dashboard'), 800);
    } catch (err) {
      setMessage(err.response?.data?.message || 'Payment failed.');
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <StudentLayout>
      <div className="dashboard-panel">
        <div className="dashboard-panel-heading">
          <div>
            <p className="eyebrow">Payment</p>
            <h2>Pay invoice</h2>
            <p className="muted">Confirm payment for the selected invoice.</p>
          </div>
        </div>

        <div style={{ padding: 16 }}>
          <div style={{ marginBottom: 12 }}>
            <strong>{fee.description || `Invoice #${fee.id}`}</strong>
          </div>
          <div style={{ marginBottom: 12 }}>
            Amount: <strong>₹{Number(fee.amount || 0).toFixed(2)}</strong>
          </div>
          <div style={{ marginBottom: 12 }}>
            Due: {fee.due_date ? new Date(fee.due_date).toLocaleDateString() : 'No due date'}
          </div>

          <form onSubmit={handlePaymentSubmit}>
            <div style={{ display: 'flex', gap: 12, marginBottom: 12 }}>
              <label style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                <input type="radio" name="method" value="card" checked={method === 'card'} onChange={() => setMethod('card')} /> Card
              </label>
              <label style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                <input type="radio" name="method" value="upi" checked={method === 'upi'} onChange={() => setMethod('upi')} /> UPI
              </label>
              <label style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                <input type="radio" name="method" value="netbank" checked={method === 'netbank'} onChange={() => setMethod('netbank')} /> Netbanking
              </label>
            </div>

            {method === 'card' && (
              <div style={{ display: 'grid', gap: 8 }}>
                <input placeholder="Name on card" value={cardName} onChange={(e) => setCardName(e.target.value)} />
                <input placeholder="Card number" value={cardNumber} onChange={(e) => setCardNumber(e.target.value)} />
                <div style={{ display: 'flex', gap: 8 }}>
                  <input placeholder="MM/YY" value={cardExpiry} onChange={(e) => setCardExpiry(e.target.value)} />
                  <input placeholder="CVV" value={cardCvv} onChange={(e) => setCardCvv(e.target.value)} />
                </div>
              </div>
            )}

            {method === 'upi' && (
              <div style={{ display: 'grid', gap: 8 }}>
                <input placeholder="example@bank" value={upiId} onChange={(e) => setUpiId(e.target.value)} />
                <div className="muted">You will be redirected to your UPI app — this is a mock flow.</div>
              </div>
            )}

            {method === 'netbank' && (
              <div style={{ display: 'grid', gap: 8 }}>
                <select value={bank} onChange={(e) => setBank(e.target.value)}>
                  <option>HDFC</option>
                  <option>ICICI</option>
                  <option>State Bank</option>
                  <option>Axis</option>
                </select>
                <input placeholder="Transaction / reference id" value={txnId} onChange={(e) => setTxnId(e.target.value)} />
              </div>
            )}

            <div style={{ display: 'flex', gap: 12, marginTop: 18 }}>
              <button className="primary-button" type="submit" disabled={isProcessing}>
                {isProcessing ? `Processing ${method}…` : `Pay with ${method === 'card' ? 'Card' : method === 'upi' ? 'UPI' : 'Netbanking'}`}
              </button>
              <button type="button" className="quiet-button" onClick={() => navigate('/student/dashboard')}>Cancel</button>
            </div>

            {message && <div className="form-feedback" style={{ marginTop: 12 }}>{message}</div>}
          </form>
        </div>
      </div>
    </StudentLayout>
  );
}
