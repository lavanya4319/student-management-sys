import React, { useState } from "react";
import StudentLayout from "../../layouts/StudentLayout";
import { useStudentPortal } from "../../context/StudentPortalContext";
import portalApi from "../../services/portalApi";
import { useNavigate } from "react-router-dom";

function StudentDashboard() {
  const {
    student,
    marks,
    attendance,
    notifications,
    rewards,
    fees,
    results,
    progress,
    loading,
    error,
    lastUpdated,
    refreshPortal,
  } = useStudentPortal();

  const presentCount = attendance.filter((item) => item.status === "present").length;
  const attendanceRate = attendance.length
    ? Math.round((presentCount / attendance.length) * 100)
    : 0;
  const subjectCount = new Set(marks.map((mark) => mark.subject_name)).size;
  const averageScore = marks.length
    ? Math.round(marks.reduce((sum, mark) => sum + (Number(mark.score) || 0), 0) / marks.length)
    : 0;
  const pendingFees = fees.filter((fee) => fee.status !== "paid").length;
  const outstandingAmount = fees
    .filter((fee) => fee.status !== "paid")
    .reduce((sum, fee) => sum + Number(fee.amount || 0), 0);
  const [paymentStatus, setPaymentStatus] = useState(null);
  const [payingFeeId, setPayingFeeId] = useState(null);
  const [isPaying, setIsPaying] = useState(false);

  const latestResult = results[0];
  const latestNotification = notifications[0];
  const unpaidFees = fees.filter((fee) => fee.status !== "paid");

  const navigate = useNavigate();

  const handlePayFee = (feeId, fee) => {
    // Navigate to the payment page and pass fee details in location state
    navigate(`/student/pay/${feeId}`, { state: { fee } });
  };

  if (loading) {
    return (
      <StudentLayout>
        <div className="dashboard-loading">Loading your live dashboard…</div>
      </StudentLayout>
    );
  }

  if (error) {
    return (
      <StudentLayout>
        <div className="dashboard-loading dashboard-error">
          <p>{error}</p>
          <button onClick={refreshPortal} className="primary-button">
            Retry
          </button>
        </div>
      </StudentLayout>
    );
  }

  const studentName = student?.name?.split(" ")[0] || "Student";

  return (
    <StudentLayout>
      <div className="dashboard-panel">
        <div className="dashboard-panel-heading">
          <div>
            <p className="eyebrow">Student summary</p>
            <h2>Welcome back, {studentName}</h2>
            <p className="muted">
              This dashboard gives you a clear view of attendance, scores, fees, and recent updates.
            </p>
          </div>
          <div>
            <small className="muted">Updated {lastUpdated ? lastUpdated.toLocaleTimeString() : "just now"}</small>
          </div>
        </div>

        <div className="metric-grid">
          <div className="metric-card">
            <div className="metric-top">
              <div className="metric-mark mark-teal">A</div>
              <div className="metric-title">Attendance rate</div>
            </div>
            <strong>{attendanceRate}%</strong>
            <small className="muted">Based on recent attendance</small>
          </div>
          <div className="metric-card">
            <div className="metric-top">
              <div className="metric-mark mark-blue">S</div>
              <div className="metric-title">Average score</div>
            </div>
            <strong>{marks.length ? `${averageScore}%` : "N/A"}</strong>
            <small className="muted">Across tracked subjects</small>
          </div>
          <div className="metric-card">
            <div className="metric-top">
              <div className="metric-mark mark-plum">#</div>
              <div className="metric-title">Subjects tracked</div>
            </div>
            <strong>{subjectCount || 0}</strong>
            <small className="muted">Active class subjects</small>
          </div>
          <div className="metric-card">
            <div className="metric-top">
              <div className="metric-mark mark-orange">₹</div>
              <div className="metric-title">Pending fees</div>
            </div>
            <strong>{pendingFees}</strong>
            <small className="muted">Unpaid invoices</small>
          </div>
        </div>
      </div>

      <div className="dashboard-grid-2">
        <section className="dashboard-panel">
          <div className="dashboard-panel-heading">
            <div>
              <p className="eyebrow">Attendance</p>
              <h2>Recent records</h2>
            </div>
          </div>
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Status</th>
                  <th>Teacher</th>
                </tr>
              </thead>
              <tbody>
                {attendance.length ? (
                  attendance.map((item) => (
                    <tr key={item.id}>
                      <td>{new Date(item.date).toLocaleDateString()}</td>
                      <td className={item.status === "present" ? "status status-done" : "status status-open"}>
                        {item.status}
                      </td>
                      <td>{item.teacher_name || "Unknown"}</td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={3}>No attendance records available.</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </section>

        <section className="dashboard-panel">
          <div className="dashboard-panel-heading">
            <div>
              <p className="eyebrow">Status summary</p>
              <h2>Finance & updates</h2>
            </div>
          </div>
          <div className="dashboard-summary-list">
            <div className="dashboard-summary-item">
              <div>
                <strong>Pending fees</strong>
                <span>{pendingFees} invoices due</span>
              </div>
              <strong>₹{outstandingAmount.toFixed(2)}</strong>
            </div>
            <div className="dashboard-summary-item">
              <div>
                <strong>Latest result</strong>
                <span>{latestResult?.exam_name || "No result yet"}</span>
              </div>
              <strong>{latestResult ? `${latestResult.marks}/${latestResult.max_marks}` : "—"}</strong>
            </div>
            <div className="dashboard-summary-item">
              <div>
                <strong>Latest notification</strong>
                <span>{latestNotification?.title || "No updates yet"}</span>
              </div>
              <strong>{latestNotification ? "New" : "—"}</strong>
            </div>
          </div>
          {unpaidFees.length > 0 && (
            <div className="dashboard-summary-list" style={{ marginTop: 18 }}>
              <div className="dashboard-summary-item">
                <div>
                  <strong>Unpaid invoices</strong>
                  <span>Pay one invoice now or settle the next due amount.</span>
                </div>
              </div>
              {unpaidFees.slice(0, 3).map((fee) => (
                <div key={fee.id} className="dashboard-summary-item">
                  <div>
                    <strong>{fee.description || `Invoice #${fee.id}`}</strong>
                    <span>
                      Due {fee.due_date ? new Date(fee.due_date).toLocaleDateString() : "No due date"}
                    </span>
                  </div>
                  <button
                    className="primary-button"
                    onClick={() => handlePayFee(fee.id, fee)}
                    disabled={isPaying && payingFeeId !== fee.id}
                  >
                    {isPaying && payingFeeId === fee.id ? "Processing…" : "Pay now"}
                  </button>
                </div>
              ))}
              {paymentStatus && (
                <div className="form-feedback" style={{ marginTop: 12 }}>
                  {paymentStatus}
                </div>
              )}
            </div>
          )}
        </section>
      </div>

      <div className="dashboard-grid-2">
        <section className="dashboard-panel">
          <div className="dashboard-panel-heading">
            <div>
              <p className="eyebrow">Fees</p>
              <h2>Outstanding invoices</h2>
            </div>
          </div>
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Description</th>
                  <th>Amount</th>
                  <th>Due date</th>
                  <th>Status</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {fees.length ? (
                  fees.map((fee) => (
                    <tr key={fee.id}>
                      <td>{fee.description || `Invoice #${fee.id}`}</td>
                      <td>₹{Number(fee.amount || 0).toFixed(2)}</td>
                      <td>{fee.due_date ? new Date(fee.due_date).toLocaleDateString() : "-"}</td>
                      <td className={fee.status === "paid" ? "status status-done" : "status status-open"}>
                        {fee.status}
                      </td>
                      <td>
                        {fee.status !== "paid" ? (
                          <button
                            className="primary-button"
                            onClick={() => handlePayFee(fee.id, fee)}
                            disabled={isPaying && payingFeeId !== fee.id}
                          >
                            {isPaying && payingFeeId === fee.id ? "Processing…" : "Pay now"}
                          </button>
                        ) : (
                          <span>Paid</span>
                        )}
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={5}>No fee records available.</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
          {paymentStatus && (
            <div className="form-feedback" style={{ marginTop: 12 }}>
              {paymentStatus}
            </div>
          )}
        </section>

        <section className="dashboard-panel">
          <div className="dashboard-panel-heading">
            <div>
              <p className="eyebrow">Performance</p>
              <h2>Latest grades</h2>
            </div>
          </div>
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Subject</th>
                  <th>Score</th>
                  <th>Max</th>
                  <th>Term</th>
                </tr>
              </thead>
              <tbody>
                {marks.length ? (
                  marks.map((mark) => (
                    <tr key={mark.id}>
                      <td>{mark.subject_name || "Unknown"}</td>
                      <td>{mark.score}</td>
                      <td>{mark.max_score}</td>
                      <td>{mark.term || "—"}</td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={4}>No result records available.</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </section>

        <section className="dashboard-panel">
          <div className="dashboard-panel-heading">
            <div>
              <p className="eyebrow">Profile</p>
              <h2>Student overview</h2>
            </div>
          </div>
          <div className="dashboard-summary-list">
            <div className="dashboard-summary-item">
              <div>
                <strong>Name</strong>
                <span>{student?.name || "N/A"}</span>
              </div>
            </div>
            <div className="dashboard-summary-item">
              <div>
                <strong>Roll no</strong>
                <span>{student?.roll_number || "N/A"}</span>
              </div>
            </div>
            <div className="dashboard-summary-item">
              <div>
                <strong>Class</strong>
                <span>{student?.department || "N/A"}</span>
              </div>
            </div>
            <div className="dashboard-summary-item">
              <div>
                <strong>Section</strong>
                <span>{student?.section || "N/A"}</span>
              </div>
            </div>
            <div className="dashboard-summary-item">
              <div>
                <strong>Last refreshed</strong>
                <span>{lastUpdated ? lastUpdated.toLocaleTimeString() : "—"}</span>
              </div>
            </div>
          </div>
          <div className="dashboard-panel-heading" style={{ marginTop: 24 }}>
            <div>
              <h3>Rewards</h3>
              <p className="muted">Recent achievements and motivation updates.</p>
            </div>
          </div>
          <div className="dashboard-summary-list">
            {rewards.length ? (
              rewards.map((reward, index) => (
                <div key={index} className="dashboard-summary-item">
                  <div>
                    <strong>{reward.title}</strong>
                    <span>{reward.description}</span>
                  </div>
                </div>
              ))
            ) : (
              <div className="dashboard-summary-item">
                <div>
                  <strong>No rewards yet</strong>
                  <span>Keep progressing to earn recognitions.</span>
                </div>
              </div>
            )}
          </div>
        </section>
      </div>
    </StudentLayout>
  );
}

export default StudentDashboard;
