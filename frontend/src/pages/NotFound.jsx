import React from "react";
import { Link } from "react-router-dom";

function NotFound() {
  return (
    <div style={{ minHeight: "100vh", display: "grid", placeItems: "center", padding: 24, background: "#f5f7f4" }}>
      <div className="panel" style={{ maxWidth: 520, width: "100%", textAlign: "center" }}>
        <div className="eyebrow">404</div>
        <h1 style={{ marginTop: 8 }}>Page not found</h1>
        <p className="muted" style={{ marginTop: 10 }}>
          The page you are looking for does not exist or may have been moved.
        </p>
        <Link to="/login" className="primary-button" style={{ display: "inline-block", marginTop: 18 }}>
          Go to login
        </Link>
      </div>
    </div>
  );
}

export default NotFound;
