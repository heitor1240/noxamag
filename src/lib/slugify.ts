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
 * Generates the URL path for a company
 * @param title - Company title
 * @param segment - Company segment
 * @param city - Company city
 * @returns URL path in format /{title-slug}/{segment-slug}/{city-slug}
 */
export function generateCompanyUrl(title: string, segment: string, city: string): string {
  return `/${slugify(title)}/${slugify(segment)}/${slugify(city)}`;
}
