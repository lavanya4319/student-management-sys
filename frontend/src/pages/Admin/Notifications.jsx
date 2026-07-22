import React, { useEffect, useState } from "react";
import AdminLayout from "../../layouts/AdminLayout";
import notificationsApi from "../../services/notificationsApi";

const sendTargets = [
  { value: "student", label: "Students" },
  { value: "teacher", label: "Teachers" },
  { value: "parent", label: "Parents" },
  { value: "all", label: "Everyone" },
];

function Notifications() {
  const [title, setTitle] = useState("");
  const [message, setMessage] = useState("");
  const [targetRole, setTargetRole] = useState("student");
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);

  const loadNotifications = async () => {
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

  const handleSend = async (e) => {
    e.preventDefault();
    if (!title.trim() || !message.trim()) {
      alert("Please enter a title and message.");
      return;
    }

    setSending(true);
    try {
      await notificationsApi.createNotification({
        title: title.trim(),
        message: message.trim(),
        target_role: targetRole,
      });
      setTitle("");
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
    <AdminLayout>
      <div className="panel">
        <div className="panel-heading">
          <div>
            <h1>Notifications</h1>
            <p>Send notifications to students, teachers, parents, or everyone.</p>
          </div>
        </div>

        <div className="notification-form">
          <div className="notification-form-row">
            <label>Recipient group</label>
            <div className="notification-buttons">
              {sendTargets.map((target) => (
                <button
                  key={target.value}
                  type="button"
                  className={`notification-button ${targetRole === target.value ? "active" : ""}`}
                  onClick={() => setTargetRole(target.value)}
                >
                  {target.label}
                </button>
              ))}
            </div>
          </div>

          <div className="notification-form-row">
            <label>Notification title</label>
            <input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Enter title"
            />
          </div>

          <div className="notification-form-row">
            <label>Message</label>
            <textarea
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Enter your message"
              rows={5}
            />
          </div>

          <button type="button" className="primary-button" onClick={handleSend} disabled={sending}>
            {sending ? "Sending..." : "Send Notification"}
          </button>
        </div>

        <div className="notification-list-panel">
          <div className="panel-heading" style={{ marginTop: 28 }}>
            <h2>Recent Notifications</h2>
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
    </AdminLayout>
  );
}

export default Notifications;
