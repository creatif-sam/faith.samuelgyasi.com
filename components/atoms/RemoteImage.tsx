import Image from "next/image";

/** Uploaded photos go through the image optimizer; its host must be allowed in next.config.ts. */
const canOptimize = (src: string) => {
  try { return new URL(src).hostname.endsWith(".supabase.co"); } catch { return false; }
};

/**
 * A photo that fills its (positioned) parent. Uploaded photos are sent in the
 * size the screen needs instead of full size; anything else (the logo, outside
 * links) is shown as it is.
 */
export function RemoteImage({ src, alt = "", sizes, className, eager = false }: {
  src: string; alt?: string; sizes: string; className?: string; eager?: boolean;
}) {
  if (canOptimize(src)) {
    return <Image src={src} alt={alt} fill sizes={sizes} className={className} priority={eager} />;
  }
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={src} alt={alt} className={className} loading={eager ? "eager" : "lazy"} decoding="async" />;
}
