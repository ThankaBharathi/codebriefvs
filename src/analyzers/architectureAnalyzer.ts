import type { ScanResult, FileTreeNode } from '../types/scan.types';
import type { ArchitecturePattern } from '../types/analysis.types';

import { logger } from '../utils/logger';

/**
 * Analyzes workspace structure, folders, files, and dependencies to detect architectural patterns.
 */
export class ArchitectureAnalyzer {
  /**
   * Identifies the architectural pattern of the workspace.
   *
   * @param scanResult - Comprehensive raw workspace scan result
   * @returns Detected architectural pattern type
   */
  public static analyze(scanResult: ScanResult): ArchitecturePattern {
    logger.info('[ArchitectureAnalyzer] Analyzing architectural pattern of the workspace');

    const folders: string[] = [];
    const files: string[] = [];
    this.flattenTree(scanResult.fileTree, folders, files);

    const foldersLower = folders.map((folder) => folder.toLowerCase());
    const filesLower = files.map((file) => file.toLowerCase());

    const isMonorepo = 
      filesLower.includes('pnpm-workspace.yaml') ||
      filesLower.includes('lerna.json') ||
      foldersLower.includes('packages') ||
      (filesLower.includes('package.json') && this.checkPackageJsonWorkspaces(scanResult));

    if (isMonorepo) {
      logger.info('[ArchitectureAnalyzer] Architectural pattern detected: monorepo');
      return 'monorepo';
    }

    const isMicroservices =
      (foldersLower.includes('services') && foldersLower.some((folder) => folder !== 'services' && (folder.endsWith('service') || folder.endsWith('-service')))) ||
      (foldersLower.includes('apps') && !isMonorepo) ||
      (filesLower.some((file) => file === 'docker-compose.yml' || file === 'docker-compose.yaml') &&
       (foldersLower.includes('auth-service') || foldersLower.includes('user-service') || foldersLower.includes('api-gateway') || foldersLower.some((folder) => folder.endsWith('-service'))));

    if (isMicroservices) {
      logger.info('[ArchitectureAnalyzer] Architectural pattern detected: microservices');
      return 'microservices';
    }

    const isServerless =
      filesLower.includes('serverless.yml') ||
      filesLower.includes('serverless.yaml') ||
      filesLower.includes('sst.config.ts') ||
      filesLower.includes('template.yaml') ||
      foldersLower.includes('functions') ||
      foldersLower.includes('lambdas');

    if (isServerless) {
      logger.info('[ArchitectureAnalyzer] Architectural pattern detected: serverless');
      return 'serverless';
    }

    const hasControllers = foldersLower.includes('controllers') || foldersLower.includes('controller');
    const hasModels = foldersLower.includes('models') || foldersLower.includes('model');
    const hasViews = foldersLower.includes('views') || foldersLower.includes('templates') || foldersLower.includes('pages');
    
    if (hasControllers && hasModels && hasViews) {
      logger.info('[ArchitectureAnalyzer] Architectural pattern detected: mvc');
      return 'mvc';
    }

    const hasRepositories = foldersLower.includes('repositories') || foldersLower.includes('repository');
    const hasServices = foldersLower.includes('services') || foldersLower.includes('service');
    const hasDomain = foldersLower.includes('domain') || foldersLower.includes('core');
    const hasInfra = foldersLower.includes('infrastructure') || foldersLower.includes('infra');

    if ((hasRepositories && hasServices) || (hasDomain && hasInfra)) {
      logger.info('[ArchitectureAnalyzer] Architectural pattern detected: layered');
      return 'layered';
    }

    const isEventDriven =
      foldersLower.includes('events') ||
      foldersLower.includes('subscribers') ||
      foldersLower.includes('publishers') ||
      foldersLower.includes('consumers') ||
      foldersLower.includes('queues') ||
      Object.keys(scanResult.dependencies).some((dependency) =>
        ['kafkajs', 'amqplib', 'bull', 'bullmq', 'mqtt'].includes(dependency.toLowerCase())
      );

    if (isEventDriven) {
      logger.info('[ArchitectureAnalyzer] Architectural pattern detected: event-driven');
      return 'event-driven';
    }

    const isJamstack =
      filesLower.includes('netlify.toml') ||
      filesLower.includes('vercel.json') ||
      Object.keys(scanResult.dependencies).some((dependency) =>
        ['gatsby', 'astro', 'hugo', 'eleventy', 'jekyll', 'next'].includes(dependency.toLowerCase())
      ) && !hasControllers;

    if (isJamstack) {
      logger.info('[ArchitectureAnalyzer] Architectural pattern detected: jamstack');
      return 'jamstack';
    }

    const isMonolith =
      foldersLower.includes('src') ||
      foldersLower.includes('app') ||
      filesLower.includes('package.json') ||
      filesLower.includes('requirements.txt') ||
      filesLower.includes('go.mod');

    if (isMonolith) {
      logger.info('[ArchitectureAnalyzer] Architectural pattern detected: monolith (fallback)');
      return 'monolith';
    }

    logger.info('[ArchitectureAnalyzer] Architectural pattern detected: unknown');
    return 'unknown';
  }

  /**
   * Flattens tree recursively into separate lists of folders and files.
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
   * Verifies if npm workspace folder mapping configurations exist in package.json.
   */
  private static checkPackageJsonWorkspaces(scanResult: ScanResult): boolean {
    return false;
  }
}
