import type { AnalysisResult, ResumeBullets } from '../types/index';
import type { FileTreeNode } from '../types/scan.types';

import { RESUME_TEMPLATES } from '../constants/templates';

import { logger } from '../utils/logger';

/**
 * Generates resume bullets optimized for applicant tracking systems (ATS) and impact assessments.
 */
export class ResumeGenerator {
  /**
   * Generates four professional resume bullet points.
   *
   * @param analysis - Unified AnalysisResult details model
   * @returns Generated variants of professional resume bullet points
   */
  public static generate(analysis: AnalysisResult): ResumeBullets {
    logger.info('[ResumeGenerator] Generating resume bullets variants');

    const fileCount = this.countFiles(analysis);
    
    const projectTypeClean = analysis.projectType === 'unknown' ? 'software application' : `${analysis.projectType.replace(/-/g, ' ')} system`;
    const primaryLanguage = analysis.primaryLanguage;

    const topTechList = [...analysis.techStack.allDetected];
    if (topTechList.length === 0) {
      topTechList.push(primaryLanguage);
    }
    const topTech = topTechList.slice(0, 2).join(' and ');
    const techList = topTechList.slice(0, 4).join(', ');
    const techStack = topTechList.slice(0, 5).join(', ');

    const featuresList = analysis.features.map((featureItem) => featureItem.name.replace(' Integration', '').replace(' Processing', ''));
    const features = featuresList.length > 0 ? featuresList.slice(0, 3).join(', ') : 'modular code architecture';
    const featureCount = analysis.features.length || 3;

    let coreProblem = 'complex software engineering challenges';
    if (analysis.projectType.includes('web') || analysis.projectType.includes('api')) {
      coreProblem = 'scalable web application workflows';
    } else if (analysis.projectType.includes('learning') || analysis.projectType.includes('ai') || analysis.projectType.includes('nlp')) {
      coreProblem = 'data-driven intelligence challenges';
    } else if (analysis.projectType.includes('blockchain') || analysis.projectType.includes('web3')) {
      coreProblem = 'decentralized trust mechanics';
    } else if (analysis.projectType.includes('devops')) {
      coreProblem = 'infrastructure deployment pipeline bottlenecks';
    }

    let achievement = 'structuring modular architectures to reduce codebase overhead';
    if (analysis.hasTests && analysis.hasCICD) {
      achievement = 'enforcing rigorous code standards and automated workflow checks';
    } else if (analysis.hasTests) {
      achievement = 'ensuring robust system reliability with comprehensive testing checks';
    } else if (analysis.hasCICD) {
      achievement = 'streamlining deployment workflows through integrated CI pipelines';
    } else if (analysis.hasDocker) {
      achievement = 'standardizing running processes across local and staging environments';
    }

    const verb = 'Architected';
    const complexityLabel = analysis.complexity.label;

    const short = RESUME_TEMPLATES.short
      .replace('{projectType}', projectTypeClean)
      .replace('{topTech}', topTech)
      .replace('{coreProblem}', coreProblem);

    const long = RESUME_TEMPLATES.long
      .replace('{projectType}', projectTypeClean)
      .replace('{techStack}', techStack)
      .replace('{features}', features)
      .replace('{achievement}', achievement);

    const atsOptimized = RESUME_TEMPLATES.atsOptimized
      .replace('{verb}', verb)
      .replace('{projectType}', projectTypeClean)
      .replace('{techList}', techList)
      .replace('{features}', features)
      .replace('{complexityLabel}', complexityLabel)
      .replace('{fileCount}', fileCount.toString());

    const impactFocused = RESUME_TEMPLATES.impactFocused
      .replace('{verb}', verb)
      .replace('{complexityLabel}', complexityLabel)
      .replace('{projectType}', projectTypeClean)
      .replace('{featureCount}', featureCount.toString())
      .replace('{techStack}', techStack)
      .replace('{primaryLanguage}', primaryLanguage)
      .replace('{topTech}', topTechList[1] || primaryLanguage);

    return {
      short,
      long,
      atsOptimized,
      impactFocused,
    };
  }

  /**
   * Estimates project files count based on lines of code metrics.
   */
  private static countFiles(analysis: AnalysisResult): number {
    const estimatedCount = Math.ceil(analysis.estimatedLOC / 180);
    return estimatedCount > 0 ? estimatedCount : 15;
  }
}
