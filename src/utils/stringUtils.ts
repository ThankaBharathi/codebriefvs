/**
 * Capitalizes the initial character of a target string.
 *
 * @param sourceString - Target input string
 * @returns Capitalized string value
 */
export function capitalize(sourceString: string): string {
  if (!sourceString) {
    return '';
  }
  return `${sourceString.charAt(0).toUpperCase()}${sourceString.slice(1)}`;
}

/**
 * Truncates a string to a max length limit and appends a suffix.
 *
 * @param sourceString - Target input string
 * @param maxLength - Maximum permitted length
 * @param suffix - Suffix to append on truncation
 * @returns Truncated string representation
 */
export function truncate(sourceString: string, maxLength: number, suffix = '...'): string {
  if (!sourceString || sourceString.length <= maxLength) {
    return sourceString;
  }
  return `${sourceString.substring(0, maxLength - suffix.length)}${suffix}`;
}

/**
 * Transforms a title string into a lowercase slug.
 *
 * @param sourceString - Target input string
 * @returns Sluggified string representation
 */
export function slugify(sourceString: string): string {
  if (!sourceString) {
    return '';
  }
  return sourceString
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, '')
    .replace(/[\s_-]+/g, '-')
    .replace(/^-+|-+$/g, '');
}
