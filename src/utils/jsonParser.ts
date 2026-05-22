import { logger } from './logger';

/**
 * Safely parses a JSON string, catching syntax errors and logging them to debug channel.
 * @param content The JSON string to parse.
 * @param fallback The fallback value to return on failure.
 * @returns The parsed object of type T or the fallback value.
 */
export function safeJsonParse<T>(content: string, fallback: T): T {
  if (!content || content.trim() === '') {
    return fallback;
  }
  try {
    return JSON.parse(content) as T;
  } catch (error) {
    logger.debug(`JSON parse error: ${error instanceof Error ? error.message : String(error)}`);
    return fallback;
  }
}
