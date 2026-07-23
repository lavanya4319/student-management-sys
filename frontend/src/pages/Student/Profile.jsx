import StudentLayout from "../../layouts/StudentLayout";

export default function StudentProfile() {
  return (
    <StudentLayout>
      <div className="student-data-grid">
        <section className="panel student-panel">
          <div className="panel-heading"><h2>Profile</h2></div>
          <div style={{ padding: 16, display: 'grid', gap: 14 }}>
            <p><strong>Name:</strong> Student One</p>
            <p><strong>Class:</strong> Science, Year 2</p>
            <p><strong>Section:</strong> A</p>
            <p><strong>Roll No:</strong> R001</p>
            <p><strong>Email:</strong> student@example.com</p>
            <p><strong>Phone:</strong> +91 99999 99999</p>
          </div>
        </section>
      </div>
    </StudentLayout>
  );
}
