import { AnalysisResult } from '../types/analysis.types';
import { GeneratedContent } from '../types/generation.types';
import { SummaryGenerator } from './summaryGenerator';
import { ReadmeGenerator } from './readmeGenerator';
import { ResumeGenerator } from './resumeGenerator';
import { LinkedinGenerator } from './linkedinGenerator';
import { InterviewGenerator } from './interviewGenerator';
import { BadgeGenerator } from './badgeGenerator';
import { logger } from '../utils/logger';

export class Generator {
  /**
   * Orchestrates the generation of all collateral from the analysis result.
   */
  public static generateAll(analysis: AnalysisResult): GeneratedContent {
    logger.info('Generating all developer collateral');

    const projectSummary = SummaryGenerator.generate(analysis);
    const readme = ReadmeGenerator.generate(analysis);
    const resume = ResumeGenerator.generate(analysis);
    const linkedin = LinkedinGenerator.generate(analysis);
    const interviewPoints = InterviewGenerator.generate(analysis);
    const badges = BadgeGenerator.generate(analysis);

    logger.info('Successfully generated all collateral items');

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
