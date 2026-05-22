import { ScanResult, FileTreeNode } from '../types/scan.types';
import { ArchitecturePattern } from '../types/analysis.types';
import { logger } from '../utils/logger';

export class ArchitectureAnalyzer {
  /**
   * Identifies the architectural pattern of the workspace.
   * @param scanResult The scan result.
   */
  public static analyze(scanResult: ScanResult): ArchitecturePattern {
    logger.info('Analyzing architectural pattern of the workspace');

    const folders: string[] = [];
    const files: string[] = [];
    this.flattenTree(scanResult.fileTree, folders, files);

    const foldersLower = folders.map((f) => f.toLowerCase());
    const filesLower = files.map((f) => f.toLowerCase());

    // 1. Monorepo detection
    const isMonorepo = 
      filesLower.includes('pnpm-workspace.yaml') ||
      filesLower.includes('lerna.json') ||
      foldersLower.includes('packages') ||
      (filesLower.includes('package.json') && this.checkPackageJsonWorkspaces(scanResult));

    if (isMonorepo) {
      logger.info('Architectural pattern detected: monorepo');
      return 'monorepo';
    }

    // 2. Microservices detection
    const isMicroservices =
      (foldersLower.includes('services') && foldersLower.some(f => f !== 'services' && (f.endsWith('service') || f.endsWith('-service')))) ||
      (foldersLower.includes('apps') && !isMonorepo) ||
      (filesLower.some((f) => f === 'docker-compose.yml' || f === 'docker-compose.yaml') &&
       (foldersLower.includes('auth-service') || foldersLower.includes('user-service') || foldersLower.includes('api-gateway') || foldersLower.some(f => f.endsWith('-service'))));

    if (isMicroservices) {
      logger.info('Architectural pattern detected: microservices');
      return 'microservices';
    }

    // 3. Serverless detection
    const isServerless =
      filesLower.includes('serverless.yml') ||
      filesLower.includes('serverless.yaml') ||
      filesLower.includes('sst.config.ts') ||
      filesLower.includes('template.yaml') || // AWS SAM
      foldersLower.includes('functions') ||
      foldersLower.includes('lambdas');

    if (isServerless) {
      logger.info('Architectural pattern detected: serverless');
      return 'serverless';
    }

    // 4. MVC detection
    const hasControllers = foldersLower.includes('controllers') || foldersLower.includes('controller');
    const hasModels = foldersLower.includes('models') || foldersLower.includes('model');
    const hasViews = foldersLower.includes('views') || foldersLower.includes('templates') || foldersLower.includes('pages');
    
    if (hasControllers && hasModels && hasViews) {
      logger.info('Architectural pattern detected: mvc');
      return 'mvc';
    }

    // 5. Layered Architecture detection (Clean Architecture / Hexagonal / DDD)
    const hasRepositories = foldersLower.includes('repositories') || foldersLower.includes('repository');
    const hasServices = foldersLower.includes('services') || foldersLower.includes('service');
    const hasDomain = foldersLower.includes('domain') || foldersLower.includes('core');
    const hasInfra = foldersLower.includes('infrastructure') || foldersLower.includes('infra');

    if ((hasRepositories && hasServices) || (hasDomain && hasInfra)) {
      logger.info('Architectural pattern detected: layered');
      return 'layered';
    }

    // 6. Event-Driven detection
    const isEventDriven =
      foldersLower.includes('events') ||
      foldersLower.includes('subscribers') ||
      foldersLower.includes('publishers') ||
      foldersLower.includes('consumers') ||
      foldersLower.includes('queues') ||
      Object.keys(scanResult.dependencies).some((dep) =>
        ['kafkajs', 'amqplib', 'bull', 'bullmq', 'mqtt'].includes(dep.toLowerCase())
      );

    if (isEventDriven) {
      logger.info('Architectural pattern detected: event-driven');
      return 'event-driven';
    }

    // 7. JAMstack detection
    const isJamstack =
      filesLower.includes('netlify.toml') ||
      filesLower.includes('vercel.json') ||
      Object.keys(scanResult.dependencies).some((dep) =>
        ['gatsby', 'astro', 'hugo', 'eleventy', 'jekyll', 'next'].includes(dep.toLowerCase())
      ) && !hasControllers; // Next.js API routes are common but traditional controllers represent monolith

    if (isJamstack) {
      logger.info('Architectural pattern detected: jamstack');
      return 'jamstack';
    }

    // 8. Monolith fallback
    // If it's backend/fullstack and not serverless/microservices/monorepo, it's likely a monolith
    const isMonolith =
      foldersLower.includes('src') ||
      foldersLower.includes('app') ||
      filesLower.includes('package.json') ||
      filesLower.includes('requirements.txt') ||
      filesLower.includes('go.mod');

    if (isMonolith) {
      logger.info('Architectural pattern detected: monolith (fallback)');
      return 'monolith';
    }

    logger.info('Architectural pattern detected: unknown');
    return 'unknown';
  }

  /**
   * Flatten helper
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
   * Helper to check if workspaces are defined in package.json
   */
  private static checkPackageJsonWorkspaces(scanResult: ScanResult): boolean {
    // Note: rawFiles of package.json isn't loaded directly in ScanResult in the scanner,
    // but the workspace check is usually handled by folders/files scan or other config.
    // If we ever cache package.json raw text in scanResult, we would parse it here.
    // For now, return false to let file tree checks handle it, or check folders like 'packages'.
    return false;
  }
}
