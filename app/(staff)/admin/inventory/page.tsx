import AdminInventoryScreen from "@/components/screens/admin/AdminInventoryScreen";
import RequireAuth from "@/components/auth/RequireAuth";
import { STAFF_ROLES } from "@/types/user";

export default function AdminInventoryPage() {
  return (
    <RequireAuth roles={STAFF_ROLES}>
      <AdminInventoryScreen />
    </RequireAuth>
  );
}
