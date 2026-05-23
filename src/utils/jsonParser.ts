import { logger } from './logger';

/**
 * Parses a JSON raw string safely.
 * Returns the fallback value on parsing failures.
 *
 * @param content - Raw JSON string content
 * @param fallback - Default object to return on failure
 * @returns Parsed typed entity or the fallback object
 */
export function safeJsonParse<T>(content: string, fallback: T): T {
  if (!content || content.trim() === '') {
    return fallback;
  }
  try {
    return JSON.parse(content) as T;
  } catch (error) {
    logger.debug(`[JsonParser] Failed to parse JSON raw string content: ${error instanceof Error ? error.message : String(error)}`);
    return fallback;
  }
}
