import React from "react";
import StudentLayout from "../../layouts/StudentLayout";
import { useStudentPortal } from "../../context/StudentPortalContext";

export default function StudentNotifications() {
  const { notifications, loading, error } = useStudentPortal();

  return (
    <StudentLayout>
      <div className="page-intro">
        <div>
          <div className="eyebrow">Student dashboard</div>
          <h1>Notifications</h1>
          <p className="intro-copy">Review all recent notifications sent to your account.</p>
        </div>
      </div>

      <div className="student-data-grid">
        <section className="panel student-panel">
          <div className="panel-heading"><h2>Notifications</h2></div>
          <div style={{ padding: 16, display: 'grid', gap: 14 }}>
            {loading ? (
              <p>Loading notifications...</p>
            ) : error ? (
              <p style={{ color: '#d32f2f' }}>{error}</p>
            ) : notifications.length ? (
              notifications.map((note) => (
                <div className="announcement" key={note.id}>
                  <div className="announcement-dot dot-teal" />
                  <div>
                    <strong>{note.title}</strong>
                    <p>{note.message}</p>
                  </div>
                </div>
              ))
            ) : (
              <p>No notifications available.</p>
            )}
          </div>
        </section>
      </div>
    </StudentLayout>
  );
}
