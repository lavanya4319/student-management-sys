import StudentLayout from "../../layouts/StudentLayout";

export default function StudentAttendance() {
  return (
    <StudentLayout>
      <div className="student-data-grid">
        <section className="panel student-panel">
          <div className="panel-heading"><h2>Attendance</h2></div>
          <div style={{ padding: 16 }}>
            <p>This page will show attendance details for the student.</p>
            <div className="chart-card" style={{ minHeight: 220 }}>Attendance trend and summary widgets will appear here.</div>
          </div>
        </section>
      </div>
    </StudentLayout>
  );
}
