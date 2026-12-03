export function isPlaceholderCategoryName(name: string): boolean {
  const normalized = name.trim().toLowerCase();
  return normalized === "uncategorised" || normalized === "uncategorized";
}

export function withoutPlaceholderCategories<T extends { name: string }>(
  categories: T[],
): T[] {
  return categories.filter(
    (category) => !isPlaceholderCategoryName(category.name),
  );
}
