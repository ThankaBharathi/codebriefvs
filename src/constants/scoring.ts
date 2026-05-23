/**
 * Complexity rating thresholds.
 */
export const COMPLEXITY_THRESHOLDS = {
  EXPERT: 76,
  ADVANCED: 51,
  INTERMEDIATE: 26,
  BEGINNER: 0,
} as const;

/**
 * UI and scanner limit constants.
 */
export const UI_CONSTANTS = {
  COPY_FEEDBACK_DURATION_MS: 2000,
  DEFAULT_SCAN_DEPTH: 3,
  MAX_IMPORT_SCAN_FILES: 50,
  MIN_VALID_PNG_SIZE_BYTES: 5000,
} as const;
