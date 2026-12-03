import AdminReportsScreen from "@/components/screens/admin/AdminReportsScreen";
import RequireAuth from "@/components/auth/RequireAuth";
import { REPORT_ROLES } from "@/types/user";

export default function AdminReportsPage() {
  return (
    <RequireAuth roles={REPORT_ROLES}>
      <AdminReportsScreen />
    </RequireAuth>
  );
}
