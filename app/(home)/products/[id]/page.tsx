import ProductDetailScreen from "@/components/screens/products/ProductDetailScreen";

export default async function ProductDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <ProductDetailScreen id={id} />;
}
