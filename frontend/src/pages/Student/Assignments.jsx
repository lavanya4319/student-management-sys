import React, { useEffect, useState } from "react";
import StudentLayout from "../../layouts/StudentLayout";
import api from "../../services/api";

function StudentAssignments() {
  const [assignments, setAssignments] = useState([]);
  const [filteredAssignments, setFilteredAssignments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [filterSubject, setFilterSubject] = useState("");
  const [filterClass, setFilterClass] = useState("");

  const loadAssignments = async () => {
    setLoading(true);
    setError("");
    try {
      const res = await api.get('/assignments');
      if (res.data?.success) {
        setAssignments(res.data.assignments);
        setFilteredAssignments(res.data.assignments);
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

  useEffect(() => {
    let filtered = assignments;

    if (filterSubject) {
      filtered = filtered.filter(a => a.subject.toLowerCase().includes(filterSubject.toLowerCase()));
    }

    if (filterClass) {
      filtered = filtered.filter(a => a.class_name.toLowerCase().includes(filterClass.toLowerCase()));
    }

    setFilteredAssignments(filtered);
  }, [filterSubject, filterClass, assignments]);

  const getDaysUntilDue = (dueDate) => {
    const due = new Date(dueDate);
    const today = new Date();
    const diff = Math.ceil((due - today) / (1000 * 60 * 60 * 24));
    return diff;
  };

  const getStatusBadge = (dueDate) => {
    const days = getDaysUntilDue(dueDate);
    if (days < 0) {
      return <span style={{ color: '#d32f2f', fontWeight: 'bold' }}>Overdue</span>;
    } else if (days === 0) {
      return <span style={{ color: '#f57f17', fontWeight: 'bold' }}>Due Today</span>;
    } else if (days <= 3) {
      return <span style={{ color: '#ff6f00', fontWeight: 'bold' }}>Due Soon</span>;
    } else {
      return <span style={{ color: '#2e7d32', fontWeight: 'bold' }}>On Track</span>;
    }
  };

  const subjects = [...new Set(assignments.map(a => a.subject))];
  const classes = [...new Set(assignments.map(a => a.class_name))];

  return (
    <StudentLayout>
      <div className="panel">
        <div className="panel-heading">
          <div>
            <p className="eyebrow">My Assignments</p>
            <h2>View all assignments</h2>
            <p className="muted">Check your assignments and due dates.</p>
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

        <div style={{ 
          display: 'grid', 
          gridTemplateColumns: '1fr 1fr', 
          gap: 12, 
          marginBottom: 20 
        }}>
          <label>
            Filter by Subject
            <select value={filterSubject} onChange={(e) => setFilterSubject(e.target.value)}>
              <option value="">All Subjects</option>
              {subjects.map(s => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
          </label>
          <label>
            Filter by Class
            <select value={filterClass} onChange={(e) => setFilterClass(e.target.value)}>
              <option value="">All Classes</option>
              {classes.map(c => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </label>
        </div>
      </div>

      <div className="panel full-panel" style={{ marginTop: 20 }}>
        <div className="panel-heading">
          <div>
            <p className="eyebrow">Assignment List</p>
            <h2>Total: {filteredAssignments.length}</h2>
          </div>
        </div>

        {loading ? (
          <div style={{ padding: '20px', textAlign: 'center', color: '#666' }}>
            Loading assignments...
          </div>
        ) : filteredAssignments.length === 0 ? (
          <div style={{ padding: '20px', textAlign: 'center', color: '#999' }}>
            No assignments found.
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
                  <th>Status</th>
                  <th>Days Left</th>
                </tr>
              </thead>
              <tbody>
                {filteredAssignments.map((assignment) => {
                  const daysLeft = getDaysUntilDue(assignment.due_date);
                  return (
                    <tr key={assignment.id}>
                      <td>
                        <strong>{assignment.title}</strong>
                        <br />
                        <small style={{ color: '#999' }}>
                          {assignment.description?.substring(0, 50)}
                          {assignment.description?.length > 50 ? '...' : ''}
                        </small>
                      </td>
                      <td>{assignment.subject}</td>
                      <td>{assignment.class_name}</td>
                      <td>
                        {assignment.due_date 
                          ? new Date(assignment.due_date).toLocaleDateString() 
                          : 'N/A'
                        }
                      </td>
                      <td>{getStatusBadge(assignment.due_date)}</td>
                      <td>
                        <strong>
                          {daysLeft < 0 
                            ? `${Math.abs(daysLeft)} days ago` 
                            : `${daysLeft} days`
                          }
                        </strong>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <div className="panel" style={{ marginTop: 20 }}>
        <div className="panel-heading">
          <div>
            <p className="eyebrow">Tips</p>
            <h2>Stay on track</h2>
          </div>
        </div>
        <div style={{ display: 'grid', gap: 12 }}>
          <p><strong>📌 Overdue:</strong> Assignments that are past their due date. Please complete them ASAP.</p>
          <p><strong>⏰ Due Soon:</strong> Assignments due within the next 3 days. Start working on them.</p>
          <p><strong>✅ On Track:</strong> Assignments with more than 3 days remaining.</p>
          <p><strong>💡 Tip:</strong> Use the filters to organize assignments by subject or class.</p>
        </div>
      </div>
    </StudentLayout>
  );
}

export default StudentAssignments;
