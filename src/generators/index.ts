import type { AnalysisResult } from '../types/analysis.types';
import type { GeneratedContent } from '../types/generation.types';

import { logger } from '../utils/logger';

import { SummaryGenerator } from './summaryGenerator';
import { ReadmeGenerator } from './readmeGenerator';
import { ResumeGenerator } from './resumeGenerator';
import { LinkedinGenerator } from './linkedinGenerator';
import { InterviewGenerator } from './interviewGenerator';
import { BadgeGenerator } from './badgeGenerator';

/**
 * Orchestrator class running all markdown, social, and professional template generators.
 */
export class Generator {
  /**
   * Orchestrates the generation of all collateral from the analysis result.
   *
   * @param analysis - Unified AnalysisResult details model
   * @returns Aggregated professional content collateral generated
   */
  public static generateAll(analysis: AnalysisResult): GeneratedContent {
    logger.info('[Generator] Generating all developer collateral');

    const projectSummary = SummaryGenerator.generate(analysis);
    const readme = ReadmeGenerator.generate(analysis);
    const resume = ResumeGenerator.generate(analysis);
    const linkedin = LinkedinGenerator.generate(analysis);
    const interviewPoints = InterviewGenerator.generate(analysis);
    const badges = BadgeGenerator.generate(analysis);

    logger.info('[Generator] Successfully generated all collateral items');

    return {
      projectSummary,
      readme,
      resume,
      linkedin,
      interviewPoints,
      badges,
    };
  }
}

export * from './summaryGenerator';
export * from './readmeGenerator';
export * from './resumeGenerator';
export * from './linkedinGenerator';
export * from './interviewGenerator';
export * from './badgeGenerator';
