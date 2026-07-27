import React, { useEffect, useState } from 'react';
import TeacherLayout from '../../layouts/TeacherLayout';
import api from '../../services/api';
import { useNavigate } from 'react-router-dom';

export default function AttendanceHistory() {
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const navigate = useNavigate();

  const loadHistory = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await api.get('/attendance/history');
      setRecords(res.data.records || []);
    } catch (err) {
      // prefer detailed message when available (detail from server)
      const serverMsg = err.response?.data?.detail || err.response?.data?.message;
      console.error('Attendance history load error:', err.response || err.message || err);
      setError(serverMsg || 'Unable to load attendance history');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { loadHistory(); }, []);

  return (
    <TeacherLayout>
      <div className="dashboard-panel">
        <div className="dashboard-panel-heading">
          <div>
            <p className="eyebrow">Attendance history</p>
            <h2>Posted records</h2>
          </div>
          <div>
            <button className="quiet-button" onClick={() => navigate('/teacher/attendance')}>Back</button>
          </div>
        </div>

        <div style={{ padding: 16 }}>
          {loading ? (
            <div className="dashboard-loading">Loading attendance history…</div>
          ) : error ? (
            <div className="dashboard-error">{error}</div>
          ) : !records.length ? (
            <div className="dashboard-error">No attendance records found.</div>
          ) : (
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Date</th>
                    <th>Roll</th>
                    <th>Student</th>
                    <th>Status</th>
                    <th>Teacher</th>
                    <th>Note</th>
                  </tr>
                </thead>
                <tbody>
                  {records.map((r) => (
                    <tr key={r.id}>
                      <td>{new Date(r.date).toLocaleDateString()}</td>
                      <td>{r.roll_number || '-'}</td>
                      <td>{r.student_name || '-'}</td>
                      <td className={r.status === 'present' ? 'status status-done' : 'status status-open'}>{r.status}</td>
                      <td>{r.teacher_name || '-'}</td>
                      <td>{r.note || '-'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </TeacherLayout>
  );
}
