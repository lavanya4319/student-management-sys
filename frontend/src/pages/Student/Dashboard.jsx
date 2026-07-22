import React, { useEffect, useState } from "react";
import StudentLayout from "../../layouts/StudentLayout";
import NotificationPanel from "../../components/NotificationPanel";
import portalApi from "../../services/portalApi";

function StudentDashboard() {
  const [student, setStudent] = useState(null);
  const [marks, setMarks] = useState([]);
  const [attendance, setAttendance] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [progress, setProgress] = useState(0);
  const [searchRoll, setSearchRoll] = useState("");
  const [searchResult, setSearchResult] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const res = await portalApi.getStudentPortal();
        const data = res.data;
        setStudent(data.student);
        setMarks(data.marks);
        setAttendance(data.attendance);
        setNotifications(data.notifications);
        setProgress(data.progress);
      } catch (err) {
        console.error(err);
        alert(err.response?.data?.message || "Unable to load student portal");
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const handleSearch = async (e) => {
    e.preventDefault();
    if (!searchRoll.trim()) return;
    try {
      const res = await portalApi.searchStudent(searchRoll.trim());
      setSearchResult(res.data.student);
    } catch (err) {
      console.error(err);
      setSearchResult(null);
      alert(err.response?.data?.message || "Search failed");
    }
  };

  if (loading) {
    return (
      <StudentLayout>
        <div>Loading student portal...</div>
      </StudentLayout>
    );
  }

  return (
    <StudentLayout>
      <div className="student-dashboard-grid">
        <div className="student-metrics-row">
          <div className="student-card student-card-blue">
            <div className="student-card-icon">📅</div>
            <strong>{attendance.length ? `${attendance.filter(a => a.status === 'present').length}` : '0'}</strong>
            <p>Total Attendance</p>
          </div>
          <div className="student-card student-card-green">
            <div className="student-card-icon">✅</div>
            <strong>{attendance.length ? `${Math.round((attendance.filter(a => a.status === 'present').length / attendance.length) * 100)}` : '0'}%</strong>
            <p>Percentage Present</p>
          </div>
          <div className="student-card student-card-yellow">
            <div className="student-card-icon">❌</div>
            <strong>{attendance.length ? `${Math.round((attendance.filter(a => a.status === 'absent').length / attendance.length) * 100)}` : '0'}%</strong>
            <p>Percentage Absent</p>
          </div>
          <div className="student-card student-card-red">
            <div className="student-card-icon">📚</div>
            <strong>{marks.length}</strong>
            <p>Total Subjects</p>
          </div>
        </div>

        <div className="student-data-grid">
          <div className="panel student-panel">
            <div className="panel-heading">
              <h2>Attendance Overview</h2>
            </div>
            <div className="chart-card">
              <p>Present vs Absent</p>
            </div>
          </div>

          <div className="panel student-panel">
            <div className="panel-heading">
              <h2>Subject-wise Attendance</h2>
            </div>
            <div className="chart-card">
              <p>Attendance by subject</p>
            </div>
          </div>
        </div>

        <div className="student-dashboard-grid" style={{ marginTop: 24 }}>
          <div className="panel student-panel">
            <div className="panel-heading">
              <h2>My Performance</h2>
            </div>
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
                      <td>{mark.subject_name || 'Unknown'}</td>
                      <td>{mark.score}</td>
                      <td>{mark.max_score}</td>
                      <td>{mark.term}</td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={4}>No marks are available yet.</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          <div className="panel student-panel" style={{ marginTop: 24 }}>
            <div className="panel-heading">
              <h2>Teacher / Admin Messages</h2>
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
              <p>No messages yet.</p>
            )}
          </div>

          <NotificationPanel
            title="Send Notification to Admin"
            description="Message admin directly from the student dashboard."
            showSend={true}
            sendOptions={[{ value: 'admin', label: 'Admin' }]}
            defaultTarget="admin"
          />
        </div>

        <div className="student-dashboard-grid" style={{ marginTop: 24 }}>
          <div className="panel student-panel">
            <div className="panel-heading">
              <h2>My Profile</h2>
            </div>
            <div style={{ padding: 14 }}>
              <p><strong>Name:</strong> {student?.name || 'N/A'}</p>
              <p><strong>Roll No:</strong> {student?.roll_number || 'N/A'}</p>
              <p><strong>Class:</strong> {student?.department || 'N/A'}</p>
              <p><strong>Year:</strong> {student?.year || 'N/A'}</p>
              <p><strong>Section:</strong> {student?.section || 'N/A'}</p>
              <p><strong>Email:</strong> {student?.email || 'N/A'}</p>
              <p><strong>Phone:</strong> {student?.phone || 'N/A'}</p>
            </div>
          </div>

          <div className="panel student-panel" style={{ marginTop: 20 }}>
            <div className="panel-heading">
              <h2>Attendance Lookup</h2>
            </div>
            <form onSubmit={handleSearch} style={{ display: 'grid', gap: 12, padding: 14 }}>
              <input
                placeholder="Search roll number"
                value={searchRoll}
                onChange={(e) => setSearchRoll(e.target.value)}
                style={{ padding: 10, borderRadius: 6, border: '1px solid #dfe8e3' }}
              />
              <button type="submit" className="primary-button">Search</button>
            </form>
            {searchResult && (
              <div style={{ marginTop: 16, background: '#f9fcff', padding: 14, borderRadius: 8 }}>
                <h3>Search Result</h3>
                <p><strong>Name:</strong> {searchResult.name}</p>
                <p><strong>Roll:</strong> {searchResult.roll_number}</p>
                <p><strong>Class:</strong> {searchResult.department}</p>
                <p><strong>Year:</strong> {searchResult.year}</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </StudentLayout>
  );
}

export default StudentDashboard;
