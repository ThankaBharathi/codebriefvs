import type { AnalysisResult } from '../types/analysis.types';

import { logger } from '../utils/logger';

/**
 * Generates a comprehensive markdown project overview summary.
 */
export class SummaryGenerator {
  /**
   * Generates a structured project summary in markdown.
   *
   * @param analysis - Unified AnalysisResult details model
   * @returns Structured markdown project overview summary
   */
  public static generate(analysis: AnalysisResult): string {
    logger.info('[SummaryGenerator] Generating structured project summary');

    const technologyStack = analysis.techStack;
    const formatList = (items: string[]): string => items.length > 0 ? items.join(', ') : '_None detected_';

    const featureLines = analysis.features.length > 0
      ? analysis.features.map((featureItem) => `- **${featureItem.name}** (Confidence: _${featureItem.confidence}_)
  - _Detected from_: ${featureItem.detectedFrom}`).join('\n')
      : '_No specific complex features detected._';

    const commitInfo = analysis.gitInfo
      ? `${analysis.gitInfo.commitCount} commits (last active: ${analysis.gitInfo.lastCommitDate || 'N/A'})`
      : '_No Git history detected_';

    const metadataTable = `| Attribute | Details |
| :--- | :--- |
| **Project Name** | ${analysis.projectName} |
| **Project Type** | ${analysis.projectType} |
| **Primary Language** | ${analysis.primaryLanguage} |
| **Architecture Pattern** | ${analysis.architecture.toUpperCase()} |
| **Complexity Rating** | **${analysis.complexity.label}** (${analysis.complexity.total}/100) |
| **Estimated Size** | ~${analysis.estimatedLOC.toLocaleString()} lines of code |
| **Git Repository** | ${commitInfo} |
| **Has Tests** | ${analysis.hasTests ? 'Yes' : 'No'} |
| **Has CI/CD** | ${analysis.hasCICD ? 'Yes' : 'No'} |
| **Has Docker** | ${analysis.hasDocker ? 'Yes' : 'No'} |`;

    return `# DevBrief Project Summary: ${analysis.projectName}

## Overview

${metadataTable}

## Technical Stack

- **Frontend**: ${formatList(technologyStack.frontend)}
- **Backend**: ${formatList(technologyStack.backend)}
- **Database / Persistence**: ${formatList(technologyStack.database)}
- **AI / ML / Data Science**: ${formatList(technologyStack.ai_ml)}
- **DevOps / Hosting / CI**: ${formatList(technologyStack.devops)}
- **Testing Libraries**: ${formatList(technologyStack.testing)}
- **Mobile / Cross-platform**: ${formatList(technologyStack.mobile)}
- **Web3 / Blockchain**: ${formatList(technologyStack.blockchain)}

## Key Identified Features

${featureLines}

## Complexity Justification

_${analysis.complexity.justification}_
`;
  }
}
