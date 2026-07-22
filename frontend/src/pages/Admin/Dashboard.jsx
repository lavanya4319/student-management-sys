import React, { useEffect, useState } from "react";
import AdminLayout from "../../layouts/AdminLayout";
import api from "../../services/api";

function Dashboard() {
  const [summary, setSummary] = useState({
    students: 0,
    teachers: 0,
    parents: 0,
    attendance: 0,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const [studentsRes, teachersRes, parentsRes] = await Promise.all([
          api.get("/students"),
          api.get("/teachers/summary"),
          api.get("/parents"),
        ]);

        setSummary({
          students: studentsRes.data?.students?.length || 0,
          teachers: teachersRes.data?.total || 0,
          parents: parentsRes.data?.parents?.length || 0,
          attendance: 92,
        });
      } catch (err) {
        console.error(err);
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
      <div className="panel" style={{ padding: 24 }}>
        <div className="panel-heading" style={{ marginBottom: 20 }}>
          <div>
            <div className="eyebrow">Admin Portal</div>
            <h1>School Operations Dashboard</h1>
            <p className="muted">Monitor school-wide activity and key metrics from a single view.</p>
          </div>
          <button className="primary-button">Generate Report</button>
        </div>

        <div className="metric-grid">
          {metrics.map((m) => (
            <div className="metric-card" key={m.title} style={{ padding: 22 }}>
              <div className="metric-top">
                <div className={`metric-mark ${m.cls}`}>{m.mark}</div>
                <div style={{ fontSize: 12, color: "#9aa7a2" }}>{m.title}</div>
              </div>
              <strong style={{ marginTop: 16 }}>{m.value}</strong>
              <small className="muted">Overview</small>
            </div>
          ))}
        </div>

        <div className="content-grid" style={{ marginTop: 26 }}>
          <div className="panel full-panel">
            <div className="panel-heading">
              <h2>Attendance snapshot</h2>
            </div>
            <div className="chart-card">
              <p>Daily attendance is currently tracking at 92%.</p>
            </div>
          </div>

          <div className="panel full-panel">
            <div className="panel-heading">
              <h2>Upcoming priorities</h2>
            </div>
            <div className="chart-card">
              <p>Review teacher assignments, update fee reminders, and confirm academic schedules.</p>
            </div>
          </div>
        </div>
      </div>
    </AdminLayout>
  );
}

export default Dashboard;