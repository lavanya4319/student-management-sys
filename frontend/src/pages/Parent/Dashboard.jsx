import React from "react";

import ParentLayout from "../../layouts/ParentLayout";
import NotificationPanel from "../../components/NotificationPanel";

function ParentDashboard() {
  return (
    <ParentLayout>
      <div style={{ maxWidth: 860, margin: '0 auto' }}>
        <div className="metric-grid">
          <div className="metric-card">
            <div className="metric-top">
              <div className="metric-mark mark-teal">A</div>
              <div style={{ fontSize: 12, color: "#9aa7a2" }}>Attendance</div>
            </div>
            <strong>95%</strong>
            <small className="muted">Last 7 days</small>
          </div>
          <div className="metric-card">
            <div className="metric-top">
              <div className="metric-mark mark-blue">H</div>
              <div style={{ fontSize: 12, color: "#9aa7a2" }}>Homework</div>
            </div>
            <strong>2 pending</strong>
            <small className="muted">Needs review</small>
          </div>
          <div className="metric-card">
            <div className="metric-top">
              <div className="metric-mark mark-plum">T</div>
              <div style={{ fontSize: 12, color: "#9aa7a2" }}>Teacher</div>
            </div>
            <strong>Ms. Parker</strong>
            <small className="muted">Primary contact</small>
          </div>
          <div className="metric-card">
            <div className="metric-top">
              <div className="metric-mark mark-orange">N</div>
              <div style={{ fontSize: 12, color: "#9aa7a2" }}>Messages</div>
            </div>
            <strong>1</strong>
            <small className="muted">Unread</small>
          </div>
        </div>

        <div className="panel" style={{ marginTop: 20 }}>
          <div className="panel-heading">
            <h2>Recent Update</h2>
          </div>
          <div className="announcement">
            <div className="announcement-dot dot-orange" />
            <div>
              <strong>Parent-teacher meeting</strong>
              <p>Scheduled for next Monday at 4:00 PM.</p>
            </div>
          </div>
        </div>

        <NotificationPanel
          title="Send Notification to Admin"
          description="Message admin directly from the parent dashboard."
          showSend={true}
          sendOptions={[{ value: 'admin', label: 'Admin' }]}
          defaultTarget="admin"
        />
      </div>
    </ParentLayout>
  );
}

export default ParentDashboard;
