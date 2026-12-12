import { useState } from "react";
import { ChevronLeft, ChevronRight, Maximize2 } from "lucide-react";
import { getProductImageUrl } from "@/lib/image";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { isCatalogProductImage, type CatalogProductImage } from "./catalog-types";

interface ProductGalleryProps {
  images: unknown[];
}

export function ProductGallery({ images }: ProductGalleryProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPreviewOpen, setIsPreviewOpen] = useState(false);
  const placeholder = "/placeholder.svg";
  const productImages: CatalogProductImage[] = images
    .filter(isCatalogProductImage)
    .sort((a, b) => (a.sort_order || 0) - (b.sort_order || 0));

  if (productImages.length === 0) {
    return (
      <div className="aspect-square overflow-hidden rounded-xl bg-accent/10">
        <img
          src={placeholder}
          alt="Product placeholder"
          className="h-full w-full object-cover"
          loading="eager"
          fetchPriority="high"
          decoding="async"
        />
      </div>
    );
  }

  const activeImage = productImages[activeIndex] ?? productImages[0];

  const nextImage = () => setActiveIndex((prev) => (prev + 1) % productImages.length);
  const prevImage = () =>
    setActiveIndex((prev) => (prev - 1 + productImages.length) % productImages.length);

  return (
    <div className="flex flex-col gap-4">
      {/* Main Image View */}
      <div className="group relative aspect-[3/4] overflow-hidden rounded-xl bg-card border border-border/50">
        <img
          src={getProductImageUrl(activeImage?.url, 1100) || placeholder}
          srcSet={
            activeImage?.url
              ? [400, 800, 1100]
                  .map((width) => `${getProductImageUrl(activeImage.url, width)} ${width}w`)
                  .join(", ")
              : undefined
          }
          sizes="(max-width: 1024px) 100vw, 50vw"
          alt={activeImage?.alt_text || "Product Image"}
          className="h-full w-full object-cover transition-transform duration-700 hover:scale-110"
          loading="eager"
          fetchPriority="high"
          decoding="async"
        />

        {/* Navigation Arrows */}
        {productImages.length > 1 && (
          <>
            <button
              type="button"
              onClick={prevImage}
              aria-label="Previous image"
              className="absolute left-4 top-1/2 -translate-y-1/2 flex h-10 w-10 items-center justify-center rounded-full bg-background/80 text-foreground opacity-0 backdrop-blur-sm transition-opacity group-hover:opacity-100 hover:bg-background"
            >
              <ChevronLeft className="h-6 w-6" />
            </button>
            <button
              type="button"
              onClick={nextImage}
              aria-label="Next image"
              className="absolute right-4 top-1/2 -translate-y-1/2 flex h-10 w-10 items-center justify-center rounded-full bg-background/80 text-foreground opacity-0 backdrop-blur-sm transition-opacity group-hover:opacity-100 hover:bg-background"
            >
              <ChevronRight className="h-6 w-6" />
            </button>
          </>
        )}

        <Dialog open={isPreviewOpen} onOpenChange={setIsPreviewOpen}>
          <button
            type="button"
            aria-label="View image full size"
            onClick={() => setIsPreviewOpen(true)}
            className="absolute bottom-4 right-4 flex h-10 w-10 items-center justify-center rounded-full bg-background/80 text-foreground opacity-0 backdrop-blur-sm transition-opacity group-hover:opacity-100 hover:bg-background"
          >
            <Maximize2 className="h-5 w-5" />
          </button>
          <DialogContent className="max-w-5xl border-0 bg-transparent p-0 shadow-none">
            <DialogTitle className="sr-only">
              {activeImage?.alt_text || "Product image preview"}
            </DialogTitle>
            <img
              src={getProductImageUrl(activeImage?.url, 1100) || placeholder}
              srcSet={
                activeImage?.url
                  ? [400, 800, 1100]
                      .map((width) => `${getProductImageUrl(activeImage.url, width)} ${width}w`)
                      .join(", ")
                  : undefined
              }
              sizes="85vw"
              alt={activeImage?.alt_text || "Product Image"}
              className="max-h-[85vh] w-full rounded-lg object-contain"
              loading="lazy"
              decoding="async"
            />
          </DialogContent>
        </Dialog>
      </div>

      {/* Thumbnails */}
      {productImages.length > 1 && (
        <div className="flex gap-4 overflow-x-auto pb-2 scrollbar-hide">
          {productImages.map((img, idx) => (
            <button
              type="button"
              key={img.id || idx}
              onClick={() => setActiveIndex(idx)}
              aria-pressed={activeIndex === idx}
              className={`relative aspect-square w-20 flex-shrink-0 overflow-hidden rounded-lg border-2 transition-all ${
                activeIndex === idx
                  ? "border-accent shadow-lg shadow-accent/20"
                  : "border-transparent hover:border-accent/50"
              }`}
            >
              <img
                src={getProductImageUrl(img.url, 400)}
                srcSet={[400, 800, 1100]
                  .map((width) => `${getProductImageUrl(img.url, width)} ${width}w`)
                  .join(", ")}
                sizes="80px"
                alt={img.alt_text || `Thumbnail ${idx + 1}`}
                className="h-full w-full object-cover"
                loading="lazy"
                decoding="async"
              />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
