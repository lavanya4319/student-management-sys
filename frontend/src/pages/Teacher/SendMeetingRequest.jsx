import React, { useEffect, useState } from "react";
import TeacherLayout from "../../layouts/TeacherLayout";
import api from "../../services/api";

function TeacherSendMeetingRequest() {
  const [parents, setParents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [parentsLoading, setParentsLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const [form, setForm] = useState({
    parent_id: "",
    teacher_name: "",
    title: "",
    description: "",
    meeting_date: "",
    meeting_time: "",
    meeting_link: ""
  });

  const loadParents = async () => {
    setParentsLoading(true);
    try {
      const res = await api.get('/parents');
      if (res.data?.success) {
        setParents(res.data.parents);
      }
    } catch (err) {
      console.error('Failed to load parents', err);
      setError("Failed to load parents list");
    } finally {
      setParentsLoading(false);
      setLoading(false);
    }
  };

  useEffect(() => {
    loadParents();

    const handleFocus = () => {
      loadParents();
    };

    window.addEventListener('focus', handleFocus);
    return () => window.removeEventListener('focus', handleFocus);
  }, []);

  const handleInputChange = (field) => (e) => {
    setForm((prev) => ({ ...prev, [field]: e.target.value }));
    setError("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccessMessage("");

    if (!form.parent_id || !form.teacher_name.trim() || !form.title.trim() || !form.meeting_date || !form.meeting_time) {
      setError("Please fill in all required fields");
      return;
    }

    setSending(true);
    try {
      const res = await api.post('/parents/meeting-request', {
        parent_id: parseInt(form.parent_id),
        teacher_name: form.teacher_name,
        title: form.title,
        description: form.description,
        meeting_date: form.meeting_date,
        meeting_time: form.meeting_time,
        meeting_link: form.meeting_link || null
      });

      if (res.data?.success) {
        setSuccessMessage("Meeting request sent successfully!");
        setForm({
          parent_id: "",
          teacher_name: "",
          title: "",
          description: "",
          meeting_date: "",
          meeting_time: "",
          meeting_link: ""
        });
        setTimeout(() => setSuccessMessage(""), 3000);
      }
    } catch (err) {
      console.error('Failed to send meeting request', err);
      setError(err.response?.data?.message || "Failed to send meeting request");
    } finally {
      setSending(false);
    }
  };

  return (
    <TeacherLayout>
      <div className="panel">
        <div className="panel-heading">
          <div>
            <p className="eyebrow">Send Meeting Request</p>
            <h2>Schedule meeting with parent</h2>
            <p className="muted">Send a meeting request to a parent to discuss student progress.</p>
          </div>
        </div>

        {error && (
          <div style={{
            color: '#d32f2f',
            padding: '12px',
            backgroundColor: '#ffebee',
            borderRadius: '4px',
            marginBottom: '16px'
          }}>
            {error}
          </div>
        )}

        {successMessage && (
          <div style={{
            color: '#2e7d32',
            padding: '12px',
            backgroundColor: '#e8f5e9',
            borderRadius: '4px',
            marginBottom: '16px'
          }}>
            {successMessage}
          </div>
        )}

        <form onSubmit={handleSubmit} style={{ display: 'grid', gap: 14 }}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            <label>
              Select Parent *
              <select
                value={form.parent_id}
                onChange={handleInputChange('parent_id')}
                required
              >
                <option value="">-- Select Parent --</option>
                {parentsLoading ? (
                  <option>Loading parents...</option>
                ) : (
                  parents.map((parent) => (
                    <option key={parent.id} value={parent.id}>
                      {parent.full_name}
                    </option>
                  ))
                )}
              </select>
            </label>

            <label>
              Your Name *
              <input
                value={form.teacher_name}
                onChange={handleInputChange('teacher_name')}
                placeholder="Enter your name"
                required
              />
            </label>
          </div>

          <label>
            Meeting Title *
            <input
              value={form.title}
              onChange={handleInputChange('title')}
              placeholder="e.g., Student Progress Discussion"
              required
            />
          </label>

          <label>
            Description
            <textarea
              value={form.description}
              onChange={handleInputChange('description')}
              placeholder="Describe the purpose of the meeting"
              rows={3}
            />
          </label>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            <label>
              Meeting Date *
              <input
                type="date"
                value={form.meeting_date}
                onChange={handleInputChange('meeting_date')}
                required
              />
            </label>

            <label>
              Meeting Time *
              <input
                type="time"
                value={form.meeting_time}
                onChange={handleInputChange('meeting_time')}
                required
              />
            </label>
          </div>

          <label>
            Meeting Link (Optional)
            <input
              type="url"
              value={form.meeting_link}
              onChange={handleInputChange('meeting_link')}
              placeholder="e.g., https://meet.google.com/abc-def-ghi"
            />
          </label>

          <div style={{ display: 'flex', gap: 12 }}>
            <button type="submit" className="primary-button" disabled={sending || loading}>
              {sending ? "Sending..." : "Send Meeting Request"}
            </button>
          </div>
        </form>
      </div>

      <div className="panel" style={{ marginTop: 20 }}>
        <div className="panel-heading">
          <div>
            <p className="eyebrow">Tips</p>
            <h2>Best Practices</h2>
          </div>
        </div>
        <div style={{ display: 'grid', gap: 12 }}>
          <p><strong>📌 Be Clear:</strong> Use a descriptive title and include details about the meeting purpose.</p>
          <p><strong>📅 Plan Ahead:</strong> Schedule meetings at least a few days in advance when possible.</p>
          <p><strong>🔗 Provide Link:</strong> If this is a virtual meeting, include the meeting link (Google Meet, Zoom, etc.).</p>
          <p><strong>⏰ Reasonable Time:</strong> Choose meeting times that work for working parents (mornings/evenings).</p>
          <p><strong>✓ Confirmation:</strong> Parents will receive the request and can accept or decline.</p>
        </div>
      </div>
    </TeacherLayout>
  );
}

export default TeacherSendMeetingRequest;
