import { notFound } from "next/navigation";

import { prisma } from "@/lib/prisma";
import { ProductForm } from "@/components/admin/ProductForm";

interface IEditProductPageProps {
  params: Promise<{ id: string }>;
}

export default async function EditProductPage({
  params,
}: IEditProductPageProps) {
  const { id } = await params;

  const [product, categories] = await Promise.all([
    prisma.product.findUnique({
      where: { id },
      include: {
        variants: { orderBy: [{ name: "asc" }, { value: "asc" }] },
        images: { orderBy: { position: "asc" } },
      },
    }),
    prisma.category.findMany({
      select: { id: true, name: true },
      orderBy: { name: "asc" },
    }),
  ]);

  if (!product) notFound();

  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-2xl font-bold tracking-tight">
        Edit: {product.name}
      </h1>
      <ProductForm
        categories={categories}
        productId={product.id}
        defaultValues={{
          name: product.name,
          description: product.description,
          price: product.price,
          categoryId: product.categoryId,
          isActive: product.isActive,
          variants: product.variants.map((v) => ({
            name: v.name,
            value: v.value,
            price: v.price,
            stock: v.stock,
            sku: v.sku ?? undefined,
          })),
          images: product.images.map((img) => ({
            url: img.url,
            alt: img.alt,
            position: img.position,
            isPrimary: img.isPrimary,
          })),
        }}
      />
    </div>
  );
}
