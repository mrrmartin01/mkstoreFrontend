const ALPHA_SIZES = ["XXS", "XS", "S", "M", "L", "XL", "XXL", "XXXL"];

function isAlphaSize(size: string) {
  return ALPHA_SIZES.includes(size.trim().toUpperCase());
}

function isNumericSize(size: string) {
  return /^\d+(\.\d+)?$/.test(size.trim());
}

export function sortSizes(sizes: string[]): string[] {
  return [...sizes].sort((a, b) => {
    const ia = ALPHA_SIZES.indexOf(a.toUpperCase());
    const ib = ALPHA_SIZES.indexOf(b.toUpperCase());
    if (ia !== -1 && ib !== -1) return ia - ib;
    if (ia !== -1) return -1;
    if (ib !== -1) return 1;
    const na = Number(a);
    const nb = Number(b);
    if (!Number.isNaN(na) && !Number.isNaN(nb)) return na - nb;
    return a.localeCompare(b);
  });
}

export function groupSizes(sizes: string[]): {
  alpha: string[];
  numeric: string[];
  other: string[];
} {
  const ordered = sortSizes(sizes);
  return {
    alpha: ordered.filter(isAlphaSize),
    numeric: ordered.filter(isNumericSize),
    other: ordered.filter((size) => !isAlphaSize(size) && !isNumericSize(size)),
  };
}

export const PRICE_BANDS = [
  { id: "under-50", label: "Under $50", min: "", max: "50" },
  { id: "50-100", label: "$50 to $100", min: "50", max: "100" },
  { id: "100-200", label: "$100 to $200", min: "100", max: "200" },
  { id: "200-plus", label: "$200 and up", min: "200", max: "" },
] as const;
