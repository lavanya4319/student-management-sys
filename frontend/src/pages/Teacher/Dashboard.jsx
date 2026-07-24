import { useEffect, useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import TeacherLayout from "../../layouts/TeacherLayout";
import NotificationPanel from "../../components/NotificationPanel";
import portalApi from "../../services/portalApi";
import api from "../../services/api";

function TeacherDashboard() {
  const [activeSection, setActiveSection] = useState("Overview");
  const [dashboardData, setDashboardData] = useState(null);
  const [dashboardLoading, setDashboardLoading] = useState(true);
  const [dashboardError, setDashboardError] = useState(null);
  const [profileIncomplete, setProfileIncomplete] = useState(false);
  const [rollNumber, setRollNumber] = useState("");
  const [attendanceDate, setAttendanceDate] = useState(new Date().toISOString().slice(0, 10));
  const [attendanceStatus, setAttendanceStatus] = useState("present");
  const [attendanceNote, setAttendanceNote] = useState("");
  const [attendanceLoading, setAttendanceLoading] = useState(false);
  const [attendanceMessage, setAttendanceMessage] = useState("");
  const [postedRecords, setPostedRecords] = useState([]);
  const navigate = useNavigate();
  const location = useLocation();

  const loadDashboard = async () => {
    setDashboardError(null);
    setDashboardLoading(true);
    try {
      const res = await api.get("/teachers/dashboard");
      setDashboardData(res.data);
      setProfileIncomplete(res.data?.profileIncomplete === true);
    } catch (err) {
      console.error(err);
      setDashboardError(err.response?.data?.message || "Unable to load teacher dashboard.");
    } finally {
      setDashboardLoading(false);
    }
  };

  useEffect(() => {
    loadDashboard();
  }, []);

  useEffect(() => {
    const sectionMap = {
      '/teacher/dashboard': 'Overview',
      '/teacher/attendance': 'Attendance',
      '/teacher/students': 'Students',
      '/teacher/meetings': 'Meetings',
      '/teacher/notifications': 'Notifications',
      '/teacher/profile': 'Profile',
    };
    const params = new URLSearchParams(location.search);
    const tab = params.get('tab');

    if (tab && menu.some((item) => item.label === tab)) {
      setActiveSection(tab);
      return;
    }

    if (sectionMap[location.pathname]) {
      setActiveSection(sectionMap[location.pathname]);
    }
  }, [location.pathname, location.search]);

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
    { label: "Meetings", icon: "📅" },
    { label: "Notifications", icon: "🔔" },
    { label: "Profile", icon: "👤" },
  ];

  const metrics = [
    { title: "Classes", value: dashboardLoading ? "..." : dashboardData?.totalClasses ?? 0, mark: "C", cls: "mark-teal" },
    { title: "Assignments", value: dashboardLoading ? "..." : dashboardData?.totalAssignments ?? 0, mark: "A", cls: "mark-blue" },
    { title: "Due", value: dashboardLoading ? "..." : dashboardData?.dueAssignments ?? 0, mark: "D", cls: "mark-plum" },
    { title: "Attendance", value: dashboardLoading ? "..." : `${dashboardData?.attendanceRate ?? 0}%`, mark: "%", cls: "mark-orange" },
  ];

  const todayAssignments = dashboardData?.recentAssignments || [];
  const teacherProfile = {
    name: "Your Teacher",
    role: "Class Mentor",
    email: "teacher@example.com",
    classes: dashboardData?.totalClasses ?? 0,
    experience: "6 years",
    campus: "Main Campus",
  };

  const renderOverview = () => (
    <>
      <section className="dashboard-panel">
        <div className="dashboard-panel-heading">
          <div>
            <p className="eyebrow">Teacher summary</p>
            <h2>Overview</h2>
          </div>
        </div>

        <div className="metric-grid">
          {metrics.map((m) => (
            <div className="metric-card" key={m.title}>
              <div className="metric-top">
                <div className={`metric-mark ${m.cls}`}>{m.mark}</div>
                <div className="metric-title">{m.title}</div>
              </div>
              <strong>{m.value}</strong>
              <small className="muted">Live summary</small>
            </div>
          ))}
        </div>
      </section>

      <section className="dashboard-panel">
        <div className="dashboard-panel-heading">
          <div>
            <p className="eyebrow">Class details</p>
            <h2>Teaching snapshot</h2>
          </div>
        </div>
        <div className="dashboard-summary-list">
          <div className="dashboard-summary-item">
            <div>
              <strong>Students engaged</strong>
              <span>{dashboardLoading ? "..." : dashboardData?.totalStudents ?? 0}</span>
            </div>
            <strong>{dashboardLoading ? "..." : `${dashboardData?.attendanceRate ?? 0}%`}</strong>
          </div>
          <div className="dashboard-summary-item">
            <div>
              <strong>Recent assignments</strong>
              <span>{dashboardLoading ? "..." : todayAssignments.length} items</span>
            </div>
            <strong>{dashboardLoading ? "..." : dashboardData?.dueAssignments ?? 0}</strong>
          </div>
        </div>
      </section>

      <section className="dashboard-panel">
        <div className="dashboard-panel-heading">
          <div>
            <p className="eyebrow">Latest work</p>
            <h2>Recent assignments</h2>
          </div>
        </div>
        {dashboardLoading ? (
          <div className="dashboard-loading">Loading assignments...</div>
        ) : todayAssignments.length ? (
          todayAssignments.map((item) => (
            <div className="announcement" key={item.id}>
              <div className="announcement-dot dot-teal" />
              <div>
                <strong>{item.title}</strong>
                <p>{item.class_name} • due {new Date(item.due_date).toLocaleDateString()}</p>
              </div>
            </div>
          ))
        ) : (
          <div className="dashboard-error">No recent assignments available.</div>
        )}
      </section>
    </>
  );

  const renderSection = () => {
    switch (activeSection) {
      case "Attendance":
        return (
          <section className="dashboard-panel attendance-form-panel">
            <div className="dashboard-panel-heading">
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
                    <strong>{dashboardLoading ? "..." : `${dashboardData?.attendanceRate ?? 0}%`}</strong>
                    <p>Average presence</p>
                  </div>
                  <div>
                    <strong>{dashboardLoading ? "..." : dashboardData?.totalAssignments ?? 0}</strong>
                    <p>Assignments linked</p>
                  </div>
                  <div>
                    <strong>{dashboardLoading ? "..." : dashboardData?.totalStudents ?? 0}</strong>
                    <p>Students monitored</p>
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
          </section>
        );
      case "Assignments":
        return (
          <div className="dashboard-panel">
            <div className="dashboard-panel-heading">
              <div>
                <p className="eyebrow">Task board</p>
                <h2>Pending assignments</h2>
              </div>
              <button className="primary-button" onClick={() => navigate('/teacher/assignments')}>Manage</button>
            </div>
            {todayAssignments.length ? (
              todayAssignments.map((item) => (
                <div className="announcement" key={item.id}>
                  <div className="announcement-dot dot-teal" />
                  <div>
                    <strong>{item.title}</strong>
                    <p>{item.class_name} • due {new Date(item.due_date).toLocaleDateString()}</p>
                  </div>
                </div>
              ))
            ) : (
              <div className="dashboard-error">No recent assignments found.</div>
            )}
          </div>
        );
      case "Meetings":
        return (
          <div className="dashboard-panel">
            <div className="dashboard-panel-heading">
              <div>
                <p className="eyebrow">Meetings</p>
                <h2>Parent meetings</h2>
              </div>
              <button className="primary-button" onClick={() => navigate('/teacher/send-meeting-request')}>Send request</button>
            </div>
            <div className="dashboard-summary-list">
              <div className="dashboard-summary-item">
                <div>
                  <strong>Total requests</strong>
                  <span>{dashboardLoading ? '...' : dashboardData?.meetingRequests?.total ?? 0}</span>
                </div>
                <strong>{dashboardLoading ? '...' : dashboardData?.meetingRequests?.pending ?? 0}</strong>
              </div>
              <div className="dashboard-summary-item">
                <div>
                  <strong>Approved</strong>
                  <span>Confirmed meetings</span>
                </div>
                <strong>{dashboardLoading ? '...' : dashboardData?.meetingRequests?.approved ?? 0}</strong>
              </div>
            </div>
            <div className="dashboard-error" style={{ marginTop: 16 }}>
              {dashboardLoading ? 'Loading meeting status...' : 'Track requests and send a new meeting invitation to parents.'}
            </div>
          </div>
        );
      case "Students":
        return (
          <div className="dashboard-panel">
            <div className="dashboard-panel-heading">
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
                  {dashboardData?.totalStudents ? (
                    Array.from({ length: Math.min(dashboardData.totalStudents, 4) }, (_, index) => (
                      <tr key={index}>
                        <td><strong>Student {index + 1}</strong><br /><small>ID-{index + 101}</small></td>
                        <td>{dashboardData.attendanceRate ?? 0}%</td>
                        <td>Active</td>
                        <td><button className="row-action">View</button></td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan={4}>No student records available.</td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        );
      case "Notifications":
        return (
          <div className="dashboard-panel">
            <div className="dashboard-panel-heading">
              <div>
                <p className="eyebrow">Communication</p>
                <h2>Notifications and meetings</h2>
              </div>
            </div>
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
            <div className="dashboard-panel" style={{ marginTop: 20, padding: 22 }}>
              <div className="dashboard-panel-heading">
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
          <div className="dashboard-panel">
            <div className="dashboard-panel-heading">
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
        return renderOverview();
    }
  };

  return (
    <TeacherLayout>
      <div className="teacher-content">
        {dashboardError && <div className="dashboard-error-box">{dashboardError}</div>}
        {profileIncomplete && !dashboardError && (
          <div className="dashboard-error-box">Teacher profile is not fully set up yet. Contact admin to complete your profile.</div>
        )}
        <div className="page-section">{renderSection()}</div>
      </div>
    </TeacherLayout>
  );
}

export default TeacherDashboard;
