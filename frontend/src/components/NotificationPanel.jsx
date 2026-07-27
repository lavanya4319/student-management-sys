import React, { useEffect, useState } from "react";
import notificationsApi from "../services/notificationsApi";

function NotificationPanel({
  title = "Notifications",
  description = "View recent notification activity.",
  sendOptions = [],
  defaultTarget = "all",
  showSend = false,
}) {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [targetRole, setTargetRole] = useState(defaultTarget);
  const [notifTitle, setNotifTitle] = useState("");
  const [message, setMessage] = useState("");

  const loadNotifications = async () => {
    setLoading(true);
    try {
      const res = await notificationsApi.getNotifications();
      setNotifications(res.data.notifications || []);
    } catch (err) {
      console.error(err);
      alert(err.response?.data?.message || "Unable to load notifications");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadNotifications();
  }, []);

  const handleSend = async () => {
    if (!notifTitle.trim() || !message.trim()) {
      alert("Please enter a title and message.");
      return;
    }

    setSending(true);
    try {
      const payload = {
        title: notifTitle.trim(),
        message: message.trim(),
      };
      if (targetRole) {
        payload.target_role = targetRole;
      }
      await notificationsApi.createNotification(payload);
      setNotifTitle("");
      setMessage("");
      loadNotifications();
      alert("Notification sent successfully.");
    } catch (err) {
      console.error(err);
      alert(err.response?.data?.message || "Failed to send notification");
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="panel">
      <div className="panel-heading">
        <div>
          <h2>{title}</h2>
          <p>{description}</p>
        </div>
      </div>

      {showSend && (
        <div className="notification-form">
          {sendOptions.length > 0 && (
            <div className="notification-form-row">
              <label>Recipient group</label>
              <div className="notification-buttons">
                {sendOptions.map((option) => (
                  <button
                    key={option.value}
                    type="button"
                    className={`notification-button ${targetRole === option.value ? "active" : ""}`}
                    onClick={() => setTargetRole(option.value)}
                  >
                    {option.label}
                  </button>
                ))}
              </div>
            </div>
          )}

          <div className="notification-form-row">
            <label>Notification title</label>
            <input
              value={notifTitle}
              onChange={(e) => setNotifTitle(e.target.value)}
              placeholder="Enter title"
            />
          </div>

          <div className="notification-form-row">
            <label>Message</label>
            <textarea
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Enter your message"
              rows={4}
            />
          </div>

          <button type="button" className="primary-button" onClick={handleSend} disabled={sending}>
            {sending ? "Sending..." : "Send Notification"}
          </button>
        </div>
      )}

      <div className="notification-list-panel" style={{ marginTop: showSend ? 28 : 0 }}>
        <div className="panel-heading">
          <h3>Recent Notifications</h3>
        </div>
        {loading ? (
          <p>Loading notifications...</p>
        ) : notifications.length ? (
          <div className="notification-list">
            {notifications.map((note) => (
              <div className="notification-card" key={note.id}>
                <div style={{ display: "flex", justifyContent: "space-between", gap: 14, flexWrap: "wrap" }}>
                  <div>
                    <strong>{note.title}</strong>
                    <p>{note.message}</p>
                  </div>
                  <div style={{ textAlign: "right", minWidth: 140 }}>
                    <small>To: {note.target_role === "all" ? "Everyone" : note.target_role}</small>
                    <br />
                    <small>From: {note.sender_role || "System"}</small>
                    <br />
                    <small>{new Date(note.created_at).toLocaleString()}</small>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <p>No notifications have been sent yet.</p>
        )}
      </div>
    </div>
  );
}

export default NotificationPanel;
