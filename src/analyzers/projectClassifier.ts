import type { ScanResult, FileTreeNode } from '../types/scan.types';
import type { ProjectType } from '../types/analysis.types';

import { PROJECT_TYPE_RULES } from '../constants/techRules';

import { logger } from '../utils/logger';

/**
 * Classifies workspace projects into specific technology categories using rule scoring and fallbacks.
 */
export class ProjectClassifier {
  /**
   * Classifies the workspace into a specific ProjectType.
   *
   * @param scanResult - Comprehensive raw workspace scan result
   * @returns Resolved project classification type
   */
  public static classify(scanResult: ScanResult): ProjectType {
    logger.info('[ProjectClassifier] Classifying project type based on rules and folder structures');

    const candidatePackages = new Set<string>();

    Object.keys(scanResult.dependencies).forEach((dependency) => candidatePackages.add(dependency.toLowerCase()));
    Object.keys(scanResult.devDependencies).forEach((dependency) => candidatePackages.add(dependency.toLowerCase()));

    scanResult.imports.forEach((importRecord) => {
      const moduleName = importRecord.moduleName.trim().toLowerCase();
      if (moduleName && !moduleName.startsWith('.') && !moduleName.startsWith('/')) {
        candidatePackages.add(moduleName);
        
        let baseModuleName = moduleName;
        if (moduleName.startsWith('@')) {
          baseModuleName = moduleName.split('/').slice(0, 2).join('/');
        } else {
          const firstPart = moduleName.split('/')[0];
          baseModuleName = firstPart.split('.')[0];
        }
        candidatePackages.add(baseModuleName);
      }
    });

    const folders: string[] = [];
    const files: string[] = [];
    this.flattenTree(scanResult.fileTree, folders, files);

    let bestType: ProjectType = 'unknown';
    let highestScore = 0;

    PROJECT_TYPE_RULES.forEach((classificationRule) => {
      const matchedRequired = classificationRule.requiredAny.filter((packageName) => candidatePackages.has(packageName.toLowerCase()));

      if (classificationRule.requiredAny.length > 0 && matchedRequired.length === 0) {
        return;
      }

      let score = 0;

      score += matchedRequired.length * 10;

      const matchedBoostPkgs = classificationRule.boost.filter((packageName) => candidatePackages.has(packageName.toLowerCase()));
      score += matchedBoostPkgs.length * 5;

      classificationRule.boost.forEach((term) => {
        const termLower = term.toLowerCase();

        folders.forEach((folder) => {
          if (folder.toLowerCase().includes(termLower)) {
            score += 3;
          }
        });

        files.forEach((file) => {
          if (file.toLowerCase().includes(termLower)) {
            score += 3;
          }
        });
      });

      logger.debug(`[ProjectClassifier] Project classification score for '${classificationRule.type}': ${score}`);

      if (score > highestScore) {
        highestScore = score;
        bestType = classificationRule.type;
      }
    });

    if (highestScore === 0) {
      bestType = this.runFallbackHeuristics(folders, files, candidatePackages);
      logger.info(`[ProjectClassifier] No high-scoring matches. Fallback heuristic classified project as: ${bestType}`);
    } else {
      logger.info(`[ProjectClassifier] Project classified as '${bestType}' with score: ${highestScore}`);
    }

    return bestType;
  }

  /**
   * Recursively flattens the file tree into folders and files lists.
   */
  private static flattenTree(nodes: FileTreeNode[], folders: string[], files: string[]): void {
    const traverse = (node: FileTreeNode): void => {
      if (node.type === 'directory') {
        folders.push(node.name);
        if (node.children) {
          node.children.forEach(traverse);
        }
      } else {
        files.push(node.name);
      }
    };
    nodes.forEach(traverse);
  }

  /**
   * Fallback heuristics using file extensions and standard directory names.
   */
  private static runFallbackHeuristics(
    folders: string[],
    files: string[],
    candidatePackages: Set<string>
  ): ProjectType {
    const fileExtensions = new Set<string>();
    files.forEach((file) => {
      const parts = file.split('.');
      if (parts.length > 1) {
        fileExtensions.add(parts[parts.length - 1].toLowerCase());
      }
    });

    const foldersLower = folders.map((folder) => folder.toLowerCase());
    const filesLower = files.map((file) => file.toLowerCase());

    if (fileExtensions.has('sol') || foldersLower.includes('contracts') || filesLower.includes('hardhat.config.js')) {
      return 'web3-blockchain';
    }

    if (fileExtensions.has('swift') || fileExtensions.has('kt') || foldersLower.includes('ios') || foldersLower.includes('android')) {
      return 'mobile';
    }

    if (filesLower.includes('dockerfile') || filesLower.includes('docker-compose.yml') || foldersLower.includes('.github') || filesLower.includes('tf')) {
      return 'devops-infra';
    }

    if (fileExtensions.has('ipynb')) {
      return 'machine-learning';
    }

    const hasPackageJson = filesLower.includes('package.json');
    if (hasPackageJson) {
      const hasFrontendDir = foldersLower.includes('frontend') || foldersLower.includes('client') || foldersLower.includes('src/components');
      const hasBackendDir = foldersLower.includes('backend') || foldersLower.includes('server') || foldersLower.includes('src/controllers') || foldersLower.includes('src/routes');

      if (hasFrontendDir && hasBackendDir) {
        return 'fullstack-web';
      }
      if (hasBackendDir) {
        return 'backend-api';
      }
      return 'frontend-web';
    }

    if (fileExtensions.has('go') && (foldersLower.includes('cmd') || foldersLower.includes('pkg'))) {
      return 'backend-api';
    }
    if (fileExtensions.has('rs') && filesLower.includes('cargo.toml')) {
      return 'backend-api';
    }

    if (fileExtensions.has('sh') || fileExtensions.has('py')) {
      return 'cli-tool';
    }

    return 'unknown';
  }
}
