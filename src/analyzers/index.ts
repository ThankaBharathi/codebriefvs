import type { ScanResult, FileTreeNode } from '../types/scan.types';
import type { AnalysisResult } from '../types/analysis.types';

import { getBasename } from '../utils/pathUtils';
import { logger } from '../utils/logger';

import { TechAnalyzer } from './techAnalyzer';
import { FeatureAnalyzer } from './featureAnalyzer';
import { ProjectClassifier } from './projectClassifier';
import { ArchitectureAnalyzer } from './architectureAnalyzer';
import { ComplexityScorer } from './complexityScorer';
import { LanguageAnalyzer } from './languageAnalyzer';

/**
 * Orchestrator class compiling outputs of various specialized analyzer models.
 */
export class Analyzer {
  /**
   * Orchestrates the full analysis of the workspace based on the ScanResult.
   *
   * @param scanResult - Raw repository scan output
   * @returns Unified AnalysisResult model
   */
  public static analyze(scanResult: ScanResult): AnalysisResult {
    logger.info(`[Analyzer] Starting full workspace analysis for: ${scanResult.workspacePath}`);
    const analyzedAt = new Date();

    const { languages, primaryLanguage, estimatedLOC } = LanguageAnalyzer.analyze(scanResult.fileTree);

    const techStack = TechAnalyzer.analyze(scanResult, languages);

    const features = FeatureAnalyzer.analyze(scanResult);

    const projectType = ProjectClassifier.classify(scanResult);

    const architecture = ArchitectureAnalyzer.analyze(scanResult);

    const folders: string[] = [];
    const files: string[] = [];
    this.flattenTree(scanResult.fileTree, folders, files);

    const foldersLower = folders.map((folder) => folder.toLowerCase());
    const filesLower = files.map((file) => file.toLowerCase());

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
      filesLower.some((file) => file.includes('.test.') || file.includes('.spec.') || file.startsWith('test_'));

    const complexity = ComplexityScorer.calculate(
      scanResult,
      techStack,
      features,
      estimatedLOC,
      hasTests,
      hasCICD,
      hasDocker
    );

    const projectName = getBasename(scanResult.workspacePath) || 'unnamed-project';

    logger.info(`[Analyzer] Successfully completed analysis for: ${projectName}`);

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
}

export * from './techAnalyzer';
export * from './featureAnalyzer';
export * from './projectClassifier';
export * from './architectureAnalyzer';
export * from './complexityScorer';
export * from './languageAnalyzer';
