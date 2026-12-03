import AdminPosScreen from "@/components/screens/admin/AdminPosScreen";
import RequireAuth from "@/components/auth/RequireAuth";
import { ORDER_MANAGE_ROLES } from "@/types/user";

export default function AdminPosPage() {
  return (
    <RequireAuth roles={ORDER_MANAGE_ROLES}>
      <AdminPosScreen />
    </RequireAuth>
  );
}
