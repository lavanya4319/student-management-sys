import Header from "../components/Header";

function ParentLayout({ children }) {
  return (
    <div className="role-shell parent-shell">
      <Header />
      <div className="role-banner">
        <div>
          <div className="eyebrow">Parent Portal</div>
          <h1>Parent Home</h1>
          <p>Monitor your child's progress, attendance and updates.</p>
        </div>
      </div>
      <div className="simple-content" style={{ padding: 20 }}>
        {children}
      </div>
    </div>
  );
}

export default ParentLayout;
