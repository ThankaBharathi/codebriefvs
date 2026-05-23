import type { AnalysisResult } from '../types/analysis.types';

import { logger } from '../utils/logger';

/**
 * Generates badge markdown strings from Shields.io templates using project metadata.
 */
export class BadgeGenerator {
  /**
   * Generates a markdown row of Shields.io badges based on the analysis result.
   *
   * @param analysis - Unified AnalysisResult details model
   * @returns Row of markdown shields badges
   */
  public static generate(analysis: AnalysisResult): string {
    logger.info('[BadgeGenerator] Generating Shields.io badges markdown');

    const badges: string[] = [];

    const clean = (value: string): string => encodeURIComponent(value.replace(/-/g, ' '));

    const language = analysis.primaryLanguage || 'Unknown';
    let languageColor = 'blue';
    switch (language.toLowerCase()) {
      case 'typescript': languageColor = '3178c6'; break;
      case 'javascript': languageColor = 'f1e05a'; break;
      case 'python': languageColor = '3572a5'; break;
      case 'go': languageColor = '00add8'; break;
      case 'rust': languageColor = 'dea584'; break;
      case 'solidity': languageColor = 'aa6746'; break;
      default: languageColor = '808080';
    }
    badges.push(`![Language](https://img.shields.io/badge/Language-${clean(language)}-${languageColor}?style=flat-square)`);

    const projectTypeLabel = analysis.projectType || 'unknown';
    badges.push(`![Type](https://img.shields.io/badge/Type-${clean(projectTypeLabel)}-violet?style=flat-square)`);

    const architectureLabel = analysis.architecture || 'unknown';
    badges.push(`![Architecture](https://img.shields.io/badge/Architecture-${clean(architectureLabel)}-brightgreen?style=flat-square)`);

    const complexityScore = analysis.complexity.total;
    const complexityLabel = analysis.complexity.label;
    let complexityColor = 'lightgrey';
    switch (complexityLabel) {
      case 'Beginner': complexityColor = 'brightgreen'; break;
      case 'Intermediate': complexityColor = 'yellow'; break;
      case 'Advanced': complexityColor = 'orange'; break;
      case 'Expert': complexityColor = 'red'; break;
    }
    badges.push(`![Complexity](https://img.shields.io/badge/Complexity-${complexityScore}%2F100--${complexityLabel}-${complexityColor}?style=flat-square)`);

    const testsText = analysis.hasTests ? 'Passing' : 'None';
    const testsColor = analysis.hasTests ? 'success' : 'red';
    badges.push(`![Tests](https://img.shields.io/badge/Tests-${testsText}-${testsColor}?style=flat-square)`);

    badges.push('![Offline](https://img.shields.io/badge/Offline-100%25-success?style=flat-square)');

    return badges.join(' ');
  }
}
