import AdminDashboardScreen from "@/components/screens/admin/AdminDashboardScreen";
import RequireAuth from "@/components/auth/RequireAuth";
import { REPORT_ROLES } from "@/types/user";

export default function AdminDashboardPage() {
  return (
    <RequireAuth roles={REPORT_ROLES}>
      <AdminDashboardScreen />
    </RequireAuth>
  );
}
