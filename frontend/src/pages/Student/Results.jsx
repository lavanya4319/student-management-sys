import StudentLayout from "../../layouts/StudentLayout";

export default function StudentResults() {
  return (
    <StudentLayout>
      <div className="student-data-grid">
        <section className="panel student-panel">
          <div className="panel-heading"><h2>Results</h2></div>
          <div style={{ padding: 16 }}>
            <p>Student marks and term results are shown here.</p>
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
                <tr>
                  <td>Mathematics</td>
                  <td>78</td>
                  <td>100</td>
                  <td>Term 1</td>
                </tr>
                <tr>
                  <td>English</td>
                  <td>85</td>
                  <td>100</td>
                  <td>Term 1</td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </StudentLayout>
  );
}
