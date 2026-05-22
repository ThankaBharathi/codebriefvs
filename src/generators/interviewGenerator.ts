import { AnalysisResult, InterviewTalkingPoint } from '../types/index';
import { INTERVIEW_TOPICS } from '../constants/templates';
import { logger } from '../utils/logger';

export class InterviewGenerator {
  /**
   * Generates custom STAR-format interview talking points.
   */
  public static generate(analysis: AnalysisResult): InterviewTalkingPoint[] {
    logger.info('Generating STAR interview talking points');

    const projectName = analysis.projectName;
    const architecture = analysis.architecture.toUpperCase();
    
    const topTechList = [...analysis.techStack.allDetected];
    if (topTechList.length === 0) {
      topTechList.push(analysis.primaryLanguage);
    }
    const tech = topTechList.slice(0, 3).join(', ');

    // Context heuristic
    let context = 'standard project workspaces';
    if (analysis.projectType.includes('blockchain') || analysis.projectType.includes('web3')) {
      context = 'decentralized dapp environments';
    } else if (analysis.projectType.includes('learning') || analysis.projectType.includes('ai') || analysis.projectType.includes('nlp')) {
      context = 'offline AI engineering setups';
    } else if (analysis.projectType.includes('mobile')) {
      context = 'mobile application development configurations';
    } else if (analysis.projectType.includes('devops')) {
      context = 'CI/CD pipeline diagnostics';
    } else if (analysis.projectType.includes('web') || analysis.projectType.includes('api')) {
      context = 'modern web-app deployments';
    }

    // Outcome heuristic
    let outcome = 'developer collateral extraction gaps';
    if (analysis.projectType.includes('blockchain') || analysis.projectType.includes('web3')) {
      outcome = 'smart contract testing hurdles';
    } else if (analysis.projectType.includes('learning') || analysis.projectType.includes('ai') || analysis.projectType.includes('nlp')) {
      outcome = 'model validation bottlenecks';
    } else if (analysis.projectType.includes('devops')) {
      outcome = 'slow container orchestration cycles';
    } else if (analysis.projectType.includes('web') || analysis.projectType.includes('api')) {
      outcome = 'manual boilerplate and documentation gaps';
    }

    const fileCount = Math.ceil(analysis.estimatedLOC / 180) || 20;

    return INTERVIEW_TOPICS.map((topicTemplate) => {
      // 1. Explanation template replacements
      let explanation = topicTemplate.explanation
        .replace('{architecture}', architecture);

      // 2. Follow up template replacements
      let likelyFollowUp = topicTemplate.likelyFollowUp
        .replace('{architecture}', architecture);

      // 3. Suggested answer template replacements
      let suggestedAnswer = topicTemplate.suggestedAnswer
        .replace('{context}', context)
        .replace('{projectName}', projectName)
        .replace('{tech}', tech)
        .replace('{outcome}', outcome)
        .replace('{architecture}', architecture)
        .replace('{fileCount}', fileCount.toString());

      return {
        topic: topicTemplate.topic,
        explanation,
        likelyFollowUp,
        suggestedAnswer,
      };
    });
  }
}
