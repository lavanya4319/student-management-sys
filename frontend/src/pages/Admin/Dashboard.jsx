import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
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
  const navigate = useNavigate();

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

  const generateReport = async () => {
    try {
      setError(null);
      setLoading(true);
      // fetch endpoints separately to tolerate partial failures and differing response shapes
      let students = [];
      let teachersCount = 0;
      let parents = [];
      let assignmentsTotal = 0;

      try {
        const studentsRes = await api.get('/students');
        students = studentsRes.data?.students || [];
      } catch (e) {
        console.warn('students fetch failed', e.response || e.message || e);
      }

      try {
        const teachersRes = await api.get('/teachers/summary');
        // this endpoint returns { total, ... } not an array
        teachersCount = Number(teachersRes.data?.total || teachersRes.data?.count || 0);
      } catch (e) {
        console.warn('teachers summary fetch failed', e.response || e.message || e);
      }

      try {
        const parentsRes = await api.get('/parents');
        parents = parentsRes.data?.parents || [];
      } catch (e) {
        console.warn('parents fetch failed', e.response || e.message || e);
      }

      try {
        const assignmentsRes = await api.get('/assignments/summary');
        assignmentsTotal = Number(assignmentsRes.data?.totalAssignments ?? assignmentsRes.data?.total ?? 0);
      } catch (e) {
        console.warn('assignments summary fetch failed', e.response || e.message || e);
      }

      // Build CSV rows
      const rows = [];
      rows.push(['Report generated at', new Date().toISOString()].join(','));
      rows.push([]);

      rows.push(['Students','Count', students.length].join(','));
      rows.push(['Teachers','Count', teachersCount].join(','));
      rows.push(['Parents','Count', parents.length].join(','));
      rows.push(['Assignments','Total', assignmentsTotal].join(','));
      rows.push([]);

      // Add student table header and rows
      rows.push(['Students - id','full_name','email','role'].join(','));
      students.forEach(s => {
        rows.push([s.id, (s.full_name||s.name||'').replace(/,/g,' '), s.email || '', s.role || 'student'].join(','));
      });

      const csv = rows.map(r => Array.isArray(r) ? r.join(',') : r).join('\n');
      const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `sms-admin-report-${new Date().toISOString().slice(0,10)}.csv`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);

      setLoading(false);
    } catch (err) {
      console.error('Generate report failed', err);
      setError(err.response?.data?.message || 'Failed to generate report');
      setLoading(false);
    }
  };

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
          <button className="primary-button" onClick={generateReport} disabled={loading}>{loading ? 'Generating...' : 'Generate report'}</button>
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
