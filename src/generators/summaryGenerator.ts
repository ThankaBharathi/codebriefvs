import { AnalysisResult } from '../types/analysis.types';
import { logger } from '../utils/logger';

export class SummaryGenerator {
  /**
   * Generates a structured project summary in markdown.
   */
  public static generate(analysis: AnalysisResult): string {
    logger.info('Generating structured project summary');

    const tech = analysis.techStack;
    const formatList = (items: string[]) => items.length > 0 ? items.join(', ') : '_None detected_';

    const featureLines = analysis.features.length > 0
      ? analysis.features.map((f) => `- **${f.name}** (Confidence: _${f.confidence}_)
  - _Detected from_: ${f.detectedFrom}`).join('\n')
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
| **Has Tests** | ${analysis.hasTests ? '✅ Yes' : '❌ No'} |
| **Has CI/CD** | ${analysis.hasCICD ? '✅ Yes' : '❌ No'} |
| **Has Docker** | ${analysis.hasDocker ? '✅ Yes' : '❌ No'} |`;

    return `# CodeBrief Project Summary: ${analysis.projectName}

## Overview

${metadataTable}

## Technical Stack

- **Frontend**: ${formatList(tech.frontend)}
- **Backend**: ${formatList(tech.backend)}
- **Database / Persistence**: ${formatList(tech.database)}
- **AI / ML / Data Science**: ${formatList(tech.ai_ml)}
- **DevOps / Hosting / CI**: ${formatList(tech.devops)}
- **Testing Libraries**: ${formatList(tech.testing)}
- **Mobile / Cross-platform**: ${formatList(tech.mobile)}
- **Web3 / Blockchain**: ${formatList(tech.blockchain)}

## Key Identified Features

${featureLines}

## Complexity Justification

_${analysis.complexity.justification}_
`;
  }
}
