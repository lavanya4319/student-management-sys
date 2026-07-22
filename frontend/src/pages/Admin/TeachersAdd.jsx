import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import AdminLayout from "../../layouts/AdminLayout";
import api from "../../services/api";

function TeachersAdd() {
  const [form, setForm] = useState({
    full_name: "",
    email: "",
    phone: "",
    gender: "",
    qualification: "",
    address: "",
    aadhaar: "",
    subject: "",
    experience: "",
  });
  const [saving, setSaving] = useState(false);
  const navigate = useNavigate();

  const handleChange = (e) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.full_name || !form.email || !form.subject) {
      alert("Please provide name, email, and department.");
      return;
    }

    try {
      setSaving(true);
      const payload = {
        full_name: form.full_name,
        email: form.email,
        phone: form.phone || null,
        gender: form.gender || null,
        qualification: form.qualification || null,
        address: form.address || null,
        aadhaar: form.aadhaar || null,
        subject: form.subject || null,
        experience: form.experience || null,
      };
      const res = await api.post("/teachers", payload);
      if (res.data?.success) {
        alert("Teacher created successfully.");
        navigate("/admin/teachers");
      } else {
        alert(res.data?.message || "Unable to create teacher.");
      }
    } catch (err) {
      console.error("Create teacher failed:", err);
      const msg = err.response?.data?.message || err.message || "Server error.";
      alert(msg);
    } finally {
      setSaving(false);
    }
  };

  return (
    <AdminLayout>
      <div className="panel">
        <div className="panel-heading">
          <div>
            <h2>Add Teacher</h2>
            <p className="muted">Create a new teacher account with department details.</p>
          </div>
        </div>

        <form onSubmit={handleSubmit} style={{ display: "grid", gap: 18, maxWidth: 720, marginTop: 14 }}>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14 }}>
            <label>
              Full name
              <input name="full_name" value={form.full_name} onChange={handleChange} required />
            </label>
            <label>
              Email
              <input name="email" type="email" value={form.email} onChange={handleChange} required />
            </label>
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14 }}>
            <label>
              Phone
              <input name="phone" value={form.phone} onChange={handleChange} />
            </label>
            <label>
              Gender
              <select name="gender" value={form.gender} onChange={handleChange}>
                <option value="">Select</option>
                <option value="male">Male</option>
                <option value="female">Female</option>
                <option value="other">Other</option>
              </select>
            </label>
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14 }}>
            <label>
              Qualification
              <input name="qualification" value={form.qualification} onChange={handleChange} />
            </label>
            <label>
              Department (Subject)
              <input name="subject" value={form.subject} onChange={handleChange} required />
            </label>
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14 }}>
            <label>
              Experience
              <input name="experience" value={form.experience} onChange={handleChange} />
            </label>
            <label>
              Aadhaar
              <input name="aadhaar" value={form.aadhaar} onChange={handleChange} />
            </label>
          </div>

          <label>
            Address
            <input name="address" value={form.address} onChange={handleChange} />
          </label>

          <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
            <button type="button" className="quiet-button" onClick={() => navigate("/admin/teachers")}>Cancel</button>
            <button type="submit" className="primary-button" disabled={saving}>{saving ? "Saving..." : "Save Teacher"}</button>
          </div>
        </form>
      </div>
    </AdminLayout>
  );
}

export default TeachersAdd;
