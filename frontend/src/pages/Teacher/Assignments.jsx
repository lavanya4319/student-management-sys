import React, { useEffect, useState } from "react";
import TeacherLayout from "../../layouts/TeacherLayout";
import api from "../../services/api";
import { useNavigate } from "react-router-dom";

function TeacherAssignments() {
  const [assignments, setAssignments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ 
    title: "", 
    description: "", 
    class_name: "", 
    subject: "", 
    due_date: "" 
  });
  const navigate = useNavigate();

  const loadAssignments = async () => {
    setLoading(true);
    setError("");
    try {
      const res = await api.get('/assignments');
      if (res.data?.success) {
        setAssignments(res.data.assignments);
      }
    } catch (err) {
      console.error('Failed to load assignments', err);
      setError("Failed to load assignments");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAssignments();
  }, []);

  const handleInputChange = (field) => (e) => {
    setForm((prev) => ({ ...prev, [field]: e.target.value }));
    setError("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!form.title.trim() || !form.description.trim() || !form.class_name.trim() || !form.subject.trim() || !form.due_date) {
      setError("All fields are required");
      return;
    }

    setSaving(true);
    setError("");
    
    try {
      await api.post('/assignments', form);
      setForm({ title: "", description: "", class_name: "", subject: "", due_date: "" });
      setShowForm(false);
      loadAssignments();
    } catch (err) {
      console.error('Failed to create assignment', err);
      setError(err.response?.data?.message || "Failed to create assignment");
    } finally {
      setSaving(false);
    }
  };

  return (
    <TeacherLayout>
      <div className="panel">
        <div className="panel-heading">
          <div>
            <p className="eyebrow">Assignment Management</p>
            <h2>Manage assignments</h2>
            <p className="muted">Create and manage assignments for your students.</p>
          </div>
          <button 
            className="primary-button" 
            onClick={() => setShowForm(!showForm)}
          >
            {showForm ? "Cancel" : "Create Assignment"}
          </button>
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

        {showForm && (
          <form onSubmit={handleSubmit} style={{ display: 'grid', gap: 14, marginBottom: 20 }}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
              <label>
                Title
                <input 
                  value={form.title}
                  onChange={handleInputChange('title')}
                  placeholder="Assignment title"
                  required
                />
              </label>
              <label>
                Subject
                <input 
                  value={form.subject}
                  onChange={handleInputChange('subject')}
                  placeholder="e.g., Mathematics, English"
                  required
                />
              </label>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
              <label>
                Class
                <input 
                  value={form.class_name}
                  onChange={handleInputChange('class_name')}
                  placeholder="e.g., Class 10 A"
                  required
                />
              </label>
              <label>
                Due Date
                <input 
                  type="date"
                  value={form.due_date}
                  onChange={handleInputChange('due_date')}
                  required
                />
              </label>
            </div>

            <label>
              Description
              <textarea 
                value={form.description}
                onChange={handleInputChange('description')}
                placeholder="Enter assignment description"
                rows={4}
                required
              />
            </label>

            <div style={{ display: 'flex', gap: 12 }}>
              <button type="submit" className="primary-button" disabled={saving}>
                {saving ? "Creating..." : "Create Assignment"}
              </button>
              <button 
                type="button" 
                className="quiet-button" 
                onClick={() => setShowForm(false)}
              >
                Cancel
              </button>
            </div>
          </form>
        )}
      </div>

      <div className="panel full-panel" style={{ marginTop: 20 }}>
        <div className="panel-heading">
          <div>
            <p className="eyebrow">All Assignments</p>
            <h2>Assignment list</h2>
          </div>
        </div>

        {loading ? (
          <div style={{ padding: '20px', textAlign: 'center', color: '#666' }}>
            Loading assignments...
          </div>
        ) : assignments.length === 0 ? (
          <div style={{ padding: '20px', textAlign: 'center', color: '#999' }}>
            No assignments yet. Create your first assignment!
          </div>
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Title</th>
                  <th>Subject</th>
                  <th>Class</th>
                  <th>Due Date</th>
                  <th>Created</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {assignments.map((assignment) => (
                  <tr key={assignment.id}>
                    <td>
                      <strong>{assignment.title}</strong>
                      <br />
                      <small style={{ color: '#999' }}>{assignment.description?.substring(0, 50)}...</small>
                    </td>
                    <td>{assignment.subject}</td>
                    <td>{assignment.class_name}</td>
                    <td>
                      {assignment.due_date 
                        ? new Date(assignment.due_date).toLocaleDateString() 
                        : 'N/A'
                      }
                    </td>
                    <td>
                      <small>{assignment.created_at 
                        ? new Date(assignment.created_at).toLocaleDateString() 
                        : 'N/A'
                      }</small>
                    </td>
                    <td>
                      <button 
                        className="row-action"
                        onClick={() => navigate(`/teacher/assignments/${assignment.id}`)}
                      >
                        View
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </TeacherLayout>
  );
}

export default TeacherAssignments;
