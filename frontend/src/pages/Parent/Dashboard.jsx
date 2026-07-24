import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import ParentLayout from "../../layouts/ParentLayout";
import NotificationPanel from "../../components/NotificationPanel";
import api from "../../services/api";

function ParentDashboard() {
  const [dashboard, setDashboard] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      setError(null);
      try {
        const res = await api.get('/parents/dashboard');
        setDashboard(res.data);
      } catch (err) {
        console.error(err);
        setError(err.response?.data?.message || 'Unable to load parent dashboard.');
      } finally {
        setLoading(false);
      }
    };

    load();
  }, []);

  const metrics = [
    { title: 'Children', value: loading ? '...' : dashboard?.childrenCount ?? 0, mark: 'C', cls: 'mark-teal' },
    { title: 'Attendance', value: loading ? '...' : `${dashboard?.attendanceRate ?? 0}%`, mark: '%', cls: 'mark-blue' },
    { title: 'Meetings', value: loading ? '...' : dashboard?.meetingRequests?.pending ?? 0, mark: 'M', cls: 'mark-plum' },
    { title: 'Notifications', value: loading ? '...' : dashboard?.notificationsCount ?? 0, mark: 'N', cls: 'mark-orange' },
  ];

  return (
    <ParentLayout>
      <div className="teacher-content">
        <div className="page-section">
          <div className="dashboard-panel">
            <div className="dashboard-panel-heading">
              <div>
                <p className="eyebrow">Parent Dashboard</p>
                <h2>Family summary</h2>
                <p className="muted">Get live updates for your child’s attendance, meetings, and messages.</p>
              </div>
            </div>

          {error && (
            <div className="dashboard-error-box">
              {error}
            </div>
          )}

          <div className="metric-grid">
            {metrics.map((metric) => (
              <div className="metric-card" key={metric.title}>
                <div className="metric-top">
                  <div className={`metric-mark ${metric.cls}`}>{metric.mark}</div>
                  <div className="metric-title">{metric.title}</div>
                </div>
                <strong>{metric.value}</strong>
                <small className="muted">Live status</small>
              </div>
            ))}
          </div>
        </div>

        <div className="content-grid">
          <section className="dashboard-panel">
            <div className="dashboard-panel-heading">
              <div>
                <p className="eyebrow">Child overview</p>
                <h2>Monitored children</h2>
              </div>
            </div>
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Name</th>
                    <th>Roll</th>
                    <th>Class</th>
                    <th>Department</th>
                  </tr>
                </thead>
                <tbody>
                  {loading ? (
                    <tr>
                      <td colSpan={4}>Loading...</td>
                    </tr>
                  ) : dashboard?.children?.length ? (
                    dashboard.children.map((child) => (
                      <tr key={child.id}>
                        <td>{child.name || 'Student'}</td>
                        <td>{child.roll_number || child.roll_no || '—'}</td>
                        <td>{child.section || '—'}</td>
                        <td>{child.department || '—'}</td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan={4}>No linked children found.</td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </section>

          <section className="dashboard-panel">
            <div className="dashboard-panel-heading">
              <div>
                <p className="eyebrow">Meetings</p>
                <h2>Parent-teacher status</h2>
              </div>
            </div>
            <div className="dashboard-summary-list">
              <div className="dashboard-summary-item">
                <div>
                  <strong>Total requests</strong>
                  <span>{loading ? '...' : dashboard?.meetingRequests?.total ?? 0}</span>
                </div>
                <strong>{loading ? '...' : dashboard?.meetingRequests?.pending ?? 0}</strong>
              </div>
              <div className="dashboard-summary-item">
                <div>
                  <strong>Unread notifications</strong>
                  <span>Messages from school staff</span>
                </div>
                <strong>{loading ? '...' : dashboard?.notificationsCount ?? 0}</strong>
              </div>
            </div>
            <button className="primary-button" type="button" onClick={() => navigate('/parent/meeting-requests')}>
              View requests
            </button>
          </section>
        </div>

        <section className="dashboard-panel">
          <div className="dashboard-panel-heading">
            <div>
              <p className="eyebrow">Notifications</p>
              <h2>Send a message</h2>
            </div>
          </div>
          <NotificationPanel
            title="Send Notification to Admin"
            description="Message school staff directly from your parent dashboard."
            showSend={true}
            sendOptions={[{ value: 'admin', label: 'Admin' }]}
            defaultTarget="admin"
          />
        </section>
      </div>
    </div>
  </ParentLayout>
  );
}

export default ParentDashboard;
