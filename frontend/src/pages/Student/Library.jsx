import StudentLayout from "../../layouts/StudentLayout";

export default function StudentLibrary() {
  return (
    <StudentLayout>
      <div className="student-data-grid">
        <section className="panel student-panel">
          <div className="panel-heading"><h2>Library Books</h2></div>
          <div style={{ padding: 16 }}>
            <p>Library resources available to the student are listed below.</p>
            <ul style={{ margin: 0, paddingLeft: 18 }}>
              <li>Mathematics Workbook</li>
              <li>Science Lab Manual</li>
              <li>English Literature Reader</li>
              <li>Computing Fundamentals Guide</li>
            </ul>
          </div>
        </section>
      </div>
    </StudentLayout>
  );
}
