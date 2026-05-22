import { AnalysisResult } from '../types/analysis.types';
import { logger } from '../utils/logger';

export class BadgeGenerator {
  /**
   * Generates a markdown row of Shields.io badges based on the analysis result.
   */
  public static generate(analysis: AnalysisResult): string {
    logger.info('Generating Shields.io badges markdown');

    const badges: string[] = [];

    // Helper to URL-encode labels and values for Shields.io
    const clean = (val: string) => encodeURIComponent(val.replace(/-/g, ' '));

    // 1. Language Badge
    const lang = analysis.primaryLanguage || 'Unknown';
    let langColor = 'blue';
    switch (lang.toLowerCase()) {
      case 'typescript': langColor = '3178c6'; break;
      case 'javascript': langColor = 'f1e05a'; break;
      case 'python': langColor = '3572a5'; break;
      case 'go': langColor = '00add8'; break;
      case 'rust': langColor = 'dea584'; break;
      case 'solidity': langColor = 'aa6746'; break;
      default: langColor = '808080';
    }
    badges.push(`![Language](https://img.shields.io/badge/Language-${clean(lang)}-${langColor}?style=flat-square)`);

    // 2. Project Type Badge
    const typeLabel = analysis.projectType || 'unknown';
    badges.push(`![Type](https://img.shields.io/badge/Type-${clean(typeLabel)}-violet?style=flat-square)`);

    // 3. Architecture Badge
    const archLabel = analysis.architecture || 'unknown';
    badges.push(`![Architecture](https://img.shields.io/badge/Architecture-${clean(archLabel)}-brightgreen?style=flat-square)`);

    // 4. Complexity Badge
    const compScore = analysis.complexity.total;
    const compLabel = analysis.complexity.label;
    let compColor = 'lightgrey';
    switch (compLabel) {
      case 'Beginner': compColor = 'brightgreen'; break;
      case 'Intermediate': compColor = 'yellow'; break;
      case 'Advanced': compColor = 'orange'; break;
      case 'Expert': compColor = 'red'; break;
    }
    badges.push(`![Complexity](https://img.shields.io/badge/Complexity-${compScore}%2F100--${compLabel}-${compColor}?style=flat-square)`);

    // 5. Tests Badge
    const testsText = analysis.hasTests ? 'Passing' : 'None';
    const testsColor = analysis.hasTests ? 'success' : 'red';
    badges.push(`![Tests](https://img.shields.io/badge/Tests-${testsText}-${testsColor}?style=flat-square)`);

    // 6. Offline Badge
    badges.push(`![Offline](https://img.shields.io/badge/Offline-100%25-success?style=flat-square)`);

    return badges.join(' ');
  }
}
