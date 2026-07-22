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
            <div style={{ padding: 12 }}>
              {loading ? <div>Loading...</div> : (
                Object.keys(summary.byDepartment || {}).length === 0 ? <div>No data</div> : (
                  Object.entries(summary.byDepartment).map(([dept, cnt]) => (
                    <div key={dept} style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 10 }}>
                      <div style={{ width: 160 }}>{dept}</div>
                      <div style={{ flex: 1, height: 12, background: '#f1f5f3', borderRadius: 6 }}>
                        <div style={{ width: `${Math.round((cnt/(summary.studentsPresent||1))*100)}%`, height: 12, background: '#47a86f', borderRadius: 6 }} />
                      </div>
                      <div style={{ width: 40, textAlign: 'right' }}>{cnt}</div>
                    </div>
                  ))
                )
              )}
            </div>
          </div>

          <div className="panel">
            <div className="panel-heading"><h2>Staff Present vs Absent</h2></div>
            <div style={{ padding: 18 }}>
              {loading ? <div>Loading...</div> : (
                <div>
                  <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
                    <div style={{ flex: 1 }}>
                      <div style={{ height: 16, background: '#fdecec', borderRadius: 10 }}>
                        <div style={{ width: `${Math.round((summary.teachersPresent/(summary.totalTeachers||1))*100)}%`, height: 16, background: '#4f8ef7', borderRadius: 10 }} />
                      </div>
                      <div style={{ fontSize: 13, marginTop: 8 }}>Present: {summary.teachersPresent}</div>
                      <div style={{ fontSize: 13, marginTop: 6 }}>Absent: {summary.teachersAbsent}</div>
                    </div>
                    <div style={{ width: 120, textAlign: 'center' }}>
                      <div style={{ fontSize: 20, fontWeight: 700 }}>{summary.totalTeachers}</div>
                      <div className="muted">Total staff</div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </AdminLayout>
  );
}

export default Attendance;
