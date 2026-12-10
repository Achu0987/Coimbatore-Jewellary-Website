import { asset } from "@/lib/site";

// Photographs are pre-sized WebP files in public/photos, so the static export needs no image server.
export default function Photo({ name, widths, width, height, alt, sizes, eager = false, ref }) {
  const src = (w) => asset(`/photos/${name}-${w}.webp`);
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      ref={ref}
      loading={eager ? "eager" : "lazy"}
      fetchPriority={eager ? "high" : undefined}
      decoding="async"
      sizes={sizes}
      srcSet={widths.map((w) => `${src(w)} ${w}w`).join(", ")}
      src={src(widths[1])}
      width={width}
      height={height}
      alt={alt}
    />
  );
}
