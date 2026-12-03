import AdminCategoriesScreen from "@/components/screens/admin/AdminCategoriesScreen";
import RequireAuth from "@/components/auth/RequireAuth";
import { CATALOGUE_WRITE_ROLES } from "@/types/user";

export default function AdminCategoriesPage() {
  return (
    <RequireAuth roles={CATALOGUE_WRITE_ROLES}>
      <AdminCategoriesScreen />
    </RequireAuth>
  );
}
