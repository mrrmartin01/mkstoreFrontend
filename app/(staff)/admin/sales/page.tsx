import AdminSalesScreen from "@/components/screens/admin/AdminSalesScreen";
import RequireAuth from "@/components/auth/RequireAuth";
import { REPORT_ROLES } from "@/types/user";

export default function AdminSalesPage() {
  return (
    <RequireAuth roles={REPORT_ROLES}>
      <AdminSalesScreen />
    </RequireAuth>
  );
}
