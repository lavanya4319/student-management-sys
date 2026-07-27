import AdminLayout from "../../layouts/AdminLayout";
import { Link, useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import api from "../../services/api";
import { exportToExcel, exportToPdf } from "../../utils/exportUtils";

function Students() {
  const [students, setStudents] = useState([]);

  useEffect(() => {
    const load = async () => {
      try {
        const res = await api.get("/students");
        setStudents(res.data.students || []);
      } catch (err) {
        console.error(err);
      }
    };
    load();
  }, []);

  const navigate = useNavigate();

  const handleExport = () => {
    const headers = ["ID", "Name", "Email", "Roll No", "Department", "Year"];
    const rows = students.map((s) => [
      s.id,
      s.full_name || s.user_full_name || s.name || "",
      s.email || s.user_email || "",
      s.roll_no || s.roll_number || s.roll || "",
      s.department || s.class || s.section || "",
      s.year || "",
    ]);
    exportToExcel("students.xls", headers, rows);
  };

  const handleExportPdf = () => {
    const headers = ["ID", "Name", "Email", "Roll No", "Department", "Year"];
    const rows = students.map((s) => [
      s.id,
      s.full_name || s.user_full_name || s.name || "",
      s.email || s.user_email || "",
      s.roll_no || s.roll_number || s.roll || "",
      s.department || s.class || s.section || "",
      s.year || "",
    ]);
    exportToPdf("students.pdf", "Student List", headers, rows);
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this student?')) return;
    try {
      await api.delete(`/students/${id}`);
      setStudents((prev) => prev.filter((s) => s.id !== id));
    } catch (err) {
      console.error(err);
      alert('Failed to delete student');
    }
  };

  const handleEdit = (id) => {
    // navigate to edit page (implement edit form separately)
    navigate(`/admin/students/edit/${id}`);
  };

  return (
    <AdminLayout>
      <div className="panel">
        <div className="panel-heading">
          <h2>Students</h2>
          <div className="panel-actions">
            <button type="button" className="outline-button" onClick={handleExportPdf}>
              Export PDF
            </button>
            <button type="button" className="outline-button" onClick={handleExport}>
              Export Excel
            </button>
            <Link to="/admin/students/add" className="primary-button">Add Student</Link>
          </div>
        </div>

        <div style={{ marginTop: 18, marginBottom: 12 }}>
          <div className="metric-grid">
            <div className="metric-card" style={{ padding: 14, minHeight: 80 }}>
              <div className="metric-top">
                <div className={`metric-mark mark-teal`}>S</div>
                <div style={{ fontSize: 12, color: "#9aa7a2" }}>Total Students</div>
              </div>
              <strong style={{ marginTop: 12 }}>{students.length}</strong>
              <small className="muted">In the school</small>
            </div>
          </div>
        </div>

        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>ID</th>
                <th>Name</th>
                <th>Roll No</th>
                <th>Department</th>
                <th>Year</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {students.length === 0 ? (
                <tr>
                  <td colSpan={6}>No students found</td>
                </tr>
              ) : (
                students.map((s) => (
                  <tr key={s.id}>
                    <td>{s.id}</td>
                    <td>
                      <div className="person">
                        <strong>{s.full_name || s.user_full_name || s.name || ''}</strong>
                        <small>{s.email || s.user_email || s.phone || ''}</small>
                      </div>
                    </td>
                    <td>{s.roll_no || s.roll_number || s.roll || ''}</td>
                    <td>{s.department || s.class || s.section || ''}</td>
                    <td>{s.year || ''}</td>
                    <td>
                      <button className="row-action" onClick={() => handleEdit(s.id)}>Edit</button>
                      &nbsp;|&nbsp;
                      <button className="row-action" onClick={() => handleDelete(s.id)}>Delete</button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </AdminLayout>
  );
}

export default Students;