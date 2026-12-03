import AdminReturnsScreen from "@/components/screens/admin/AdminReturnsScreen";
import RequireAuth from "@/components/auth/RequireAuth";
import { STAFF_ROLES } from "@/types/user";

export default function AdminReturnsPage() {
  return (
    <RequireAuth roles={STAFF_ROLES}>
      <AdminReturnsScreen />
    </RequireAuth>
  );
}
