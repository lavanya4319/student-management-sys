import { useEffect, useState } from "react";
import ParentLayout from "../../layouts/ParentLayout";
import api from "../../services/api";

function ParentMeetingRequests() {
  const [meetingRequests, setMeetingRequests] = useState([]);
  const [teachers, setTeachers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const [updatingId, setUpdatingId] = useState(null);
  const [form, setForm] = useState({
    teacher_id: "",
    title: "",
    description: "",
    meeting_date: "",
    meeting_time: "",
    meeting_link: ""
  });

  const loadMeetingRequests = async () => {
    setLoading(true);
    setError("");
    try {
      const res = await api.get('/parents/meeting-requests');
      if (res.data?.success) {
        setMeetingRequests(res.data.meetingRequests);
      }
    } catch (err) {
      console.error('Failed to load meeting requests', err);
      setError("Failed to load meeting requests");
    } finally {
      setLoading(false);
    }
  };

  const loadTeachers = async () => {
    try {
      const res = await api.get('/teachers');
      if (res.data?.success) {
        setTeachers(res.data.teachers);
      }
    } catch (err) {
      console.error('Failed to load teachers', err);
      setError("Failed to load teachers list");
    }
  };

  useEffect(() => {
    const loadData = async () => {
      await Promise.all([loadMeetingRequests(), loadTeachers()]);
    };

    loadData();
  }, []);

  const handleInputChange = (field) => (e) => {
    setForm((prev) => ({ ...prev, [field]: e.target.value }));
    setError("");
    setSuccessMessage("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccessMessage("");

    if (!form.teacher_id || !form.title.trim() || !form.meeting_date || !form.meeting_time) {
      setError("Please fill in all required fields.");
      return;
    }

    setSending(true);
    try {
      const res = await api.post('/parents/meeting-request', {
        teacher_id: parseInt(form.teacher_id, 10),
        title: form.title,
        description: form.description,
        meeting_date: form.meeting_date,
        meeting_time: form.meeting_time,
        meeting_link: form.meeting_link || null
      });

      if (res.data?.success) {
        setSuccessMessage("Meeting request sent to the teacher!");
        setForm({
          teacher_id: "",
          title: "",
          description: "",
          meeting_date: "",
          meeting_time: "",
          meeting_link: ""
        });
        loadMeetingRequests();
      } else {
        setError(res.data?.message || "Failed to send meeting request.");
      }
    } catch (err) {
      console.error('Failed to send meeting request', err);
      setError(err.response?.data?.message || "Failed to send meeting request.");
    } finally {
      setSending(false);
    }
  };

  const handleStatusUpdate = async (id, status) => {
    setUpdatingId(id);
    try {
      const res = await api.put('/parents/meeting-request/status', { id, status });
      if (res.data?.success) {
        loadMeetingRequests();
      } else {
        setError(res.data?.message || "Failed to update meeting request");
      }
    } catch (err) {
      console.error('Failed to update meeting request', err);
      setError(err.response?.data?.message || "Failed to update meeting request");
    } finally {
      setUpdatingId(null);
    }
  };

  const getStatusBadge = (status) => {
    const badges = {
      pending: { color: '#ff6f00', label: 'Pending' },
      accepted: { color: '#2e7d32', label: 'Accepted' },
      declined: { color: '#d32f2f', label: 'Declined' },
      cancelled: { color: '#616161', label: 'Cancelled' },
    };
    const badge = badges[status] || badges.pending;
    return <span style={{ color: badge.color, fontWeight: 'bold' }}>{badge.label}</span>;
  };

  const isPastDate = (dateStr, timeStr) => {
    const meetingDateTime = new Date(`${dateStr}T${timeStr}`);
    return meetingDateTime < new Date();
  };

  return (
    <ParentLayout>
      <div className="panel">
        <div className="panel-heading">
          <div>
            <p className="eyebrow">Meeting Requests</p>
            <h2>Request a Teacher Meeting</h2>
            <p className="muted">Send a meeting request to your child’s teacher and track responses here.</p>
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

        <form onSubmit={handleSubmit} style={{ display: 'grid', gap: 14, marginTop: 10 }}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            <label>
              Select Teacher *
              <select value={form.teacher_id} onChange={handleInputChange('teacher_id')} required>
                <option value="">-- Select Teacher --</option>
                {teachers.map((teacher) => (
                  <option key={teacher.user_id ?? teacher.id} value={teacher.user_id ?? teacher.id}>
                    {teacher.full_name} {teacher.subject ? `(${teacher.subject})` : ''}
                  </option>
                ))}
              </select>
            </label>

            <label>
              Meeting Title *
              <input
                value={form.title}
                onChange={handleInputChange('title')}
                placeholder="e.g., Discuss student progress"
                required
              />
            </label>
          </div>

          <label>
            Description
            <textarea
              value={form.description}
              onChange={handleInputChange('description')}
              placeholder="Add details about the meeting request"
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

          <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
            <button type="submit" className="primary-button" disabled={sending || loading}>
              {sending ? "Sending..." : "Send Meeting Request"}
            </button>
          </div>
        </form>
      </div>

      <div className="panel full-panel" style={{ marginTop: 20 }}>
        <div className="panel-heading">
          <div>
            <p className="eyebrow">All Requests</p>
            <h2>Total: {meetingRequests.length}</h2>
          </div>
        </div>

        {loading ? (
          <div style={{ padding: '20px', textAlign: 'center', color: '#666' }}>
            Loading meeting requests...
          </div>
        ) : meetingRequests.length === 0 ? (
          <div style={{ padding: '20px', textAlign: 'center', color: '#999' }}>
            No meeting requests at this time.
          </div>
        ) : (
          <div style={{ display: 'grid', gap: 16 }}>
            {meetingRequests.map((request) => {
              const isPast = isPastDate(request.meeting_date, request.meeting_time);
              return (
                <div
                  key={request.id}
                  style={{
                    border: '1px solid #ddd',
                    borderRadius: '8px',
                    padding: '16px',
                    backgroundColor: isPast ? '#fafafa' : '#fff'
                  }}
                >
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr auto', gap: 16, marginBottom: 12 }}>
                    <div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 8 }}>
                        <strong style={{ fontSize: '16px' }}>{request.title}</strong>
                        {getStatusBadge(request.status)}
                      </div>
                      <p style={{ color: '#666', margin: '4px 0' }}>
                        <strong>With:</strong> {request.teacher_name}
                      </p>
                      {request.description && (
                        <p style={{ color: '#666', margin: '4px 0' }}>
                          <strong>Description:</strong> {request.description}
                        </p>
                      )}
                      <p style={{ color: '#666', margin: '4px 0' }}>
                        <strong>Date:</strong> {new Date(request.meeting_date).toLocaleDateString()}
                      </p>
                      <p style={{ color: '#666', margin: '4px 0' }}>
                        <strong>Time:</strong> {request.meeting_time}
                      </p>
                      {request.meeting_link && (
                        <p style={{ color: '#666', margin: '4px 0' }}>
                          <strong>Meeting Link:</strong>{' '}
                          <a href={request.meeting_link} target="_blank" rel="noopener noreferrer" style={{ color: '#1976d2' }}>
                            Join Meeting
                          </a>
                        </p>
                      )}
                      {isPast && (
                        <p style={{ color: '#f57f17', fontStyle: 'italic', margin: '8px 0 0 0' }}>
                          ⚠️ This meeting date has passed
                        </p>
                      )}
                    </div>
                  </div>

                  {request.status === 'pending' && !isPast && (
                    <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                      <button
                        className="primary-button"
                        onClick={() => handleStatusUpdate(request.id, 'accepted')}
                        disabled={updatingId === request.id}
                        style={{ padding: '8px 16px' }}
                      >
                        {updatingId === request.id ? 'Updating...' : 'Accept'}
                      </button>
                      <button
                        className="quiet-button"
                        onClick={() => handleStatusUpdate(request.id, 'declined')}
                        disabled={updatingId === request.id}
                        style={{ padding: '8px 16px' }}
                      >
                        {updatingId === request.id ? 'Updating...' : 'Decline'}
                      </button>
                    </div>
                  )}

                  {request.status !== 'pending' && (
                    <p style={{ color: '#666', fontStyle: 'italic', marginTop: 8 }}>
                      ✓ You have {request.status} this meeting request
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>

      <div className="panel" style={{ marginTop: 20 }}>
        <div className="panel-heading">
          <div>
            <p className="eyebrow">How it works</p>
            <h2>Meeting Request Guide</h2>
          </div>
        </div>
        <div style={{ display: 'grid', gap: 12 }}>
          <p><strong>📧 New Request:</strong> When a teacher sends you a meeting request, it will appear here with "Pending" status.</p>
          <p><strong>📤 Sent Request:</strong> When you send a request, the teacher will receive it and you can track its status here.</p>
          <p><strong>✓ Accept:</strong> Click "Accept" to confirm you will attend the meeting.</p>
          <p><strong>✗ Decline:</strong> Click "Decline" if you cannot attend. Consider reaching out to reschedule.</p>
          <p><strong>🔗 Meeting Link:</strong> If provided, the link will be available to join the meeting directly.</p>
        </div>
      </div>
    </ParentLayout>
  );
}

export default ParentMeetingRequests;
