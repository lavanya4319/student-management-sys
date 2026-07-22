import { useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../../services/api";

function TeacherRegister() {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({ full_name: "", email: "", password: "", subject: "", phone: "" });

  const handleChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value });

  const handleRegister = async (e) => {
    e.preventDefault();
    try {
      await api.post("/auth/register", { full_name: formData.full_name, email: formData.email, password: formData.password, role: 'teacher' });
      alert('Teacher Registered Successfully!');
      navigate('/');
    } catch (err) {
      alert(err.response?.data?.message || 'Registration Failed');
    }
  };

  return (
    <div style={{ padding: "40px", maxWidth: "500px", margin: "auto" }}>
      <h2>Teacher Registration</h2>
      <form onSubmit={handleRegister}>
        <input name="full_name" placeholder="Full Name" onChange={handleChange} required /><br /><br />
        <input name="email" type="email" placeholder="Email" onChange={handleChange} required /><br /><br />
        <input name="password" type="password" placeholder="Password" onChange={handleChange} required /><br /><br />
        <input name="subject" placeholder="Subject" onChange={handleChange} /><br /><br />
        <input name="phone" placeholder="Phone" onChange={handleChange} /><br /><br />
        <button type="submit">Register</button>
      </form>
    </div>
  );
}

export default TeacherRegister;
