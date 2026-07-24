import Header from "../components/Header";

function RoleLayout({ role, title, description, children, sidebar }) {
  return (
    <div className="role-shell">
      <Header />
      <div className="role-banner">
        <div className="page-shell">
          <div>
            <div className="eyebrow">{role} portal</div>
            <h1>{title}</h1>
            <p>{description}</p>
          </div>
        </div>
      </div>

      <div className={`role-main ${sidebar ? "with-sidebar" : ""}`}>
        {sidebar && <aside className="role-sidebar">{sidebar}</aside>}
        <main className="role-content">{children}</main>
      </div>
    </div>
  );
}

export default RoleLayout;
