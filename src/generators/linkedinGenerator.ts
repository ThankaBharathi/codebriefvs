import type { AnalysisResult, LinkedInPost } from '../types/index';

import { LINKEDIN_TEMPLATE } from '../constants/templates';

import { logger } from '../utils/logger';

/**
 * Generates engaging promotional posts and dynamic hashtags for social sharing on LinkedIn.
 */
export class LinkedinGenerator {
  /**
   * Generates a tailored LinkedIn post sharing details of the project.
   *
   * @param analysis - Unified AnalysisResult details model
   * @returns Formatted LinkedIn shares, tags, and post body
   */
  public static generate(analysis: AnalysisResult): LinkedInPost {
    logger.info('[LinkedInGenerator] Generating LinkedIn post content');

    const projectTypeClean = analysis.projectType.replace(/-/g, ' ');
    const projectName = analysis.projectName;

    const intro = LINKEDIN_TEMPLATE.intro
      .replace('{projectName}', projectName)
      .replace('{projectType}', projectTypeClean);

    const featuresList = analysis.features.length > 0
      ? analysis.features.slice(0, 4).map((featureItem) => `• ${featureItem.name}`).join('\n')
      : '• Modular components separating logic and layouts\n• Automated clean environment configuration\n• Structured system architecture';

    const topTech = analysis.techStack.allDetected.slice(0, 6);
    if (topTech.length === 0) {
      topTech.push(analysis.primaryLanguage);
    }
    const techList = topTech.map((techItem) => `• ${techItem}`).join('\n');

    const hashtagsSet = new Set<string>(['#coding', '#softwareengineering', '#buildinpublic']);
    
    const language = analysis.primaryLanguage.toLowerCase();
    if (language === 'typescript') {
      hashtagsSet.add('#typescript');
    } else if (language === 'javascript') {
      hashtagsSet.add('#javascript');
    } else if (language === 'python') {
      hashtagsSet.add('#python');
    } else if (language === 'go') {
      hashtagsSet.add('#golang');
    } else if (language === 'rust') {
      hashtagsSet.add('#rustlang');
    }

    const projectType = analysis.projectType;
    if (projectType.includes('web')) {
      hashtagsSet.add('#webdevelopment');
      hashtagsSet.add('#fullstack');
    } else if (projectType.includes('learning') || projectType.includes('ai') || projectType.includes('nlp')) {
      hashtagsSet.add('#machinelearning');
      hashtagsSet.add('#ai');
    } else if (projectType.includes('blockchain') || projectType.includes('web3')) {
      hashtagsSet.add('#web3');
      hashtagsSet.add('#blockchain');
    } else if (projectType.includes('devops')) {
      hashtagsSet.add('#devops');
      hashtagsSet.add('#cloud');
    }

    const hashtags = Array.from(hashtagsSet);

    const body = `${intro}

${LINKEDIN_TEMPLATE.featuresTitle}
${featuresList}

${LINKEDIN_TEMPLATE.techTitle}
${techList}

${LINKEDIN_TEMPLATE.outro.split('\n\n')[0]}`;

    const fullText = `${body}\n\n${hashtags.join(' ')}`;

    return {
      body,
      hashtags,
      fullText,
    };
  }
}
