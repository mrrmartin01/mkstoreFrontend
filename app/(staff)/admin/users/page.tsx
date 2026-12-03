import AdminUsersScreen from "@/components/screens/admin/AdminUsersScreen";
import RequireAuth from "@/components/auth/RequireAuth";

export default function AdminUsersPage() {
  return (
    <RequireAuth role="ADMIN">
      <AdminUsersScreen />
    </RequireAuth>
  );
}
