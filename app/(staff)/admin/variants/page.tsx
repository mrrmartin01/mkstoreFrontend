import AdminVariantsScreen from "@/components/screens/admin/AdminVariantsScreen";
import RequireAuth from "@/components/auth/RequireAuth";
import { CATALOGUE_WRITE_ROLES } from "@/types/user";

export default function AdminVariantsPage() {
  return (
    <RequireAuth roles={CATALOGUE_WRITE_ROLES}>
      <AdminVariantsScreen />
    </RequireAuth>
  );
}
