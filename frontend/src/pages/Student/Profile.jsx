import React from "react";
import StudentLayout from "../../layouts/StudentLayout";
import { useStudentPortal } from "../../context/StudentPortalContext";

export default function StudentProfile() {
  const { student, loading, error } = useStudentPortal();

  return (
    <StudentLayout>
      <div className="student-data-grid">
        <section className="panel student-panel">
          <div className="panel-heading"><h2>Profile</h2></div>
          <div style={{ padding: 16, display: 'grid', gap: 14 }}>
            {loading ? (
              <p>Loading your profile...</p>
            ) : error ? (
              <p style={{ color: '#d32f2f' }}>{error}</p>
            ) : (
              <>
                <p><strong>Name:</strong> {student?.name || "N/A"}</p>
                <p><strong>Class:</strong> {student?.department || "N/A"}</p>
                <p><strong>Section:</strong> {student?.section || "N/A"}</p>
                <p><strong>Roll No:</strong> {student?.roll_number || "N/A"}</p>
                <p><strong>Email:</strong> {student?.email || "N/A"}</p>
                <p><strong>Phone:</strong> {student?.phone || "N/A"}</p>
              </>
            )}
          </div>
        </section>
      </div>
    </StudentLayout>
  );
}
