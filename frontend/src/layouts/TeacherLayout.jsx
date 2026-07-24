import RoleLayout from "./RoleLayout";
import TeacherSidebar from "../components/TeacherSidebar";

function TeacherLayout({ children }) {
  return (
    <RoleLayout
      role="Teacher"
      title="Teacher dashboard"
      description="Manage your classes, assignments, attendance and student summaries."
      sidebar={<TeacherSidebar />}
    >
      {children}
    </RoleLayout>
  );
}

export default TeacherLayout;
