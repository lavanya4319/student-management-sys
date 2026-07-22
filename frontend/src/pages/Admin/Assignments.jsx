import React, { useEffect, useState } from "react";
import AdminLayout from "../../layouts/AdminLayout";
import api from "../../services/api";

function Assignments() {
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const res = await api.get('/assignments/summary');
        if (res.data && res.data.success) setSummary(res.data);
      } catch (err) {
        console.error('Failed to load assignments summary', err);
      } finally { setLoading(false); }
    };
    load();
  }, []);

  return (
    <AdminLayout>
      <div className="page-intro">
        <div>
          <div className="eyebrow">Admin Portal</div>
          <h1>Assignments</h1>
          <p className="intro-copy">Create and view assignments.</p>
        </div>
      </div>

      <div style={{ marginTop: 18 }}>
        <div className="metric-grid">
          <div className="metric-card">
            <div className="metric-top"><div className="metric-mark mark-orange">A</div><div style={{fontSize:12,color:'#9aa7a2'}}>Total Assignments</div></div>
            <strong>{loading ? '...' : (summary?.totalAssignments ?? 0)}</strong>
            <small className="muted">Assigned school-wide</small>
          </div>
        </div>

        <div style={{ marginTop: 18 }} className="panel">
          <div className="panel-heading"><h3>Assignments by Subject</h3></div>
          <div style={{ padding: 12 }}>
            {loading ? <div>Loading...</div> : (
              Object.keys(summary.bySubject || {}).length === 0 ? <div>No data</div> : (
                Object.entries(summary.bySubject).map(([sub, count]) => (
                  <div key={sub} style={{ display: 'flex', gap: 12, alignItems: 'center', marginBottom: 10 }}>
                    <div style={{ width: 200 }}>{sub}</div>
                    <div style={{ flex: 1, height: 10, background: '#f1f5f3', borderRadius: 6 }}>
                      <div style={{ width: `${Math.round((count/Math.max(1, Math.max(...Object.values(summary.bySubject))))*100)}%`, height: 10, background: '#f4b53b', borderRadius: 6 }} />
                    </div>
                    <div style={{ width: 40, textAlign: 'right' }}>{count}</div>
                  </div>
                ))
              )
            )}
          </div>
        </div>
      </div>
    </AdminLayout>
  );
}

export default Assignments;
