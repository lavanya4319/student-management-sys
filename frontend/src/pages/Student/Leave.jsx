import { useState } from "react";
import StudentLayout from "../../layouts/StudentLayout";

export default function StudentLeave() {
  const [message, setMessage] = useState("");
  const [submitted, setSubmitted] = useState(false);

  const submitLeave = (e) => {
    e.preventDefault();
    if (!message.trim()) return;
    setSubmitted(true);
  };

  return (
    <StudentLayout>
      <div className="student-data-grid">
        <section className="panel student-panel">
          <div className="panel-heading"><h2>Apply for Leave</h2></div>
          <form onSubmit={submitLeave} style={{ padding: 16, display: 'grid', gap: 14 }}>
            <label>
              Leave reason
              <textarea value={message} onChange={(e) => setMessage(e.target.value)} rows={5} style={{ width: '100%', borderRadius: 10, border: '1px solid #dfe8e3', padding: 12 }} />
            </label>
            <button type="submit" className="primary-button">Submit request</button>
            {submitted && <div className="form-feedback">Leave request submitted successfully.</div>}
          </form>
        </section>
      </div>
    </StudentLayout>
  );
}
