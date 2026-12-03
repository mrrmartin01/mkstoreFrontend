import RequireAuth from "@/components/auth/RequireAuth";
import OrdersScreen from "@/components/screens/orders/OrdersScreen";

export default function OrdersPage() {
  return (
    <RequireAuth>
      <OrdersScreen />
    </RequireAuth>
  );
}
