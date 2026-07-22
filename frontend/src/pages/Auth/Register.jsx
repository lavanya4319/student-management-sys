import { Link } from "react-router-dom";

function Register() {
  return (
    <div
      style={{
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        height: "100vh",
        background: "#f3f8ff",
      }}
    >
      <div
        style={{
          width: "450px",
          background: "#fff",
          padding: "30px",
          borderRadius: "12px",
          boxShadow: "0 0 15px rgba(0,0,0,0.2)",
          textAlign: "center",
        }}
      >
        <h1>Student Management System</h1>
        <h3>Create New Account</h3>

        <div style={{ marginTop: "20px" }}>
          <Link to="/register/student">
            <button style={{ width: "100%", marginBottom: "10px", padding: "12px" }}>
              👨‍🎓 Register as Student
            </button>
          </Link>

          <Link to="/register/teacher">
            <button style={{ width: "100%", marginBottom: "10px", padding: "12px" }}>
              👩‍🏫 Register as Teacher
            </button>
          </Link>

          <Link to="/register/parent">
            <button style={{ width: "100%", padding: "12px" }}>
              👨‍👩‍👧 Register as Parent
            </button>
          </Link>
        </div>

        <br />

        <Link to="/">
          Already have an account? Login
        </Link>
      </div>
    </div>
  );
}

export default Register;