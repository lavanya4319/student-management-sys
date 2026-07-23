import React, { useState } from "react";
import TeacherLayout from "../../layouts/TeacherLayout";
import api from "../../services/api";
import { useNavigate } from "react-router-dom";

function TeachersAddStudent() {
  const [form, setForm] = useState({ 
    full_name: "", 
    roll_no: "", 
    class: "", 
    year: "", 
    phone: '', 
    email: '', 
    address: '', 
    aadhaar: '', 
    department: '', 
    section: '' 
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const navigate = useNavigate();

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    setError("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");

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
      alert("Student added successfully!");
      navigate("/teacher/dashboard");
    } catch (err) {
      console.error('Create student error (client):', err);
      const server = err.response?.data || {};
      const msg = server.message || server.detail || err.message || "Server error";
      setError("Failed to add student: " + msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <TeacherLayout>
      <div className="panel">
        <div className="panel-heading">
          <div>
            <div className="eyebrow">Add Student</div>
            <h2>Register New Student</h2>
            <p className="muted">Add a new student to your class.</p>
          </div>
        </div>

        <form onSubmit={handleSubmit} style={{ maxWidth: 760, display: 'grid', gap: 14, marginTop: 8 }}>
          {error && <div style={{ color: '#d32f2f', padding: '12px', backgroundColor: '#ffebee', borderRadius: '4px' }}>{error}</div>}
          
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            <label>Full Name
              <input 
                name="full_name" 
                value={form.full_name} 
                onChange={handleChange} 
                required 
              />
            </label>
            <label>Roll No
              <input 
                name="roll_no" 
                value={form.roll_no} 
                onChange={handleChange} 
                required 
              />
            </label>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            <label>Class
              <input 
                name="class" 
                value={form.class} 
                onChange={handleChange} 
              />
            </label>
            <label>Section
              <input 
                name="section" 
                value={form.section} 
                onChange={handleChange} 
              />
            </label>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            <label>Year
              <input 
                name="year" 
                value={form.year} 
                onChange={handleChange} 
              />
            </label>
            <label>Department
              <input 
                name="department" 
                value={form.department} 
                onChange={handleChange} 
              />
            </label>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            <label>Phone
              <input 
                name="phone" 
                value={form.phone} 
                onChange={handleChange} 
              />
            </label>
            <label>Email
              <input 
                name="email" 
                type="email" 
                value={form.email} 
                onChange={handleChange} 
              />
            </label>
          </div>

          <label>Address
            <input 
              name="address" 
              value={form.address} 
              onChange={handleChange} 
            />
          </label>

          <label>Aadhaar
            <input 
              name="aadhaar" 
              value={form.aadhaar} 
              onChange={handleChange} 
            />
          </label>

          <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
            <button type="submit" className="primary-button" disabled={loading}>
              {loading ? "Adding..." : "Add Student"}
            </button>
            <button type="button" className="quiet-button" onClick={() => navigate('/teacher/dashboard')}>
              Cancel
            </button>
          </div>
        </form>
      </div>
    </TeacherLayout>
  );
}

export default TeachersAddStudent;
