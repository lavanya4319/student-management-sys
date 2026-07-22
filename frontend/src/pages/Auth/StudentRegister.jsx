import { useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../../services/api";

function StudentRegister() {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    full_name: "",
    email: "",
    password: "",
    roll_number: "",
    department: "",
    year: "",
    section: "",
    phone: "",
  });

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleRegister = async (e) => {
    e.preventDefault();

    try {
      await api.post("/auth/register", {
        full_name: formData.full_name,
        email: formData.email,
        password: formData.password,
        role: "student",
      });

      alert("Student Registered Successfully!");
      navigate("/");
    } catch (err) {
      alert(err.response?.data?.message || "Registration Failed");
    }
  };

  return (
    <div style={{ padding: "40px", maxWidth: "500px", margin: "auto" }}>
      <h2>Student Registration</h2>

      <form onSubmit={handleRegister}>
        <input
          type="text"
          name="full_name"
          placeholder="Full Name"
          onChange={handleChange}
          required
        /><br /><br />

        <input
          type="email"
          name="email"
          placeholder="Email"
          onChange={handleChange}
          required
        /><br /><br />

        <input
          type="password"
          name="password"
          placeholder="Password"
          onChange={handleChange}
          required
        /><br /><br />

        <input
          type="text"
          name="roll_number"
          placeholder="Roll Number"
          onChange={handleChange}
        /><br /><br />

        <input
          type="text"
          name="department"
          placeholder="Department"
          onChange={handleChange}
        /><br /><br />

        <input
          type="number"
          name="year"
          placeholder="Year"
          onChange={handleChange}
        /><br /><br />

        <input
          type="text"
          name="section"
          placeholder="Section"
          onChange={handleChange}
        /><br /><br />

        <input
          type="text"
          name="phone"
          placeholder="Phone Number"
          onChange={handleChange}
        /><br /><br />

        <button type="submit">Register</button>
      </form>
    </div>
  );
}

export default StudentRegister;