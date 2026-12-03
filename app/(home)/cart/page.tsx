import RequireAuth from "@/components/auth/RequireAuth";
import CartScreen from "@/components/screens/cart/CartScreen";

export default function CartPage() {
  return (
    <RequireAuth>
      <CartScreen />
    </RequireAuth>
  );
}
