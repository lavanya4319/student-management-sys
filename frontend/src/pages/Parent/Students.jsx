import { useState } from "react";
import ParentLayout from "../../layouts/ParentLayout";
import portalApi from "../../services/portalApi";

function ParentStudents() {
  const [roll, setRoll] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [student, setStudent] = useState(null);

  const handleSearch = async (e) => {
    e.preventDefault();
    setError("");
    setStudent(null);
    if (!roll.trim()) {
      setError("Please enter a roll number.");
      return;
    }

    setLoading(true);
    try {
      const res = await portalApi.searchStudent(roll.trim());
      if (res.data?.success) {
        setStudent(res.data);
      } else {
        setError(res.data?.message || "Student not found.");
      }
    } catch (err) {
      console.error('Search student error', err);
      setError(err.response?.data?.message || "Failed to search student.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <ParentLayout>
      <div className="panel">
        <div className="panel-heading">
          <div>
            <p className="eyebrow">Student Lookup</p>
            <h2>Find your child by roll number</h2>
            <p className="muted">Search your child and view attendance, marks, and profile details.</p>
          </div>
        </div>

        <form onSubmit={handleSearch} style={{ display: 'grid', gap: 16 }}>
          {error && (
            <div style={{ padding: '12px', backgroundColor: '#ffebee', borderRadius: 6, color: '#c62828' }}>
              {error}
            </div>
          )}

          <div style={{ display: 'grid', gridTemplateColumns: '1fr auto', gap: 12 }}>
            <input
              value={roll}
              onChange={(e) => setRoll(e.target.value)}
              placeholder="Enter student roll number"
              style={{ padding: 12, borderRadius: 8, border: '1px solid #dcdcdc', width: '100%' }}
            />
            <button type="submit" className="primary-button" style={{ minWidth: 160 }} disabled={loading}>
              {loading ? 'Searching...' : 'Search'}
            </button>
          </div>
        </form>
      </div>

      {student && (
        <div className="panel full-panel" style={{ marginTop: 20 }}>
          <div className="panel-heading">
            <div>
              <p className="eyebrow">Child Information</p>
              <h2>{student.student.name}</h2>
              <p className="muted">Roll No: {student.student.roll_number}</p>
            </div>
          </div>

          <div style={{ display: 'grid', gap: 16 }}>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: 16 }}>
              <div style={{ padding: 16, borderRadius: 12, border: '1px solid #e0e0e0' }}>
                <strong>Class</strong>
                <p>{student.student.section || 'N/A'}</p>
              </div>
              <div style={{ padding: 16, borderRadius: 12, border: '1px solid #e0e0e0' }}>
                <strong>Department</strong>
                <p>{student.student.department || 'N/A'}</p>
              </div>
              <div style={{ padding: 16, borderRadius: 12, border: '1px solid #e0e0e0' }}>
                <strong>Year</strong>
                <p>{student.student.year || 'N/A'}</p>
              </div>
            </div>

            <div style={{ display: 'grid', gap: 16 }}>
              <div style={{ padding: 16, borderRadius: 12, border: '1px solid #e0e0e0' }}>
                <strong>Contact</strong>
                <p>{student.student.phone || 'N/A'}</p>
                <p>{student.student.email || 'N/A'}</p>
              </div>

              <div style={{ padding: 16, borderRadius: 12, border: '1px solid #e0e0e0' }}>
                <strong>Attendance</strong>
                {student.attendance.length ? (
                  <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                    <thead>
                      <tr>
                        <th style={{ textAlign: 'left', padding: 8, borderBottom: '1px solid #ddd' }}>Date</th>
                        <th style={{ textAlign: 'left', padding: 8, borderBottom: '1px solid #ddd' }}>Status</th>
                        <th style={{ textAlign: 'left', padding: 8, borderBottom: '1px solid #ddd' }}>Teacher</th>
                      </tr>
                    </thead>
                    <tbody>
                      {student.attendance.map((row) => (
                        <tr key={row.id}>
                          <td style={{ padding: 8, borderBottom: '1px solid #eee' }}>{new Date(row.date).toLocaleDateString()}</td>
                          <td style={{ padding: 8, borderBottom: '1px solid #eee' }}>{row.status}</td>
                          <td style={{ padding: 8, borderBottom: '1px solid #eee' }}>{row.teacher_name || 'N/A'}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                ) : (
                  <p>No attendance records available.</p>
                )}
              </div>

              <div style={{ padding: 16, borderRadius: 12, border: '1px solid #e0e0e0' }}>
                <strong>Results</strong>
                {student.marks.length ? (
                  <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                    <thead>
                      <tr>
                        <th style={{ textAlign: 'left', padding: 8, borderBottom: '1px solid #ddd' }}>Subject</th>
                        <th style={{ textAlign: 'left', padding: 8, borderBottom: '1px solid #ddd' }}>Score</th>
                        <th style={{ textAlign: 'left', padding: 8, borderBottom: '1px solid #ddd' }}>Max Score</th>
                        <th style={{ textAlign: 'left', padding: 8, borderBottom: '1px solid #ddd' }}>Term</th>
                      </tr>
                    </thead>
                    <tbody>
                      {student.marks.map((mark) => (
                        <tr key={mark.id}>
                          <td style={{ padding: 8, borderBottom: '1px solid #eee' }}>{mark.subject_name || 'Unknown'}</td>
                          <td style={{ padding: 8, borderBottom: '1px solid #eee' }}>{mark.score}</td>
                          <td style={{ padding: 8, borderBottom: '1px solid #eee' }}>{mark.max_score}</td>
                          <td style={{ padding: 8, borderBottom: '1px solid #eee' }}>{mark.term}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                ) : (
                  <p>No result records available.</p>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </ParentLayout>
  );
}

export default ParentStudents;
