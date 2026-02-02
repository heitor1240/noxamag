/**
 * Converts a string to a URL-friendly slug
 * @param text - The text to convert
 * @returns A lowercase, hyphenated string without accents or special characters
 */
export function slugify(text: string): string {
  return text
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "") // Remove accents
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "") // Remove special characters
    .replace(/\s+/g, "-") // Replace spaces with hyphens
    .replace(/-+/g, "-"); // Replace multiple hyphens with single
}

/**
 * Generates the URL path for a company using only the slug
 * @param slug - Company slug (unique identifier)
 * @returns URL path in format /{slug}
 */
export function generateCompanyUrl(slug: string): string {
  return `/${slug}`;
}
