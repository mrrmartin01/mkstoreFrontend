import AdminProductsScreen from "@/components/screens/admin/AdminProductsScreen";
import RequireAuth from "@/components/auth/RequireAuth";
import { CATALOGUE_WRITE_ROLES } from "@/types/user";

export default function AdminProductsPage() {
  return (
    <RequireAuth roles={CATALOGUE_WRITE_ROLES}>
      <AdminProductsScreen />
    </RequireAuth>
  );
}
