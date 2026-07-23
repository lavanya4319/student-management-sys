import React, { useEffect, useState } from "react";
import AdminLayout from "../../layouts/AdminLayout";
import api from "../../services/api";
import { useNavigate, useParams } from "react-router-dom";

function StudentsEdit() {
  const [form, setForm] = useState({ full_name: "", roll_no: "", class: "", year: "" });
  const navigate = useNavigate();
  const { id } = useParams();

  useEffect(() => {
    const load = async () => {
      try {
        const res = await api.get(`/students/${id}`);
        const s = res.data.student;
        setForm({
          full_name: s.full_name || s.user_full_name || "",
          roll_no: s.roll_no || s.roll_number || "",
          class: s.class || s.section || s.department || "",
          year: s.year || "",
        });
      } catch (err) {
        console.error(err);
        alert('Failed to load student');
      }
    };
    load();
  }, [id]);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const payload = {
        full_name: form.full_name,
        roll_no: form.roll_no,
        roll_number: form.roll_no,
        class: form.class,
        section: form.class,
        year: form.year ? Number(form.year) : null,
      };
      await api.put(`/students/${id}`, payload);
      navigate('/admin/students');
    } catch (err) {
      console.error(err);
      alert('Failed to update student');
    }
  };

  return (
    <AdminLayout>
      <div className="panel">
        <div className="panel-heading">
          <div>
            <div className="eyebrow">Student Update</div>
            <h2>Edit Student</h2>
            <p className="muted">Update student details in one place.</p>
          </div>
        </div>

        <form onSubmit={handleSubmit} style={{ maxWidth: 760, display: 'grid', gap: 14, marginTop: 8 }}>
          <label>Name
            <input name="full_name" value={form.full_name} onChange={handleChange} />
          </label>
          <label>Roll No
            <input name="roll_no" value={form.roll_no} onChange={handleChange} />
          </label>
          <label>Class
            <input name="class" value={form.class} onChange={handleChange} />
          </label>
          <label>Year
            <input name="year" value={form.year} onChange={handleChange} />
          </label>
          <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
            <button type="submit" className="primary-button">Save Changes</button>
            <button type="button" className="quiet-button" onClick={() => navigate('/admin/students')}>Cancel</button>
          </div>
        </form>
      </div>
    </AdminLayout>
  );
}

export default StudentsEdit;
