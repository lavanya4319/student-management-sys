import React, { useEffect, useState } from "react";
import StudentLayout from "../../layouts/StudentLayout";
import portalApi from "../../services/portalApi";

function StudentDashboard() {
  const [student, setStudent] = useState(null);
  const [marks, setMarks] = useState([]);
  const [attendance, setAttendance] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [progress, setProgress] = useState(0);
  const [loading, setLoading] = useState(true);
  const [lastUpdated, setLastUpdated] = useState(null);

  const loadPortal = async () => {
    try {
      setLoading(true);
      const res = await portalApi.getStudentPortal();
      const data = res.data;
      setStudent(data.student);
      setMarks(data.marks || []);
      setAttendance(data.attendance || []);
      setNotifications(data.notifications || []);
      setProgress(data.progress || 0);
      setLastUpdated(new Date());
    } catch (err) {
      console.error(err);
      alert(err.response?.data?.message || "Unable to load student portal");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadPortal();
    const interval = setInterval(loadPortal, 30000);
    return () => clearInterval(interval);
  }, []);

  const presentCount = attendance.filter((item) => item.status === "present").length;
  const absentCount = attendance.filter((item) => item.status === "absent").length;
  const attendanceRate = attendance.length
    ? Math.round((presentCount / attendance.length) * 100)
    : 0;
  const absentRate = attendance.length ? Math.round((absentCount / attendance.length) * 100) : 0;
  const subjectCount = new Set(marks.map((mark) => mark.subject_name)).size;
  const averageScore = marks.length
    ? Math.round(
        marks.reduce((sum, mark) => sum + (Number(mark.score) || 0), 0) / marks.length
      )
    : 0;

  if (loading) {
    return (
      <StudentLayout>
        <div style={{ padding: 24, color: "#4f6258" }}>Loading student dashboard...</div>
      </StudentLayout>
    );
  }

  return (
    <StudentLayout>
      <div className="student-dashboard-grid">
        <div className="student-metrics-row">
          <div className="student-card student-card-blue">
            <div className="student-card-icon">📅</div>
            <strong>{attendance.length ? presentCount : "0"}</strong>
            <p>Present sessions</p>
          </div>
          <div className="student-card student-card-green">
            <div className="student-card-icon">📈</div>
            <strong>{attendance.length ? `${attendanceRate}%` : "0%"}</strong>
            <p>Attendance rate</p>
          </div>
          <div className="student-card student-card-yellow">
            <div className="student-card-icon">📊</div>
            <strong>{marks.length ? `${averageScore}%` : "N/A"}</strong>
            <p>Average score</p>
          </div>
          <div className="student-card student-card-red">
            <div className="student-card-icon">📚</div>
            <strong>{subjectCount || "0"}</strong>
            <p>Subjects tracked</p>
          </div>
        </div>

        <div className="student-data-grid" style={{ marginTop: 18 }}>
          <section className="panel student-panel">
            <div className="panel-heading">
              <div>
                <h2>Recent attendance</h2>
                <p>Last 10 attendance records from your profile.</p>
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

          <section className="panel student-panel">
            <div className="panel-heading">
              <div>
                <h2>Latest performance</h2>
                <p>Recent subject scores from your academic records.</p>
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
        </div>

        <div className="student-data-grid" style={{ marginTop: 24 }}>
          <section className="panel student-panel">
            <div className="panel-heading">
              <div>
                <h2>Recent notices</h2>
                <p>Important updates from school and your teachers.</p>
              </div>
            </div>
            {notifications.length ? (
              notifications.map((note) => (
                <div className="announcement" key={note.id}>
                  <div className="announcement-dot dot-teal" />
                  <div>
                    <strong>{note.title}</strong>
                    <p>{note.message}</p>
                  </div>
                </div>
              ))
            ) : (
              <p style={{ padding: 16 }}>No notifications have arrived yet.</p>
            )}
          </section>

          <section className="panel student-panel">
            <div className="panel-heading">
              <div>
                <h2>Student profile</h2>
                <p>Information from your current account.</p>
              </div>
            </div>
            <div style={{ padding: 16, display: "grid", gap: 12 }}>
              <p><strong>Name:</strong> {student?.name || "N/A"}</p>
              <p><strong>Roll no:</strong> {student?.roll_number || "N/A"}</p>
              <p><strong>Class:</strong> {student?.department || "N/A"}</p>
              <p><strong>Year:</strong> {student?.year || "N/A"}</p>
              <p><strong>Section:</strong> {student?.section || "N/A"}</p>
              <p><strong>Email:</strong> {student?.email || "N/A"}</p>
              <p><strong>Phone:</strong> {student?.phone || "N/A"}</p>
              <p style={{ marginTop: 10, color: "#5f7b79", fontSize: 13 }}>
                Last refreshed: {lastUpdated ? lastUpdated.toLocaleTimeString() : "—"}
              </p>
            </div>
          </section>
        </div>
      </div>
    </StudentLayout>
  );
}

export default StudentDashboard;
