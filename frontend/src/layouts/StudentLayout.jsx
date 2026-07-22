import Header from "../components/Header";
import { NavLink, useNavigate } from "react-router-dom";

function StudentLayout({ children }) {
  const navigate = useNavigate();
  return (
    <div className="role-shell student-shell">
      <Header />
      <div className="student-shell-main">
        <aside className="student-sidebar">
          <div className="student-profile-card">
            <div className="student-avatar">S</div>
            <div>
              <div className="student-name">Student One</div>
              <div className="student-role">Student</div>
            </div>
          </div>

          <nav className="student-nav">
            <div className="student-nav-group">
              <div className="student-nav-heading">Main</div>
              <NavLink onClick={() => navigate('/student/dashboard')} className={({isActive}) => isActive ? 'student-nav-item active' : 'student-nav-item'} to="/student/dashboard">Dashboard</NavLink>
              <NavLink onClick={() => navigate('/student/profile')} className={({isActive}) => isActive ? 'student-nav-item active' : 'student-nav-item'} to="/student/profile">Profile</NavLink>
            </div>

            <div className="student-nav-group">
              <div className="student-nav-heading">Academic</div>
              <NavLink onClick={() => navigate('/student/dashboard')} className={({isActive}) => isActive ? 'student-nav-item active' : 'student-nav-item'} to="/student/dashboard">View Attendance</NavLink>
              <NavLink onClick={() => navigate('/student/dashboard')} className={({isActive}) => isActive ? 'student-nav-item active' : 'student-nav-item'} to="/student/dashboard">View Results</NavLink>
            </div>

            <div className="student-nav-group">
              <div className="student-nav-heading">Library & Resources</div>
              <NavLink onClick={() => navigate('/student/dashboard')} className={({isActive}) => isActive ? 'student-nav-item active' : 'student-nav-item'} to="/student/dashboard">Library Books</NavLink>
            </div>

            <div className="student-nav-group">
              <div className="student-nav-heading">Communication</div>
              <NavLink onClick={() => navigate('/student/dashboard')} className={({isActive}) => isActive ? 'student-nav-item active' : 'student-nav-item'} to="/student/dashboard">Notifications</NavLink>
              <NavLink onClick={() => navigate('/student/dashboard')} className={({isActive}) => isActive ? 'student-nav-item active' : 'student-nav-item'} to="/student/dashboard">Apply for Leave</NavLink>
              <NavLink onClick={() => navigate('/student/dashboard')} className={({isActive}) => isActive ? 'student-nav-item active' : 'student-nav-item'} to="/student/dashboard">Feedback</NavLink>
            </div>
          </nav>
        </aside>

        <main className="student-content">
          <div className="student-welcome-banner">
            <div>
              <div className="eyebrow">Student Homepage</div>
              <h1>Welcome back, Student</h1>
              <div className="student-breadcrumb">Home</div>
            </div>
          </div>
          {children}
        </main>
      </div>
    </div>
  );
}

export default StudentLayout;
