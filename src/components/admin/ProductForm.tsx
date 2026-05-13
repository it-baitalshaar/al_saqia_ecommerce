"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useFieldArray, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { createProductSchema } from "@/validators/product";

import type { TCreateProductInput } from "@/validators/product";

interface ICategory {
  id: string;
  name: string;
}

interface IProductFormProps {
  readonly categories: ICategory[];
  readonly defaultValues?: Partial<TCreateProductInput>;
  readonly productId?: string;
}

export function ProductForm({
  categories,
  defaultValues,
  productId,
}: IProductFormProps) {
  const router = useRouter();
  const isEdit = !!productId;

  const {
    register,
    handleSubmit,
    control,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(createProductSchema),
    defaultValues: {
      isActive: true,
      variants: [],
      images: [],
      ...defaultValues,
    },
  });

  const variantFields = useFieldArray({ control, name: "variants" });
  const imageFields = useFieldArray({ control, name: "images" });

  const [imageUrls, setImageUrls] = useState<string[]>(
    defaultValues?.images?.map((img) => img.url) ?? [],
  );

  const handleImageUpload = async (index: number, file: File) => {
    const formData = new FormData();
    formData.append("image", file);

    const res = await fetch("/api/admin/upload", {
      method: "POST",
      body: formData,
    });

    if (!res.ok) {
      toast.error("Failed to upload image");
      return;
    }

    const data = await res.json();
    const urls = [...imageUrls];
    urls[index] = data.url;
    setImageUrls(urls);
  };

  const onSubmit = async (data: TCreateProductInput) => {
    // Merge uploaded URLs into image data
    const images = data.images.map((img, i) => ({
      ...img,
      url: imageUrls[i] ?? img.url,
      position: i,
      isPrimary: i === 0,
    }));

    const body = { ...data, images };

    const url = isEdit
      ? `/api/admin/products/${productId}`
      : "/api/admin/products";
    const method = isEdit ? "PUT" : "POST";

    const res = await fetch(url, {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });

    if (!res.ok) {
      const result = await res.json();
      toast.error(result.error ?? "Failed to save product");
      return;
    }

    toast.success(isEdit ? "Product updated" : "Product created");
    router.push("/admin/products");
    router.refresh();
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="grid gap-6 max-w-2xl">
      {/* Basic info */}
      <div className="grid gap-4">
        <h2 className="text-lg font-semibold">Basic Information</h2>
        <div className="grid gap-2">
          <Label htmlFor="name">Product Name</Label>
          <Input id="name" {...register("name")} aria-invalid={!!errors.name} />
          {errors.name && (
            <p className="text-sm text-destructive">{errors.name.message}</p>
          )}
        </div>
        <div className="grid gap-2">
          <Label htmlFor="description">Description</Label>
          <textarea
            id="description"
            className="min-h-24 w-full rounded-lg border border-input bg-transparent px-2.5 py-2 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
            {...register("description")}
          />
          {errors.description && (
            <p className="text-sm text-destructive">{errors.description.message}</p>
          )}
        </div>
        <div className="grid grid-cols-3 gap-4">
          <div className="grid gap-2">
            <Label htmlFor="price">Price (cents)</Label>
            <Input
              id="price"
              type="number"
              {...register("price", { valueAsNumber: true })}
              aria-invalid={!!errors.price}
            />
            {errors.price && (
              <p className="text-sm text-destructive">{errors.price.message}</p>
            )}
          </div>
          <div className="grid gap-2">
            <Label htmlFor="compareAtPrice">Compare at (cents)</Label>
            <Input
              id="compareAtPrice"
              type="number"
              placeholder="Original price for sale badge"
              {...register("compareAtPrice", { valueAsNumber: true })}
            />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="categoryId">Category</Label>
            <select
              id="categoryId"
              className="h-8 rounded-lg border border-input bg-transparent px-2.5 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
              {...register("categoryId")}
            >
              <option value="">Select category</option>
              {categories.map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {cat.name}
                </option>
              ))}
            </select>
            {errors.categoryId && (
              <p className="text-sm text-destructive">{errors.categoryId.message}</p>
            )}
          </div>
        </div>
        <div className="flex flex-col gap-2">
          <div className="flex items-center gap-2">
            <input
              type="checkbox"
              id="isActive"
              {...register("isActive")}
              className="size-4"
            />
            <Label htmlFor="isActive">Active (visible on storefront)</Label>
          </div>
          <div className="flex items-center gap-2">
            <input
              type="checkbox"
              id="isFeatured"
              {...register("isFeatured")}
              className="size-4"
            />
            <Label htmlFor="isFeatured">Featured (show on homepage)</Label>
          </div>
        </div>
      </div>

      <Separator />

      {/* Variants */}
      <div className="grid gap-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold">Variants</h2>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() =>
              variantFields.append({
                name: "",
                value: "",
                price: defaultValues?.price ?? 0,
                stock: 0,
              })
            }
          >
            <Plus className="size-3" />
            Add Variant
          </Button>
        </div>
        {variantFields.fields.map((field, index) => (
          <div key={field.id} className="flex items-end gap-2">
            <div className="grid flex-1 gap-1">
              <Label className="text-xs">Name</Label>
              <Input
                placeholder="Size"
                {...register(`variants.${index}.name`)}
              />
            </div>
            <div className="grid flex-1 gap-1">
              <Label className="text-xs">Value</Label>
              <Input
                placeholder="M"
                {...register(`variants.${index}.value`)}
              />
            </div>
            <div className="grid w-24 gap-1">
              <Label className="text-xs">Price</Label>
              <Input
                type="number"
                {...register(`variants.${index}.price`, {
                  valueAsNumber: true,
                })}
              />
            </div>
            <div className="grid w-20 gap-1">
              <Label className="text-xs">Stock</Label>
              <Input
                type="number"
                {...register(`variants.${index}.stock`, {
                  valueAsNumber: true,
                })}
              />
            </div>
            <Button
              type="button"
              variant="ghost"
              size="icon-xs"
              onClick={() => variantFields.remove(index)}
              className="mb-1 text-muted-foreground hover:text-destructive"
            >
              <Trash2 className="size-3" />
            </Button>
          </div>
        ))}
      </div>

      <Separator />

      {/* Images */}
      <div className="grid gap-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold">Images</h2>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() =>
              imageFields.append({ url: "", alt: "", position: imageFields.fields.length, isPrimary: imageFields.fields.length === 0 })
            }
          >
            <Plus className="size-3" />
            Add Image
          </Button>
        </div>
        {imageFields.fields.map((field, index) => (
          <div key={field.id} className="flex items-end gap-2">
            <div className="grid flex-1 gap-1">
              <Label className="text-xs">
                Image {index + 1} {index === 0 && "(Primary)"}
              </Label>
              <Input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) handleImageUpload(index, file);
                }}
              />
              <input type="hidden" {...register(`images.${index}.url`)} value={imageUrls[index] ?? ""} />
            </div>
            <div className="grid w-40 gap-1">
              <Label className="text-xs">Alt text</Label>
              <Input
                placeholder="Description"
                {...register(`images.${index}.alt`)}
              />
            </div>
            <Button
              type="button"
              variant="ghost"
              size="icon-xs"
              onClick={() => {
                imageFields.remove(index);
                setImageUrls((prev) => prev.filter((_, i) => i !== index));
              }}
              className="mb-1 text-muted-foreground hover:text-destructive"
            >
              <Trash2 className="size-3" />
            </Button>
          </div>
        ))}
      </div>

      <Separator />

      <Button type="submit" disabled={isSubmitting} className="w-fit">
        {isSubmitting && <Loader2 className="size-4 animate-spin" />}
        {isEdit ? "Update Product" : "Create Product"}
      </Button>
    </form>
  );
}
