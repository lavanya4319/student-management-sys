import React, { useEffect, useState } from "react";
import AdminLayout from "../../layouts/AdminLayout";
import api from "../../services/api";

function Attendance() {
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const res = await api.get('/attendance/summary');
        if (res.data && res.data.success) setSummary(res.data);
      } catch (err) {
        console.error('Failed to load attendance summary', err);
      } finally { setLoading(false); }
    };
    load();
  }, []);

  return (
    <AdminLayout>
      <div>
        <div className="page-intro">
          <div>
            <div className="eyebrow">Admin Portal</div>
            <h1>Attendance</h1>
            <p className="intro-copy">Record and view attendance.</p>
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 16, marginTop: 18 }}>
          <div className="metric-card">
            <div className="metric-top"><div className="metric-mark mark-teal">S</div><div style={{fontSize:12,color:'#9aa7a2'}}>Students Present</div></div>
            <strong>{loading ? '...' : summary.studentsPresent}</strong>
            <small className="muted">Today</small>
          </div>

          <div className="metric-card">
            <div className="metric-top"><div className="metric-mark mark-blue">T</div><div style={{fontSize:12,color:'#9aa7a2'}}>Staff Present</div></div>
            <strong>{loading ? '...' : summary.teachersPresent}</strong>
            <small className="muted">Today</small>
          </div>

          <div className="metric-card">
            <div className="metric-top"><div className="metric-mark mark-plum">A</div><div style={{fontSize:12,color:'#9aa7a2'}}>Students Absent</div></div>
            <strong>{loading ? '...' : summary.studentsAbsent}</strong>
            <small className="muted">Today</small>
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 18, marginTop: 22 }}>
          <div className="panel">
            <div className="panel-heading"><h2>Attendance by Department</h2></div>
            <div className="attendance-by-department">
              {loading ? <div>Loading...</div> : (
                Object.keys(summary.byDepartment || {}).length === 0 ? <div>No data</div> : (
                  Object.entries(summary.byDepartment).map(([dept, cnt]) => {
                    const percent = summary.studentsPresent ? Math.round((cnt / summary.studentsPresent) * 100) : 0;
                    return (
                      <div key={dept} className="department-row">
                        <div className="department-label">{dept}</div>
                        <div className="department-track">
                          <div className="department-fill" style={{ width: `${percent}%` }} />
                        </div>
                        <div className="department-value">{cnt}</div>
                      </div>
                    );
                  })
                )
              )}
            </div>
          </div>

          <div className="panel">
            <div className="panel-heading"><h2>Staff Present vs Absent</h2></div>
            <div className="staff-attendance-panel">
              {loading ? <div>Loading...</div> : (
                <>
                  <div className="staff-bar-header">
                    <div>
                      <span className="staff-label">Present</span>
                      <strong>{summary.teachersPresent}</strong>
                    </div>
                    <div>
                      <span className="staff-label">Absent</span>
                      <strong>{summary.teachersAbsent}</strong>
                    </div>
                  </div>
                  <div className="staff-bar-track">
                    <div className="staff-bar-fill present" style={{ width: `${Math.round((summary.teachersPresent / (summary.totalTeachers || 1)) * 100)}%` }} />
                    <div className="staff-bar-fill absent" style={{ width: `${Math.round((summary.teachersAbsent / (summary.totalTeachers || 1)) * 100)}%` }} />
                  </div>
                  <div className="staff-bar-footer">
                    <div>
                      <div className="staff-total">{summary.totalTeachers}</div>
                      <div className="muted">Total staff</div>
                    </div>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      </div>
    </AdminLayout>
  );
}

export default Attendance;
