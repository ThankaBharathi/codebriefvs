import { TechStack, Feature, ComplexityScore } from '../types/analysis.types';
import { ScanResult, FileTreeNode } from '../types/scan.types';
import { logger } from '../utils/logger';

export class ComplexityScorer {
  /**
   * Calculates the complexity score and generates a professional justification.
   */
  public static calculate(
    scanResult: ScanResult,
    techStack: TechStack,
    features: Feature[],
    estimatedLOC: number,
    hasTests: boolean,
    hasCICD: boolean,
    hasDocker: boolean
  ): ComplexityScore {
    logger.info('Calculating complexity score and writing justification');

    // 1. Tech Diversity Score (0–25)
    const techCount = techStack.allDetected.length;
    let techDiversity = 0;
    if (techCount >= 10) {
      techDiversity = 25;
    } else if (techCount >= 6) {
      techDiversity = 20;
    } else if (techCount >= 3) {
      techDiversity = 12;
    } else if (techCount > 0) {
      techDiversity = 5;
    }

    // 2. Feature Count Score (0–25)
    const featureCount = features.length;
    const featureScore = Math.min(25, featureCount * 4); // 6+ features gets ~24/25

    // 3. Codebase Size Score (0–25)
    let codebaseSize = 0;
    const fileCount = this.countFiles(scanResult.fileTree);

    if (estimatedLOC > 20000 || fileCount > 200) {
      codebaseSize = 25;
    } else if (estimatedLOC > 5000 || fileCount > 50) {
      codebaseSize = 20;
    } else if (estimatedLOC > 1000 || fileCount > 15) {
      codebaseSize = 12;
    } else {
      codebaseSize = 5;
    }

    // 4. Integration Depth Score (0–25)
    let integrationDepth = 0;
    
    // Add points for DevOps / Git
    if (hasDocker) {
      integrationDepth += 5;
    }
    if (hasCICD) {
      integrationDepth += 5;
    }
    if (hasTests) {
      integrationDepth += 5;
    }
    if (techStack.database.length > 0) {
      integrationDepth += 4;
    }
    
    const commitCount = scanResult.gitInfo?.commitCount || 0;
    if (commitCount > 100) {
      integrationDepth += 6;
    } else if (commitCount > 20) {
      integrationDepth += 3;
    }

    // Double check caps
    integrationDepth = Math.min(25, integrationDepth);

    // Sum total
    const total = Math.min(100, Math.max(1, techDiversity + featureScore + codebaseSize + integrationDepth));

    // Label determination
    let label: 'Beginner' | 'Intermediate' | 'Advanced' | 'Expert';
    if (total <= 25) {
      label = 'Beginner';
    } else if (total <= 50) {
      label = 'Intermediate';
    } else if (total <= 75) {
      label = 'Advanced';
    } else {
      label = 'Expert';
    }

    // Justification construction
    const details: string[] = [];
    if (techCount > 0) {
      details.push(`${techCount} distinct technologies`);
    }
    if (featureCount > 0) {
      details.push(`${featureCount} core features`);
    }
    if (fileCount > 0) {
      details.push(`a codebase of ${fileCount} files (~${estimatedLOC.toLocaleString()} lines of code)`);
    }

    const integrations: string[] = [];
    if (hasDocker) {
      integrations.push('Docker containerization');
    }
    if (hasCICD) {
      integrations.push('CI/CD workflows');
    }
    if (hasTests) {
      integrations.push('unit/integration testing');
    }
    if (commitCount > 0) {
      integrations.push(`a project history of ${commitCount} commits`);
    }

    const integrationStr = integrations.length > 0 
      ? `incorporating ${integrations.join(', ')}`
      : 'with standard file organization';

    const justification = `This project is rated as ${label} (${total}/100) because it contains ${details.join(', ')}, ${integrationStr}.`;

    return {
      total,
      breakdown: {
        techDiversity,
        featureCount: featureScore,
        codebaseSize,
        integrationDepth,
      },
      label,
      justification,
    };
  }

  /**
   * Counts the total number of files in the file tree recursively.
   */
  private static countFiles(nodes: FileTreeNode[]): number {
    let count = 0;
    const traverse = (node: FileTreeNode) => {
      if (node.type === 'file') {
        count++;
      } else if (node.children) {
        node.children.forEach(traverse);
      }
    };
    nodes.forEach(traverse);
    return count;
  }
}
