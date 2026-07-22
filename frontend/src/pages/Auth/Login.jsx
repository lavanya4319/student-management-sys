import { useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../../services/api";

function Login() {
  const navigate = useNavigate();

  const [email, setEmail] = useState("admin@gmail.com");
  const [password, setPassword] = useState("admin123");
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const res = await api.post("/auth/login", {
        email,
        password,
      });

      const normalizedRole = String(res.data.user.role || "").toLowerCase();
      const user = { ...res.data.user, role: normalizedRole };
      localStorage.setItem("token", res.data.token);
      localStorage.setItem("user", JSON.stringify(user));

      switch (normalizedRole) {
        case "admin":
          navigate("/admin/dashboard");
          break;

        case "teacher":
          navigate("/teacher/dashboard");
          break;

        case "student":
          navigate("/student/dashboard");
          break;

        case "parent":
          navigate("/parent/dashboard");
          break;

        default:
          navigate("/home");
      }
    } catch (err) {
      console.error(err);
      alert(err.response?.data?.message || "Login Failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-page centered">
      <div className="login-layout">
        <div className="login-welcome">
          <div className="login-brand">
            <span className="brand-symbol">S</span>
            <span>Student Management System</span>
          </div>
          <h1>Run your school operations with <em>clarity</em>.</h1>
          <p>Secure login, role-based dashboards, attendance, notifications, and student records in one place.</p>
        </div>

        <div className="login-card">
          <h2>Welcome back</h2>
          <p className="login-muted">Sign in with your school account</p>
          <form onSubmit={handleLogin}>
            <label>
              Email
              <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
            </label>
            <label>
              Password
              <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required />
            </label>
            <button type="submit" className="primary-button" disabled={loading}>
              {loading ? "Signing in..." : "Login"}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}

export default Login;