/**
 * Read editable copy from the CMS map, falling back to the shipped default.
 * A blank/whitespace-only row counts as "not set" so an accidental empty field
 * never blanks the public site.
 */
export function copy(map: Record<string, string> | undefined, key: string, fallback: string): string {
  const value = map?.[key];
  return typeof value === "string" && value.trim() ? value : fallback;
}
