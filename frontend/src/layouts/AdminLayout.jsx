import RoleLayout from "./RoleLayout";
import Sidebar from "../components/Sidebar";

function AdminLayout({ children }) {
  return (
    <RoleLayout
      role="Admin"
      title="School operations dashboard"
      description="Monitor school-wide activity from a unified administrative view."
      sidebar={<Sidebar />}
    >
      {children}
    </RoleLayout>
  );
}

export default AdminLayout;