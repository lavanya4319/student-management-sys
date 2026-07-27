import { NavLink, useNavigate } from "react-router-dom";

function Sidebar() {
  const navigate = useNavigate();

  const handleLogout = () => {
    try {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
    } catch (e) {}
    navigate('/');
  };

  return (
    <aside className="sidebar">
      <div className="brand">
        <div className="brand-symbol">S</div>
        <div>
          <div>SMS</div>
          <div style={{ fontSize: 12, color: "#bcd9d2" }}>School ERP</div>
        </div>
      </div>

      <div className="sidebar-group">
        <div className="sidebar-heading">Main</div>
        <NavLink onClick={() => navigate('/admin/dashboard')} className={({isActive}) => isActive ? 'nav-item active' : 'nav-item'} to="/admin/dashboard"><span className="nav-icon">🏠</span>Dashboard</NavLink>
      </div>

      <div className="sidebar-group">
        <div className="sidebar-heading">Academic Management</div>
        <NavLink onClick={() => navigate('/admin/students')} className={({isActive}) => isActive ? 'nav-item active' : 'nav-item'} to="/admin/students"><span className="nav-icon">🎓</span>Students</NavLink>
        <NavLink onClick={() => navigate('/admin/teachers')} className={({isActive}) => isActive ? 'nav-item active' : 'nav-item'} to="/admin/teachers"><span className="nav-icon">👩‍🏫</span>Teachers</NavLink>
        <NavLink onClick={() => navigate('/admin/attendance')} className={({isActive}) => isActive ? 'nav-item active' : 'nav-item'} to="/admin/attendance"><span className="nav-icon">🗓️</span>Attendance</NavLink>
        <NavLink onClick={() => navigate('/admin/assignments')} className={({isActive}) => isActive ? 'nav-item active' : 'nav-item'} to="/admin/assignments"><span className="nav-icon">📝</span>Assignments</NavLink>
        <NavLink onClick={() => navigate('/admin/notifications')} className={({isActive}) => isActive ? 'nav-item active' : 'nav-item'} to="/admin/notifications"><span className="nav-icon">🔔</span>Notifications</NavLink>
      </div>

      <div className="sidebar-group">
        <div className="sidebar-heading">User Management</div>
        <NavLink onClick={() => navigate('/admin/parents')} className={({isActive}) => isActive ? 'nav-item active' : 'nav-item'} to="/admin/parents"><span className="nav-icon">👨‍👩‍👧‍👦</span>Parents</NavLink>
        <NavLink onClick={() => navigate('/admin/teachers')} className={({isActive}) => isActive ? 'nav-item active' : 'nav-item'} to="/admin/teachers"><span className="nav-icon">➕</span>Add Teacher</NavLink>
        <NavLink onClick={() => navigate('/admin/students/add')} className={({isActive}) => isActive ? 'nav-item active' : 'nav-item'} to="/admin/students/add"><span className="nav-icon">➕</span>Add Student</NavLink>
      </div>

      <div className="sidebar-group">
        <div className="sidebar-heading">Reports & Analytics</div>
        <NavLink onClick={() => navigate('/admin/placements')} className={({isActive}) => isActive ? 'nav-item active' : 'nav-item'} to="/admin/placements"><span className="nav-icon">💼</span>Placements</NavLink>
      </div>

      <div className="sidebar-bottom">
        <div className="help-card">
          <strong>Need help?</strong>
          <p>Contact admin or check docs.</p>
          <button className="logout" onClick={handleLogout}>Logout</button>
        </div>
      </div>
    </aside>
  );
}

export default Sidebar;