import { useState } from "react";
import { useNavigate } from "react-router-dom";
import TeacherLayout from "../../layouts/TeacherLayout";
import NotificationPanel from "../../components/NotificationPanel";
import portalApi from "../../services/portalApi";

function TeacherDashboard() {
  const [activeSection, setActiveSection] = useState("Overview");
  const [rollNumber, setRollNumber] = useState("");
  const [attendanceDate, setAttendanceDate] = useState(new Date().toISOString().slice(0, 10));
  const [attendanceStatus, setAttendanceStatus] = useState("present");
  const [attendanceNote, setAttendanceNote] = useState("");
  const [attendanceLoading, setAttendanceLoading] = useState(false);
  const [attendanceMessage, setAttendanceMessage] = useState("");
  const [postedRecords, setPostedRecords] = useState([]);
  const navigate = useNavigate();

  const handleSubmitAttendance = async (e) => {
    e.preventDefault();
    setAttendanceMessage("");
    if (!rollNumber.trim() || !attendanceDate || !attendanceStatus) {
      setAttendanceMessage("Please complete roll number, date, and status.");
      return;
    }

    setAttendanceLoading(true);
    try {
      const payload = {
        roll_number: rollNumber.trim(),
        date: attendanceDate,
        status: attendanceStatus,
      };
      const res = await portalApi.postAttendance(payload);
      const posted = res.data?.attendance || null;
      const student = res.data?.student || null;
      setPostedRecords((prev) => [
        {
          id: posted?.id || Date.now(),
          rollNumber: student?.roll_number || student?.roll_no || rollNumber.trim(),
          date: posted?.date || attendanceDate,
          status: posted?.status || attendanceStatus,
          note: attendanceNote,
        },
        ...prev,
      ]);
      setAttendanceMessage("Attendance posted successfully.");
      setRollNumber("");
      setAttendanceNote("");
    } catch (err) {
      setAttendanceMessage(err.response?.data?.message || "Unable to post attendance.");
    } finally {
      setAttendanceLoading(false);
    }
  };

  const menu = [
    { label: "Overview", icon: "🏠" },
    { label: "Attendance", icon: "🗓️" },
    { label: "Assignments", icon: "📝" },
    { label: "Students", icon: "🎓" },
    { label: "Notifications", icon: "🔔" },
    { label: "Profile", icon: "👤" },
  ];

  const metrics = [
    { title: "Classes", value: 4, mark: "C", cls: "mark-teal" },
    { title: "Assignments", value: 12, mark: "A", cls: "mark-blue" },
    { title: "Attendance", value: "98%", mark: "%", cls: "mark-plum" },
    { title: "Students", value: 120, mark: "S", cls: "mark-orange" },
  ];

  const classes = [
    { subject: "Algebra II", students: 28, status: "In progress" },
    { subject: "Physics", students: 24, status: "Next lesson" },
    { subject: "History", students: 32, status: "Review" },
  ];

  const assignments = [
    { id: 1, title: "Math quiz grading", due: "Today", status: "Pending" },
    { id: 2, title: "Lecture notes review", due: "Tomorrow", status: "Ready" },
    { id: 3, title: "Homework follow-up", due: "Fri", status: "Scheduled" },
  ];

  const students = [
    { id: "S001", name: "Ayesha Khan", attendance: 96, status: "On track" },
    { id: "S002", name: "Rohan Mehta", attendance: 92, status: "Improving" },
    { id: "S003", name: "Nina Patel", attendance: 99, status: "Excellent" },
  ];

  const teacherProfile = {
    name: "Ms. Ayesha Ahmed",
    role: "Mathematics Teacher",
    email: "teacher@gmail.com",
    classes: 4,
    experience: "6 years",
    campus: "Block B, Room 12",
  };

  const renderSection = () => {
    switch (activeSection) {
      case "Attendance":
        return (
          <div className="panel attendance-form-panel">
            <div className="panel-heading">
              <div>
                <p className="eyebrow">Teacher attendance</p>
                <h2>Post attendance</h2>
              </div>
              <button className="primary-button" type="button">View history</button>
            </div>
            <div className="attendance-form-grid">
              <div className="attendance-form-card">
                <h3>Mark student attendance</h3>
                <form onSubmit={handleSubmitAttendance} className="attendance-form">
                  <label>
                    Student roll
                    <input
                      type="text"
                      value={rollNumber}
                      onChange={(e) => setRollNumber(e.target.value)}
                      placeholder="Enter student roll"
                    />
                  </label>
                  <label>
                    Date
                    <input
                      type="date"
                      value={attendanceDate}
                      onChange={(e) => setAttendanceDate(e.target.value)}
                    />
                  </label>
                  <label>
                    Status
                    <select value={attendanceStatus} onChange={(e) => setAttendanceStatus(e.target.value)}>
                      <option value="present">Present</option>
                      <option value="absent">Absent</option>
                      <option value="late">Late</option>
                    </select>
                  </label>
                  <label>
                    Notes
                    <textarea
                      value={attendanceNote}
                      onChange={(e) => setAttendanceNote(e.target.value)}
                      placeholder="Optional note"
                    />
                  </label>
                  {attendanceMessage && <div className="form-feedback">{attendanceMessage}</div>}
                  <button className="primary-button" type="submit" disabled={attendanceLoading}>
                    {attendanceLoading ? "Saving..." : "Submit attendance"}
                  </button>
                </form>
              </div>
              <div className="attendance-insights-card">
                <div className="insight-block">
                  <p className="eyebrow">Today’s summary</p>
                  <h3>Attendance capture</h3>
                  <p className="muted">Use this portal to register attendance quickly and keep records for your classes.</p>
                </div>
                <div className="insight-grid">
                  <div>
                    <strong>94%</strong>
                    <p>Average presence</p>
                  </div>
                  <div>
                    <strong>4</strong>
                    <p>Pending entries</p>
                  </div>
                  <div>
                    <strong>6</strong>
                    <p>Late arrivals</p>
                  </div>
                </div>
                <div className="attendance-history-card">
                  <h3>Recent posted records</h3>
                  <div className="attendance-history-list">
                    {postedRecords.length > 0 ? (
                      postedRecords.slice(0, 4).map((record) => (
                        <div className="attendance-record" key={record.id}>
                          <span>{record.rollNumber}</span>
                          <small>{record.date} · {record.status}</small>
                        </div>
                      ))
                    ) : (
                      <p className="muted">No attendance records posted yet.</p>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>
        );
      case "Assignments":
        return (
          <div className="panel">
            <div className="panel-heading">
              <div>
                <p className="eyebrow">Task board</p>
                <h2>Pending assignments</h2>
              </div>
              <button className="primary-button" onClick={() => navigate('/teacher/assignments')}>Manage</button>
            </div>
            {assignments.map((item) => (
              <div className="announcement" key={item.id}>
                <div className={`announcement-dot ${item.status === "Pending" ? "dot-blue" : "dot-teal"}`} />
                <div>
                  <strong>{item.title}</strong>
                  <p>Due {item.due} • {item.status}</p>
                </div>
              </div>
            ))}
          </div>
        );
      case "Students":
        return (
          <div className="panel full-panel">
            <div className="panel-heading">
              <div>
                <p className="eyebrow">Class roster</p>
                <h2>Student performance</h2>
              </div>
              <button className="primary-button" onClick={() => navigate('/teacher/add-student')}>Add Student</button>
            </div>
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Student</th>
                    <th>Attendance</th>
                    <th>Status</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {students.map((student) => (
                    <tr key={student.id}>
                      <td><strong>{student.name}</strong><br /><small>{student.id}</small></td>
                      <td>{student.attendance}%</td>
                      <td>{student.status}</td>
                      <td><button className="row-action">View</button></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        );
      case "Notifications":
        return (
          <div>
            <NotificationPanel
              title="Send updates to students"
              description="Notify your class or entire group with a single message."
              showSend={true}
              sendOptions={[
                { value: 'students', label: 'Students' },
                { value: 'parents', label: 'Parents' },
              ]}
              defaultTarget="students"
            />
            <div className="panel" style={{ marginTop: 20 }}>
              <div className="panel-heading">
                <div>
                  <p className="eyebrow">Schedule Meetings</p>
                  <h2>Send meeting requests</h2>
                </div>
              </div>
              <p style={{ marginBottom: 16 }}>Send meeting requests to parents to discuss student progress.</p>
              <button 
                className="primary-button"
                onClick={() => navigate('/teacher/send-meeting-request')}
              >
                Send Meeting Request
              </button>
            </div>
          </div>
        );
      case "Profile":
        return (
          <div className="panel">
            <div className="panel-heading">
              <div>
                <p className="eyebrow">Teacher profile</p>
                <h2>{teacherProfile.name}</h2>
              </div>
              <button className="primary-button">Edit profile</button>
            </div>
            <div className="teacher-profile-card">
              <div>
                <p><strong>Role</strong> {teacherProfile.role}</p>
                <p><strong>Email</strong> {teacherProfile.email}</p>
                <p><strong>Classes</strong> {teacherProfile.classes}</p>
                <p><strong>Experience</strong> {teacherProfile.experience}</p>
                <p><strong>Campus</strong> {teacherProfile.campus}</p>
              </div>
            </div>
          </div>
        );
      default:
        return (
          <>
            <div className="metric-grid">
              {metrics.map((m) => (
                <div className="metric-card" key={m.title}>
                  <div className="metric-top">
                    <div className={`metric-mark ${m.cls}`}>{m.mark}</div>
                    <div style={{ fontSize: 12, color: "#9aa7a2" }}>{m.title}</div>
                  </div>
                  <strong>{m.value}</strong>
                  <small className="muted">Current summary</small>
                </div>
              ))}
            </div>

            <div className="content-grid" style={{ marginTop: 20 }}>
              <section className="panel">
                <div className="panel-heading">
                  <div>
                    <p className="eyebrow">Course status</p>
                    <h2>Upcoming lessons</h2>
                  </div>
                  <button className="quiet-button">View schedule</button>
                </div>
                {classes.map((course) => (
                  <div className="announcement" key={course.subject}>
                    <div className="announcement-dot dot-teal" />
                    <div>
                      <strong>{course.subject}</strong>
                      <p>{course.students} students • {course.status}</p>
                    </div>
                  </div>
                ))}
              </section>

              <section className="panel">
                <div className="panel-heading">
                  <div>
                    <p className="eyebrow">Quick actions</p>
                    <h2>Today’s work</h2>
                  </div>
                </div>
                <div className="notification-buttons">
                  <button className="notification-button">Create assignment</button>
                  <button className="notification-button">Record attendance</button>
                  <button className="notification-button">Share note</button>
                </div>
              </section>
            </div>
          </>
        );
    }
  };

  return (
    <TeacherLayout>
      <div className="teacher-shell-main">
        <aside className="teacher-sidebar">
          <div className="sidebar-brand">
            <div className="brand-symbol">T</div>
            <div>
              <strong>Teacher Hub</strong>
              <small>Easy classroom control</small>
            </div>
          </div>

          <nav className="teacher-nav">
            {menu.map((item) => (
              <button
                key={item.label}
                className={activeSection === item.label ? "teacher-nav-item active" : "teacher-nav-item"}
                onClick={() => setActiveSection(item.label)}
              >
                <span className="nav-icon">{item.icon}</span>
                {item.label}
              </button>
            ))}
          </nav>
        </aside>

        <div className="teacher-content">
          <div className="teacher-welcome-banner">
            <div>
              <div className="eyebrow">Teacher Dashboard</div>
              <h1>{activeSection}</h1>
              <p>Manage your classes, assessments and student progress from one place.</p>
            </div>
            <div className="banner-summary">
              <div>
                <strong>{teacherProfile.classes}</strong>
                <p>Active classes</p>
              </div>
              <div>
                <strong>{assignments.length}</strong>
                <p>Tasks due</p>
              </div>
              <div>
                <strong>{metrics[2].value}</strong>
                <p>Avg attendance</p>
              </div>
            </div>
          </div>

          <div className="page-section">{renderSection()}</div>
        </div>
      </div>
    </TeacherLayout>
  );
}

export default TeacherDashboard;
