import StudentLayout from "../../layouts/StudentLayout";

export default function StudentNotifications() {
  return (
    <StudentLayout>
      <div className="student-data-grid">
        <section className="panel student-panel">
          <div className="panel-heading"><h2>Notifications</h2></div>
          <div style={{ padding: 16, display: 'grid', gap: 14 }}>
            <div className="announcement">
              <div className="announcement-dot dot-teal" />
              <div>
                <strong>New class schedule published</strong>
                <p>Your timetable has been updated for next week.</p>
              </div>
            </div>
            <div className="announcement">
              <div className="announcement-dot dot-orange" />
              <div>
                <strong>Assignment deadline extended</strong>
                <p>Maths assignment due date has been moved to next Monday.</p>
              </div>
            </div>
          </div>
        </section>
      </div>
    </StudentLayout>
  );
}
