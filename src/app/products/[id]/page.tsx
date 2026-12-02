import { notFound } from "next/navigation";
import { FLAGSHIP_PRODUCTS } from "@/data/catalog";
import { ProductDetailsClient } from "@/components/storefront/ProductDetailsClient";

export function generateStaticParams() {
  return FLAGSHIP_PRODUCTS.map((p) => ({ id: p.id }));
}

export default async function ProductDetailsPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const product = FLAGSHIP_PRODUCTS.find((p) => p.id === id);
  if (!product) {
    notFound();
  }

  const otherProduct =
    FLAGSHIP_PRODUCTS.find((p) => p.id !== product.id) ?? FLAGSHIP_PRODUCTS[0];

  return (
    <ProductDetailsClient product={product} otherProduct={otherProduct} />
  );
}
