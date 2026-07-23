import React from "react";
import StudentLayout from "../../layouts/StudentLayout";
import { useStudentPortal } from "../../context/StudentPortalContext";

export default function StudentResults() {
  const { marks, loading, error } = useStudentPortal();

  return (
    <StudentLayout>
      <div className="student-data-grid">
        <section className="panel student-panel">
          <div className="panel-heading"><h2>Results</h2></div>
          <div style={{ padding: 16 }}>
            <p>These results are loaded from your authenticated student profile.</p>
            {loading ? (
              <p>Loading your results...</p>
            ) : error ? (
              <p style={{ color: '#d32f2f' }}>{error}</p>
            ) : (
              <table>
                <thead>
                  <tr>
                    <th>Subject</th>
                    <th>Score</th>
                    <th>Max</th>
                    <th>Term</th>
                  </tr>
                </thead>
                <tbody>
                  {marks.length ? (
                    marks.map((mark) => (
                      <tr key={mark.id}>
                        <td>{mark.subject_name || "Unknown"}</td>
                        <td>{mark.score}</td>
                        <td>{mark.max_score}</td>
                        <td>{mark.term || "—"}</td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan={4}>No result records available.</td>
                    </tr>
                  )}
                </tbody>
              </table>
            )}
          </div>
        </section>
      </div>
    </StudentLayout>
  );
}
