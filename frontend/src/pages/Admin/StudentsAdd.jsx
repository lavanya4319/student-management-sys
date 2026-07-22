import React, { useState } from "react";
import AdminLayout from "../../layouts/AdminLayout";
import api from "../../services/api";
import { useNavigate } from "react-router-dom";

function StudentsAdd() {
  const [form, setForm] = useState({ full_name: "", roll_no: "", class: "", year: "", phone: '', email: '', address: '', aadhaar: '', department: '', section: '' });
  const navigate = useNavigate();

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const payload = {
        full_name: form.full_name,
        roll_no: form.roll_no,
        roll_number: form.roll_no,
        class: form.class,
        section: form.section || form.class,
        year: form.year ? Number(form.year) : null,
        phone: form.phone || null,
        email: form.email || null,
        address: form.address || null,
        aadhaar: form.aadhaar || null,
        department: form.department || null,
      };

      await api.post("/students", payload);
      navigate("/admin/students");
    } catch (err) {
      console.error('Create student error (client):', err);
      // prefer server-provided message/detail when available
      const server = err.response?.data || {};
      const msg = server.message || server.detail || err.message || "Server error";
      alert("Failed to create student: " + msg);
      if (server) console.info('Server response body:', server);
    }
  };

  return (
    <AdminLayout>
      <h1>Add Student</h1>
      <form onSubmit={handleSubmit} style={{ maxWidth: 700, display: 'grid', gap: 12 }}>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
          <label>Full Name
            <input name="full_name" value={form.full_name} onChange={handleChange} />
          </label>
          <label>Roll No
            <input name="roll_no" value={form.roll_no} onChange={handleChange} />
          </label>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
          <label>Class
            <input name="class" value={form.class} onChange={handleChange} />
          </label>
          <label>Section
            <input name="section" value={form.section} onChange={handleChange} />
          </label>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
          <label>Year
            <input name="year" value={form.year} onChange={handleChange} />
          </label>
          <label>Department
            <input name="department" value={form.department} onChange={handleChange} />
          </label>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
          <label>Phone
            <input name="phone" value={form.phone} onChange={handleChange} />
          </label>
          <label>Email
            <input name="email" value={form.email} onChange={handleChange} />
          </label>
        </div>
        <label>Address
          <input name="address" value={form.address} onChange={handleChange} />
        </label>
        <label>Aadhaar
          <input name="aadhaar" value={form.aadhaar} onChange={handleChange} />
        </label>
        <div style={{ display: 'flex', gap: 12 }}>
          <button type="submit" className="primary-button">Create</button>
          <button type="button" className="btn" onClick={() => navigate('/admin/students')}>Cancel</button>
        </div>
      </form>
    </AdminLayout>
  );
}

export default StudentsAdd;
