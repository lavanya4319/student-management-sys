import React from "react";
import StudentLayout from "../../layouts/StudentLayout";
import { useStudentPortal } from "../../context/StudentPortalContext";

export default function StudentAttendance() {
  const { attendance, loading, error } = useStudentPortal();

  return (
    <StudentLayout>
      <div className="student-data-grid">
        <section className="panel student-panel">
          <div className="panel-heading"><h2>Attendance</h2></div>
          <div style={{ padding: 16 }}>
            <p>Your attendance records from your authenticated student profile.</p>
            {loading ? (
              <p>Loading attendance...</p>
            ) : error ? (
              <p style={{ color: '#d32f2f' }}>{error}</p>
            ) : (
              <div className="table-wrap">
                <table>
                  <thead>
                    <tr>
                      <th>Date</th>
                      <th>Status</th>
                      <th>Teacher</th>
                    </tr>
                  </thead>
                  <tbody>
                    {attendance.length ? (
                      attendance.map((item) => (
                        <tr key={item.id}>
                          <td>{new Date(item.date).toLocaleDateString()}</td>
                          <td>{item.status}</td>
                          <td>{item.teacher_name || "Unknown"}</td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td colSpan={3}>No attendance records available.</td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </section>
      </div>
    </StudentLayout>
  );
}
