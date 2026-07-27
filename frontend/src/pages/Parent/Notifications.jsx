import React from "react";
import ParentLayout from "../../layouts/ParentLayout";
import NotificationPanel from "../../components/NotificationPanel";

function ParentNotifications() {
  return (
    <ParentLayout>
      <div className="page-section">
        <div className="dashboard-panel">
          <div className="dashboard-panel-heading">
            <div>
              <p className="eyebrow">Notifications</p>
              <h2>Send a message</h2>
              <p className="muted">Send messages directly to school staff from your parent dashboard.</p>
            </div>
          </div>
          <NotificationPanel
            title="Send Notification to Admin"
            description="Message school staff directly from your parent portal."
            showSend={true}
            sendOptions={[{ value: 'admin', label: 'Admin' }]}
            defaultTarget="admin"
          />
        </div>
      </div>
    </ParentLayout>
  );
}

export default ParentNotifications;
