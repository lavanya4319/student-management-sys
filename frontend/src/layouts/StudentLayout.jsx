import RoleLayout from "./RoleLayout";
import StudentSidebar from "../components/StudentSidebar";
import { useStudentPortal } from "../context/StudentPortalContext";

function StudentLayout({ children }) {
  const { student } = useStudentPortal();

  return (
    <RoleLayout
      role="Student"
      title="Student dashboard"
      description="Track attendance, results, fees, and progress from a single student view."
      sidebar={<StudentSidebar student={student} />}
    >
      {children}
    </RoleLayout>
  );
}

export default StudentLayout;
