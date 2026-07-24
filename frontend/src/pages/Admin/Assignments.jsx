import React, { useEffect, useState } from "react";
import AdminLayout from "../../layouts/AdminLayout";
import api from "../../services/api";

function Assignments() {
  const [summary, setSummary] = useState({ bySubject: {}, byClass: {} });
  const [assignments, setAssignments] = useState([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedAssignment, setSelectedAssignment] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({ title: "", description: "", class_name: "", subject: "", due_date: "" });

  const ITEMS_PER_PAGE = 8;

  const loadData = async () => {
    setLoading(true);
    try {
      const [summaryRes, listRes] = await Promise.all([
        api.get('/assignments/summary'),
        api.get('/assignments'),
      ]);

      if (summaryRes.data?.success) setSummary(summaryRes.data);
      if (listRes.data?.success) setAssignments(listRes.data.assignments);
    } catch (err) {
      console.error('Failed to load assignments data', err);
    } finally {
      setLoading(false);
    }
  };

  const pageCount = Math.max(1, Math.ceil(assignments.length / ITEMS_PER_PAGE));
  const paginatedAssignments = assignments.slice((currentPage - 1) * ITEMS_PER_PAGE, currentPage * ITEMS_PER_PAGE);

  useEffect(() => {
    loadData();
  }, []);

  useEffect(() => {
    if (currentPage > pageCount) {
      setCurrentPage(pageCount);
    }
  }, [assignments.length, currentPage, pageCount]);

  const handleInput = (field) => (event) => {
    setForm((prev) => ({ ...prev, [field]: event.target.value }));
  };

  const handleCreate = async (event) => {
    event.preventDefault();
    setSaving(true);
    try {
      await api.post('/assignments', form);
      setForm({ title: "", description: "", class_name: "", subject: "", due_date: "" });
      loadData();
    } catch (err) {
      console.error('Failed to create assignment', err);
    } finally {
      setSaving(false);
    }
  };

  const loadReview = async (id) => {
    try {
      const res = await api.get(`/assignments/${id}/review`);
      if (res.data?.success) setSelectedAssignment(res.data.assignment ? res.data : null);
    } catch (err) {
      console.error('Failed to load assignment review', err);
    }
  };

  const renderPageControls = () => {
    const buttons = [];
    const startPage = Math.max(1, currentPage - 2);
    const endPage = Math.min(pageCount, currentPage + 2);

    if (currentPage > 1) {
      buttons.push(
        <button key="prev" className="pagination-button" onClick={() => setCurrentPage((page) => Math.max(1, page - 1))}>
          Prev
        </button>
      );
    }

    for (let page = startPage; page <= endPage; page += 1) {
      buttons.push(
        <button
          key={page}
          className={`pagination-button ${page === currentPage ? 'active' : ''}`}
          onClick={() => setCurrentPage(page)}
        >
          {page}
        </button>
      );
    }

    if (currentPage < pageCount) {
      buttons.push(
        <button key="next" className="pagination-button" onClick={() => setCurrentPage((page) => Math.min(pageCount, page + 1))}>
          Next
        </button>
      );
    }

    return <div className="review-pagination">{buttons}</div>;
  };

  const classList = Object.entries(summary.byClass || {});
  const subjectList = Object.entries(summary.bySubject || {});

  return (
    <AdminLayout>
      <div className="page-intro">
        <div>
          <div className="eyebrow">Admin Portal</div>
          <h1>Assignments</h1>
          <p className="intro-copy">Create, classify, and review assignments by class and subject.</p>
        </div>
      </div>

      <div className="assignments-page" style={{ marginTop: 18 }}>
        <div className="assignments-top-grid">
          <div className="metric-card top-card">
            <div className="metric-top"><div className="metric-mark mark-orange">A</div><div className="metric-label">Total assignments</div></div>
            <strong>{loading ? '...' : (summary.totalAssignments ?? 0)}</strong>
            <small className="muted">Assigned school-wide</small>
          </div>

          <section className="panel assignments-panel top-card">
            <div className="panel-heading"><div><p className="eyebrow">Assignments by Subject</p><h2>Subject distribution</h2></div></div>
            <div className="assignments-by-subject">
              {loading ? <div>Loading...</div> : (
                subjectList.length === 0 ? <div className="empty-state">No subject data yet</div> : (
                  (() => {
                    const maxCount = Math.max(...subjectList.map(([, count]) => count), 1);
                    return subjectList.map(([subject, count]) => (
                      <div key={subject} className="subject-row">
                        <div className="subject-label">{subject}</div>
                        <div className="subject-track">
                          <div className="subject-fill" style={{ width: `${Math.round((count / maxCount) * 100)}%` }} />
                        </div>
                        <div className="subject-count">{count}</div>
                      </div>
                    ));
                  })()
                )
              )}
            </div>
          </section>

          <section className="panel classification-panel top-card">
            <div className="panel-heading"><div><p className="eyebrow">Class classification</p><h2>Assignments by class</h2></div></div>
            {loading ? <div style={{ padding: 14 }}>Loading...</div> : (
              classList.length === 0 ? <div className="empty-state">No classification data yet</div> : (
                <div className="classification-panel">
                  {classList.map(([className, subjects]) => (
                    <div key={className} className="class-card">
                      <div className="class-card-header">
                        <strong>{className}</strong>
                        <span>{Object.values(subjects).reduce((sum, count) => sum + count, 0)} assignments</span>
                      </div>
                      <div className="subject-count-list">
                        {Object.entries(subjects).map(([subject, count]) => (
                          <div key={`${className}-${subject}`} className="subject-count-row">
                            <span>{subject}</span>
                            <strong>{count}</strong>
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              )
            )}
          </section>
        </div>

        <div className="assignments-bottom-grid">
          <section className="panel assignments-review-panel">
            <div className="panel-heading"><div><p className="eyebrow">All assignments</p><h2>Review assignments</h2></div></div>
            <div className="table-wrap review-table-wrap">
              <table className="assignments-table">
                <thead>
                  <tr>
                    <th>Title</th>
                    <th>Class</th>
                    <th>Subject</th>
                    <th>Due date</th>
                  </tr>
                </thead>
                <tbody>
                  {paginatedAssignments.map((assignment) => (
                    <tr key={assignment.id} className="assignment-row" onClick={() => loadReview(assignment.id)}>
                      <td>{assignment.title}</td>
                      <td>{assignment.class_name}</td>
                      <td>{assignment.subject}</td>
                      <td>{assignment.due_date ? new Date(assignment.due_date).toLocaleDateString() : '-'}</td>
                    </tr>
                  ))}
                  {!loading && assignments.length === 0 && (
                    <tr><td colSpan="4">No assignments created yet.</td></tr>
                  )}
                </tbody>
              </table>
            </div>
            {assignments.length > 0 && renderPageControls()}
          </section>

          <div className="assignments-right-column">
            <section className="panel assignment-form">
              <h3>Create assignment</h3>
              <form onSubmit={handleCreate}>
                <label>
                  Title
                  <input value={form.title} onChange={handleInput('title')} placeholder="Assignment title" />
                </label>
                <label>
                  Description
                  <textarea value={form.description} onChange={handleInput('description')} placeholder="Assignment details" />
                </label>
                <label>
                  Class
                  <input value={form.class_name} onChange={handleInput('class_name')} placeholder="e.g. Grade 10" />
                </label>
                <label>
                  Subject
                  <input value={form.subject} onChange={handleInput('subject')} placeholder="e.g. Mathematics" />
                </label>
                <label>
                  Due date
                  <input type="date" value={form.due_date} onChange={handleInput('due_date')} />
                </label>
                <button type="submit" className="primary-button" disabled={saving}>{saving ? 'Saving…' : 'Add assignment'}</button>
              </form>
            </section>

            {selectedAssignment && selectedAssignment.assignment && (
              <section className="panel assignment-review">
                <div className="panel-heading"><div><p className="eyebrow">Assignment review</p><h2>{selectedAssignment.assignment.title}</h2></div></div>
                <p><strong>Class:</strong> {selectedAssignment.assignment.class_name}</p>
                <p><strong>Subject:</strong> {selectedAssignment.assignment.subject}</p>
                <p><strong>Due date:</strong> {selectedAssignment.assignment.due_date ? new Date(selectedAssignment.assignment.due_date).toLocaleDateString() : 'N/A'}</p>
                <p>{selectedAssignment.assignment.description}</p>
                <div style={{ marginTop: 16 }}>
                  <strong>Submissions</strong>
                  {selectedAssignment.submissions?.length ? selectedAssignment.submissions.map((submission) => (
                    <div key={submission.id} style={{ padding: 12, borderBottom: '1px solid #eef4f0' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12 }}>
                        <span>{submission.student_name}</span>
                        <span>{submission.grade != null ? `Grade: ${submission.grade}` : 'Ungraded'}</span>
                      </div>
                      <p style={{ margin: '8px 0 0', color: '#5f7168' }}>{submission.feedback || submission.content || 'No submission details'}</p>
                    </div>
                  )) : <p className="empty-state">No submissions available for this assignment.</p>}
                </div>
              </section>
            )}
          </div>
        </div>
      </div>
    </AdminLayout>
  );
}

export default Assignments;
