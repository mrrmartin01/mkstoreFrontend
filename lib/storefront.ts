export function isStorefrontName(name: string | null | undefined): boolean {
  return Boolean(name) && !name!.startsWith("E2E");
}
