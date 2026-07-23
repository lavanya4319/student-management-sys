import { useNavigate } from "react-router-dom";

function Header() {
  const navigate = useNavigate();

  let name = "Guest";
  let role = null;

  try {
    const raw = localStorage.getItem("user");
    if (raw) {
      const u = JSON.parse(raw);
      name = u.full_name || u.name || "User";
      role = u.role || null;
    }
  } catch (e) {}

  const initials = (name || "").split(" ").map(s => s[0]).join("").slice(0,2).toUpperCase();

  const handleLogout = () => {
    try {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
    } catch (e) {}
    navigate('/');
  };

  return (
    <header className="topbar">
      <div className="breadcrumb">
        <div className="eyebrow">Student Management System</div>
      </div>

      <div className="top-actions">
        <div className="profile">
          <div className="avatar">{initials || 'U'}</div>
          <div>
            <strong>{name}</strong>
            <small>{role ? role.charAt(0).toUpperCase() + role.slice(1) : 'Guest'}</small>
          </div>
        </div>
        <div style={{ marginLeft: 12 }}>
          <button className="header-logout" onClick={handleLogout}>Logout</button>
        </div>
      </div>
    </header>
  );
}

export default Header;