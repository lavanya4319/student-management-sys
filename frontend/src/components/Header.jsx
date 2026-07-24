import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import notificationsApi from "../services/notificationsApi";

function Header() {
  const navigate = useNavigate();
  const [notifications, setNotifications] = useState([]);
  const [showNotifications, setShowNotifications] = useState(false);
  const [loadingNotifications, setLoadingNotifications] = useState(false);
  const [notifError, setNotifError] = useState(null);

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

  const loadNotifications = async () => {
    setNotifError(null);
    setLoadingNotifications(true);
    try {
      const res = await notificationsApi.getNotifications();
      setNotifications(res.data.notifications || []);
    } catch (err) {
      setNotifError(err.response?.data?.message || 'Unable to load notifications');
    } finally {
      setLoadingNotifications(false);
    }
  };

  useEffect(() => {
    loadNotifications();
    const interval = setInterval(loadNotifications, 30000);
    return () => clearInterval(interval);
  }, []);

  const unreadCount = notifications.filter((note) => !note.read).length;

  return (
    <header className="topbar">
      <div className="breadcrumb">
        <div className="eyebrow">Student Management System</div>
      </div>

      <div className="top-actions">
        <button
          type="button"
          className="icon-button notification-toggle"
          onClick={() => {
            setShowNotifications((prev) => !prev);
            if (!showNotifications) {
              loadNotifications();
            }
          }}
          aria-label="Open notifications"
        >
          🔔
          {unreadCount > 0 && <span className="notification-dot" />}
        </button>

        {showNotifications && (
          <div className="notification-dropdown">
            <div className="notification-dropdown-header">
              <strong>Notifications</strong>
              <button type="button" className="text-button" onClick={() => setShowNotifications(false)}>
                Close
              </button>
            </div>
            {loadingNotifications ? (
              <div className="notification-dropdown-loading">Loading notifications...</div>
            ) : notifError ? (
              <div className="notification-dropdown-error">{notifError}</div>
            ) : notifications.length ? (
              <div className="notification-list">
                {notifications.slice(0, 6).map((note) => (
                  <div className="notification-card" key={note.id}>
                    <div className="notification-card-title">{note.title}</div>
                    <div className="notification-card-message">{note.message}</div>
                    <div className="notification-card-meta">
                      <span>{note.target_role === 'all' ? 'Everyone' : note.target_role}</span>
                      <span>{new Date(note.created_at).toLocaleString()}</span>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="notification-dropdown-empty">No notifications yet.</div>
            )}
          </div>
        )}

        <div className="profile">
          <div className="avatar">{initials || 'U'}</div>
          <div>
            <strong>{name}</strong>
            <small>{role ? role.charAt(0).toUpperCase() + role.slice(1) : 'Guest'}</small>
          </div>
        </div>
        <button className="header-logout" onClick={handleLogout}>Logout</button>
      </div>
    </header>
  );
}

export default Header;