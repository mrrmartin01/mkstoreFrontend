import RequireAuth from "@/components/auth/RequireAuth";
import OrderDetailScreen from "@/components/screens/orders/OrderDetailScreen";

export default async function OrderDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return (
    <RequireAuth>
      <OrderDetailScreen id={id} />
    </RequireAuth>
  );
}
