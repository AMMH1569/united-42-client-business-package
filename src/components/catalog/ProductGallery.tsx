import { useState } from "react";
import { ChevronLeft, ChevronRight, Maximize2 } from "lucide-react";
import { optimizedImage } from "@/lib/image";

interface ProductGalleryProps {
  images: any[];
}

export function ProductGallery({ images }: ProductGalleryProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const placeholder = "/placeholder.svg";

  if (!images || images.length === 0) {
    return (
      <div className="aspect-square overflow-hidden rounded-xl bg-accent/10">
        <img src={placeholder} alt="Product placeholder" className="h-full w-full object-cover"
              loading="eager"
              fetchPriority="high"
              decoding="async"
            />
      </div>
    );
  }

  const activeImage = images[activeIndex];

  const nextImage = () => setActiveIndex((prev) => (prev + 1) % images.length);
  const prevImage = () => setActiveIndex((prev) => (prev - 1 + images.length) % images.length);

  return (
    <div className="flex flex-col gap-4">
      {/* Main Image View */}
      <div className="group relative aspect-[3/4] overflow-hidden rounded-xl bg-card border border-border/50">
        <img
          src={optimizedImage(activeImage.url, 900)}
          alt={activeImage.alt_text || "Product Image"}
          className="h-full w-full object-cover transition-transform duration-700 hover:scale-110"
          loading="eager"
          fetchPriority="high"
          decoding="async"
            />
        
        {/* Navigation Arrows */}
        {images.length > 1 && (
          <>
            <button 
              onClick={prevImage}
              aria-label="Previous image"
              className="absolute left-4 top-1/2 -translate-y-1/2 flex h-10 w-10 items-center justify-center rounded-full bg-background/80 text-foreground opacity-0 backdrop-blur-sm transition-opacity group-hover:opacity-100 hover:bg-background"
            >
              <ChevronLeft className="h-6 w-6" />
            </button>
            <button 
              onClick={nextImage}
              aria-label="Next image"
              className="absolute right-4 top-1/2 -translate-y-1/2 flex h-10 w-10 items-center justify-center rounded-full bg-background/80 text-foreground opacity-0 backdrop-blur-sm transition-opacity group-hover:opacity-100 hover:bg-background"
            >
              <ChevronRight className="h-6 w-6" />
            </button>
          </>
        )}

        <button aria-label="View image full size" className="absolute bottom-4 right-4 flex h-10 w-10 items-center justify-center rounded-full bg-background/80 text-foreground opacity-0 backdrop-blur-sm transition-opacity group-hover:opacity-100 hover:bg-background">
          <Maximize2 className="h-5 w-5" />
        </button>
      </div>

      {/* Thumbnails */}
      {images.length > 1 && (
        <div className="flex gap-4 overflow-x-auto pb-2 scrollbar-hide">
          {images.sort((a, b) => (a.sort_order || 0) - (b.sort_order || 0)).map((img, idx) => (
            <button
              key={img.id || idx}
              onClick={() => setActiveIndex(idx)}
              className={`relative aspect-square w-20 flex-shrink-0 overflow-hidden rounded-lg border-2 transition-all ${
                activeIndex === idx ? 'border-accent shadow-lg shadow-accent/20' : 'border-transparent hover:border-accent/50'
              }`}
            >
              <img
                src={optimizedImage(img.url, 160)}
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
