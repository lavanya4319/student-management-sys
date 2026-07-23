import { useState } from "react";
import StudentLayout from "../../layouts/StudentLayout";

export default function StudentFeedback() {
  const [feedback, setFeedback] = useState("");
  const [sent, setSent] = useState(false);

  const submitFeedback = (e) => {
    e.preventDefault();
    if (!feedback.trim()) return;
    setSent(true);
    setFeedback("");
  };

  return (
    <StudentLayout>
      <div className="student-data-grid">
        <section className="panel student-panel">
          <div className="panel-heading"><h2>Feedback</h2></div>
          <form onSubmit={submitFeedback} style={{ padding: 16, display: 'grid', gap: 14 }}>
            <label>
              Your feedback
              <textarea value={feedback} onChange={(e) => setFeedback(e.target.value)} rows={5} style={{ width: '100%', borderRadius: 10, border: '1px solid #dfe8e3', padding: 12 }} />
            </label>
            <button type="submit" className="primary-button">Send feedback</button>
            {sent && <div className="form-feedback">Thanks — your feedback has been sent.</div>}
          </form>
        </section>
      </div>
    </StudentLayout>
  );
}
