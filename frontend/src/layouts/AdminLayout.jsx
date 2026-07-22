import Sidebar from "../components/Sidebar";
import Header from "../components/Header";

function AdminLayout({ children }) {
  return (
    <div className="app-shell">
      <Sidebar />

      <div className="main-content">
        <Header />

        <div className="page-content">
          <div className="page-intro">
            <div>
              <div className="eyebrow">Admin Portal</div>
              <h1>ERP School Admin</h1>
            </div>
          </div>

          <div className="table-wrap">{children}</div>
        </div>
      </div>
    </div>
  );
}

export default AdminLayout;