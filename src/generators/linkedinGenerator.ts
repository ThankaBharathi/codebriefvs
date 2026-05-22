import { AnalysisResult, LinkedInPost } from '../types/index';
import { LINKEDIN_TEMPLATE } from '../constants/templates';
import { logger } from '../utils/logger';

export class LinkedinGenerator {
  /**
   * Generates a tailored LinkedIn post sharing details of the project.
   */
  public static generate(analysis: AnalysisResult): LinkedInPost {
    logger.info('Generating LinkedIn post content');

    const projectTypeClean = analysis.projectType.replace(/-/g, ' ');
    const projectName = analysis.projectName;

    // 1. Build the intro
    const intro = LINKEDIN_TEMPLATE.intro
      .replace('{projectName}', projectName)
      .replace('{projectType}', projectTypeClean);

    // 2. Build the features list
    const featuresList = analysis.features.length > 0
      ? analysis.features.slice(0, 4).map((f) => `• ${f.name}`).join('\n')
      : '• Modular components separating logic and layouts\n• Automated clean environment configuration\n• Structured system architecture';

    // 3. Build the tech stack list
    const topTech = analysis.techStack.allDetected.slice(0, 6);
    if (topTech.length === 0) {
      topTech.push(analysis.primaryLanguage);
    }
    const techList = topTech.map((t) => `• ${t}`).join('\n');

    // 4. Generate dynamic hashtags
    const hashtagsSet = new Set<string>(['#coding', '#softwareengineering', '#buildinpublic']);
    
    // Add language tag
    const lang = analysis.primaryLanguage.toLowerCase();
    if (lang === 'typescript') {
      hashtagsSet.add('#typescript');
    } else if (lang === 'javascript') {
      hashtagsSet.add('#javascript');
    } else if (lang === 'python') {
      hashtagsSet.add('#python');
    } else if (lang === 'go') {
      hashtagsSet.add('#golang');
    } else if (lang === 'rust') {
      hashtagsSet.add('#rustlang');
    }

    // Add stack tags
    const type = analysis.projectType;
    if (type.includes('web')) {
      hashtagsSet.add('#webdevelopment');
      hashtagsSet.add('#fullstack');
    } else if (type.includes('learning') || type.includes('ai') || type.includes('nlp')) {
      hashtagsSet.add('#machinelearning');
      hashtagsSet.add('#ai');
    } else if (type.includes('blockchain') || type.includes('web3')) {
      hashtagsSet.add('#web3');
      hashtagsSet.add('#blockchain');
    } else if (type.includes('devops')) {
      hashtagsSet.add('#devops');
      hashtagsSet.add('#cloud');
    }

    const hashtags = Array.from(hashtagsSet);

    // 5. Combine body
    const body = `${intro}

${LINKEDIN_TEMPLATE.featuresTitle}
${featuresList}

${LINKEDIN_TEMPLATE.techTitle}
${techList}

${LINKEDIN_TEMPLATE.outro.split('\n\n')[0]}`; // Get body part without default hashtags

    const fullText = `${body}\n\n${hashtags.join(' ')}`;

    return {
      body,
      hashtags,
      fullText,
    };
  }
}
