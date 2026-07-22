import Header from "../components/Header";

function TeacherLayout({ children }) {
  return (
    <div className="role-shell teacher-shell">
      <Header />
      <div className="role-banner">
        <div>
          <div className="eyebrow">Teacher Portal</div>
          <h1>Teacher Home</h1>
          <p>Manage your classes, assignments and attendance.</p>
        </div>
      </div>
      <div className="simple-content" style={{ padding: 20 }}>
        {children}
      </div>
    </div>
  );
}

export default TeacherLayout;
