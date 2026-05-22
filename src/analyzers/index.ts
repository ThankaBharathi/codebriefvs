import { ScanResult, FileTreeNode } from '../types/scan.types';
import { AnalysisResult } from '../types/analysis.types';
import { TechAnalyzer } from './techAnalyzer';
import { FeatureAnalyzer } from './featureAnalyzer';
import { ProjectClassifier } from './projectClassifier';
import { ArchitectureAnalyzer } from './architectureAnalyzer';
import { ComplexityScorer } from './complexityScorer';
import { LanguageAnalyzer } from './languageAnalyzer';
import { getBasename } from '../utils/pathUtils';
import { logger } from '../utils/logger';

export class Analyzer {
  /**
   * Orchestrates the full analysis of the workspace based on the ScanResult.
   * @param scanResult The scan result.
   */
  public static analyze(scanResult: ScanResult): AnalysisResult {
    logger.info(`Starting full workspace analysis for: ${scanResult.workspacePath}`);
    const analyzedAt = new Date();

    // 1. Language breakdown & estimated LOC
    const { languages, primaryLanguage, estimatedLOC } = LanguageAnalyzer.analyze(scanResult.fileTree);

    // 2. Tech stack identification
    const techStack = TechAnalyzer.analyze(scanResult, languages);

    // 3. Feature detection
    const features = FeatureAnalyzer.analyze(scanResult);

    // 4. Project classification
    const projectType = ProjectClassifier.classify(scanResult);

    // 5. Architectural pattern detection
    const architecture = ArchitectureAnalyzer.analyze(scanResult);

    // Helper: flatten tree to check for specific files/folders
    const folders: string[] = [];
    const files: string[] = [];
    this.flattenTree(scanResult.fileTree, folders, files);

    const foldersLower = folders.map((f) => f.toLowerCase());
    const filesLower = files.map((f) => f.toLowerCase());

    // 6. Detect Boolean Indicators
    const hasDocker =
      filesLower.includes('dockerfile') ||
      filesLower.includes('docker-compose.yml') ||
      filesLower.includes('docker-compose.yaml');

    const hasCICD =
      foldersLower.includes('.github') ||
      filesLower.includes('.gitlab-ci.yml') ||
      filesLower.includes('jenkinsfile') ||
      foldersLower.includes('.circleci');

    const hasDocumentation =
      filesLower.includes('readme.md') ||
      filesLower.includes('readme.txt') ||
      foldersLower.includes('docs') ||
      foldersLower.includes('doc');

    const hasTests =
      techStack.testing.length > 0 ||
      foldersLower.includes('test') ||
      foldersLower.includes('tests') ||
      foldersLower.includes('__tests__') ||
      filesLower.some((f) => f.includes('.test.') || f.includes('.spec.') || f.startsWith('test_'));

    // 7. Complexity scoring
    const complexity = ComplexityScorer.calculate(
      scanResult,
      techStack,
      features,
      estimatedLOC,
      hasTests,
      hasCICD,
      hasDocker
    );

    // 8. Extract project name
    const projectName = getBasename(scanResult.workspacePath) || 'unnamed-project';

    logger.info(`Successfully completed analysis for: ${projectName}`);

    return {
      projectType,
      projectName,
      techStack,
      architecture,
      features,
      complexity,
      primaryLanguage,
      estimatedLOC,
      gitInfo: scanResult.gitInfo,
      hasTests,
      hasDocumentation,
      hasCICD,
      hasDocker,
      analyzedAt,
    };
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
}

export * from './techAnalyzer';
export * from './featureAnalyzer';
export * from './projectClassifier';
export * from './architectureAnalyzer';
export * from './complexityScorer';
export * from './languageAnalyzer';
