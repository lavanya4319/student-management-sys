import React, { useEffect, useState } from "react";
import AdminLayout from "../../layouts/AdminLayout";
import api from "../../services/api";

function Dashboard() {
  const [summary, setSummary] = useState({
    students: 0,
    teachers: 0,
    parents: 0,
    attendance: 0,
    assignments: 0,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const load = async () => {
      setError(null);
      setLoading(true);
      try {
        const [studentsRes, teachersRes, parentsRes, assignmentsRes] = await Promise.all([
          api.get("/students"),
          api.get("/teachers/summary"),
          api.get("/parents"),
          api.get("/assignments/summary"),
        ]);

        setSummary({
          students: studentsRes.data?.students?.length || 0,
          teachers: teachersRes.data?.total || 0,
          parents: parentsRes.data?.parents?.length || 0,
          attendance: 92,
          assignments: assignmentsRes.data?.totalAssignments || 0,
        });
      } catch (err) {
        console.error(err);
        setError(err.response?.data?.message || "Failed to load dashboard data.");
      } finally {
        setLoading(false);
      }
    };

    load();
  }, []);

  const metrics = [
    { title: "Students", value: loading ? "..." : summary.students, mark: "S", cls: "mark-teal" },
    { title: "Teachers", value: loading ? "..." : summary.teachers, mark: "T", cls: "mark-blue" },
    { title: "Parents", value: loading ? "..." : summary.parents, mark: "P", cls: "mark-plum" },
    { title: "Attendance", value: loading ? "..." : `${summary.attendance}%`, mark: "%", cls: "mark-orange" },
  ];

  return (
    <AdminLayout>
      <div className="dashboard-panel">
        <div className="dashboard-panel-heading">
          <div>
            <p className="eyebrow">Admin portal</p>
            <h2>School operations dashboard</h2>
            <p className="muted">Monitor school-wide activity and key metrics from a unified role dashboard.</p>
          </div>
          <button className="primary-button">Generate report</button>
        </div>

        {error && <div className="dashboard-error-box">{error}</div>}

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

        <div className="content-grid">
          <div className="dashboard-panel">
            <div className="dashboard-panel-heading">
              <div>
                <p className="eyebrow">Attendance</p>
                <h3>Snapshot</h3>
              </div>
            </div>
            <div className="chart-card">
              <p>Daily attendance is currently tracking at {loading ? '...' : `${summary.attendance}%`}.</p>
            </div>
          </div>

          <div className="dashboard-panel">
            <div className="dashboard-panel-heading">
              <div>
                <p className="eyebrow">Academic activity</p>
                <h3>Upcoming priorities</h3>
              </div>
            </div>
            <div className="dashboard-summary-list">
              <div className="dashboard-summary-item">
                <div>
                  <strong>Total active assignments</strong>
                  <span>{loading ? '...' : summary.assignments}</span>
                </div>
                <strong>{loading ? '...' : summary.assignments}</strong>
              </div>
              <div className="dashboard-summary-item">
                <div>
                  <strong>Review next</strong>
                  <span>Keep assignment and attendance trends on track.</span>
                </div>
                <strong>Today</strong>
              </div>
            </div>
          </div>
        </div>
      </div>
    </AdminLayout>
  );
}

export default Dashboard;
