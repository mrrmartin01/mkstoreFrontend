export function salePercent(price: number, compareAt: number | null | undefined): number | null {
  if (!compareAt || compareAt <= price) return null;
  return Math.round(((compareAt - price) / compareAt) * 100);
}

export function productImage(product: {
  coverImageUrl?: string | null;
  imageUrl?: string | null;
}): string | null {
  return product.coverImageUrl || product.imageUrl || null;
}

/** Upscale / re-crop remote product photos for wide hero frames. */
export function heroImageSrc(
  url: string | null | undefined,
  size: { width?: number; height?: number } = {},
): string | null {
  if (!url) return null;
  // Default to a wide hero frame so Unsplash pre-crops to the banner ratio.
  const width = size.width ?? 2400;
  const height = size.height ?? 1350;

  try {
    const parsed = new URL(url);
    const host = parsed.hostname;
    if (
      host === "images.unsplash.com" ||
      host.endsWith(".unsplash.com")
    ) {
      // Keep crop to a single value — commas get double-encoded by next/image.
      parsed.searchParams.set("auto", "format");
      parsed.searchParams.set("fit", "crop");
      parsed.searchParams.set("crop", "faces");
      parsed.searchParams.set("w", String(width));
      parsed.searchParams.set("h", String(height));
      parsed.searchParams.set("q", "80");
      return parsed.toString();
    }
    if (host === "res.cloudinary.com") {
      // Insert a responsive crop transform after `/upload/`.
      return url.replace(
        /\/upload\/(?:v\d+\/)?/,
        `/upload/c_fill,g_auto,w_${width},h_${height},q_auto,f_auto/`,
      );
    }
    return url;
  } catch {
    return url;
  }
}
