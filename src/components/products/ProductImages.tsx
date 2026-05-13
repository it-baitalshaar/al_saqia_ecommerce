"use client";

import { useState } from "react";
import Image from "next/image";
import { Package, ZoomIn, X } from "lucide-react";

import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogTitle,
  DialogClose,
} from "@/components/ui/dialog";

import type { IProductImage } from "@/types/product";

interface IProductImagesProps {
  readonly images: IProductImage[];
  readonly productName: string;
}

export function ProductImages({ images, productName }: IProductImagesProps) {
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [isZoomed, setIsZoomed] = useState(false);

  if (images.length === 0) {
    return (
      <div className="flex aspect-square items-center justify-center rounded-xl bg-muted">
        <Package className="size-16 text-muted-foreground/50" />
      </div>
    );
  }

  const mainImage = images[selectedIndex];

  return (
    <>
      <div className="flex flex-col gap-3">
        {/* Main image */}
        <div
          className="group relative aspect-square cursor-zoom-in overflow-hidden rounded-xl bg-muted"
          onClick={() => setIsZoomed(true)}
        >
          <Image
            src={mainImage.url}
            alt={mainImage.alt || productName}
            fill
            sizes="(max-width: 768px) 100vw, 50vw"
            className="object-cover transition-transform duration-300 group-hover:scale-105"
            priority
          />

          {/* Image counter + zoom hint */}
          <div className="absolute bottom-3 left-3 flex items-center gap-2">
            {images.length > 1 && (
              <span className="rounded-md bg-black/60 px-2 py-1 text-xs font-medium text-white">
                {selectedIndex + 1} / {images.length}
              </span>
            )}
          </div>
          <div className="absolute bottom-3 right-3 flex items-center gap-1 rounded-md bg-black/60 px-2 py-1 text-xs text-white opacity-0 transition-opacity group-hover:opacity-100">
            <ZoomIn className="size-3" />
            Click to zoom
          </div>
        </div>

        {/* Thumbnails */}
        {images.length > 1 && (
          <div className="flex gap-2 overflow-x-auto">
            {images.map((image, index) => (
              <button
                key={image.id}
                type="button"
                onClick={() => setSelectedIndex(index)}
                className={cn(
                  "relative size-16 shrink-0 overflow-hidden rounded-lg bg-muted transition-all",
                  index === selectedIndex
                    ? "ring-2 ring-primary ring-offset-2"
                    : "opacity-60 hover:opacity-100",
                )}
                aria-label={`View ${image.alt || `image ${index + 1}`}`}
              >
                <Image
                  src={image.url}
                  alt={image.alt || `${productName} ${index + 1}`}
                  fill
                  sizes="64px"
                  className="object-cover"
                />
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Zoom modal */}
      <Dialog open={isZoomed} onOpenChange={setIsZoomed}>
        <DialogContent
          className="max-w-4xl border-none bg-black/95 p-0"
          showCloseButton={false}
        >
          <DialogTitle className="sr-only">
            {mainImage.alt || productName}
          </DialogTitle>
          <div className="relative aspect-square w-full">
            <Image
              src={mainImage.url}
              alt={mainImage.alt || productName}
              fill
              sizes="90vw"
              className="object-contain"
              priority
            />
          </div>

          {/* Nav arrows in modal */}
          {images.length > 1 && (
            <div className="absolute bottom-4 left-1/2 flex -translate-x-1/2 gap-2">
              {images.map((_, index) => (
                <button
                  key={index}
                  type="button"
                  onClick={() => setSelectedIndex(index)}
                  className={cn(
                    "size-2 rounded-full transition-all",
                    index === selectedIndex
                      ? "scale-125 bg-white"
                      : "bg-white/40 hover:bg-white/70",
                  )}
                  aria-label={`Image ${index + 1}`}
                />
              ))}
            </div>
          )}

          <DialogClose className="absolute right-3 top-3 rounded-full bg-white/10 p-2 text-white transition-colors hover:bg-white/20">
            <X className="size-5" />
            <span className="sr-only">Close</span>
          </DialogClose>
        </DialogContent>
      </Dialog>
    </>
  );
}
