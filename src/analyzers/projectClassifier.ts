import { ScanResult, FileTreeNode } from '../types/scan.types';
import { ProjectType } from '../types/analysis.types';
import { PROJECT_TYPE_RULES } from '../constants/techRules';
import { logger } from '../utils/logger';

export class ProjectClassifier {
  /**
   * Classifies the workspace into a specific ProjectType.
   * @param scanResult The scan result.
   */
  public static classify(scanResult: ScanResult): ProjectType {
    logger.info('Classifying project type based on rules and folder structures');

    const candidatePackages = new Set<string>();

    // Add npm dependencies
    Object.keys(scanResult.dependencies).forEach((dep) => candidatePackages.add(dep.toLowerCase()));
    Object.keys(scanResult.devDependencies).forEach((dep) => candidatePackages.add(dep.toLowerCase()));

    // Add imports
    scanResult.imports.forEach((imp) => {
      const mod = imp.moduleName.trim().toLowerCase();
      if (mod && !mod.startsWith('.') && !mod.startsWith('/')) {
        candidatePackages.add(mod);
        // Add scope or sub-module root
        let base = mod;
        if (mod.startsWith('@')) {
          base = mod.split('/').slice(0, 2).join('/');
        } else {
          const firstPart = mod.split('/')[0];
          base = firstPart.split('.')[0];
        }
        candidatePackages.add(base);
      }
    });

    // Flatten file tree for file/folder name analysis
    const folders: string[] = [];
    const files: string[] = [];
    this.flattenTree(scanResult.fileTree, folders, files);

    let bestType: ProjectType = 'unknown';
    let highestScore = 0;

    // Evaluate each rule
    PROJECT_TYPE_RULES.forEach((rule) => {
      // Find matching required packages
      const matchedRequired = rule.requiredAny.filter((pkg) => candidatePackages.has(pkg.toLowerCase()));

      // If a rule requires specific packages and none are found, skip scoring for this rule
      if (rule.requiredAny.length > 0 && matchedRequired.length === 0) {
        return;
      }

      let score = 0;

      // Base score: 10 points per matched required package
      score += matchedRequired.length * 10;

      // Boost score: 5 points per matched boost package
      const matchedBoostPkgs = rule.boost.filter((pkg) => candidatePackages.has(pkg.toLowerCase()));
      score += matchedBoostPkgs.length * 5;

      // Context boost: Check folder and file name matches for boost terms
      rule.boost.forEach((term) => {
        const termLower = term.toLowerCase();

        // 3 points per folder matching boost term
        folders.forEach((folder) => {
          if (folder.toLowerCase().includes(termLower)) {
            score += 3;
          }
        });

        // 3 points per file matching boost term
        files.forEach((file) => {
          if (file.toLowerCase().includes(termLower)) {
            score += 3;
          }
        });
      });

      logger.debug(`Project classification score for '${rule.type}': ${score}`);

      if (score > highestScore) {
        highestScore = score;
        bestType = rule.type;
      }
    });

    // Fallbacks if no score was higher than 0
    if (highestScore === 0) {
      bestType = this.runFallbackHeuristics(folders, files, candidatePackages);
      logger.info(`No high-scoring matches. Fallback heuristic classified project as: ${bestType}`);
    } else {
      logger.info(`Project classified as '${bestType}' with score: ${highestScore}`);
    }

    return bestType;
  }

  /**
   * Helper to recursively flatten the file tree into folders and files lists.
   */
  private static flattenTree(nodes: FileTreeNode[], folders: string[], files: string[]): void {
    const traverse = (node: FileTreeNode) => {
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

    const foldersLower = folders.map((f) => f.toLowerCase());
    const filesLower = files.map((f) => f.toLowerCase());

    // 1. Web3 / Solidity fallback
    if (fileExtensions.has('sol') || foldersLower.includes('contracts') || filesLower.includes('hardhat.config.js')) {
      return 'web3-blockchain';
    }

    // 2. Mobile fallback
    if (fileExtensions.has('swift') || fileExtensions.has('kt') || foldersLower.includes('ios') || foldersLower.includes('android')) {
      return 'mobile';
    }

    // 3. DevOps fallback
    if (filesLower.includes('dockerfile') || filesLower.includes('docker-compose.yml') || foldersLower.includes('.github') || filesLower.includes('tf')) {
      return 'devops-infra';
    }

    // 4. ML/Python fallbacks
    if (fileExtensions.has('ipynb')) {
      return 'machine-learning';
    }

    // 5. Frontend vs Backend vs Fullstack Node heuristic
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

    // 6. Generic Backend heuristics for Go, Rust, Java
    if (fileExtensions.has('go') && (foldersLower.includes('cmd') || foldersLower.includes('pkg'))) {
      return 'backend-api';
    }
    if (fileExtensions.has('rs') && filesLower.includes('cargo.toml')) {
      return 'backend-api';
    }

    // 7. General script/CLI project
    if (fileExtensions.has('sh') || fileExtensions.has('py')) {
      return 'cli-tool';
    }

    return 'unknown';
  }
}
