import type { ScanResult } from '../types/scan.types';

import { logger } from '../utils/logger';

import { DependencyScanner } from './dependencyScanner';
import { FolderScanner } from './folderScanner';
import { ImportScanner } from './importScanner';
import { GitScanner } from './gitScanner';
import { EnvScanner } from './envScanner';

/**
 * Entry facade class for running all workspace scanning modules concurrently.
 */
export class Scanner {
  /**
   * Executes all workspace scans concurrently to generate a unified raw ScanResult.
   *
   * @param workspacePath - The absolute path of the workspace folder root
   * @returns Promise resolving to a comprehensive ScanResult object
   */
  public static async scanWorkspace(workspacePath: string): Promise<ScanResult> {
    logger.info(`[Scanner] Orchestrating scan on workspace: ${workspacePath}`);
    const scannedAt = new Date();

    const [dependencyResult, folderResult, envKeys, gitInfo] = await Promise.all([
      DependencyScanner.scan(workspacePath),
      FolderScanner.scan(workspacePath),
      EnvScanner.scan(workspacePath),
      GitScanner.scan(workspacePath),
    ]);

    const imports = await ImportScanner.scan(workspacePath, folderResult.fileTree);
    const rawFiles: Record<string, string> = {};

    return {
      workspacePath,
      dependencies: dependencyResult.dependencies,
      devDependencies: dependencyResult.devDependencies,
      fileTree: folderResult.fileTree,
      imports,
      gitInfo,
      envKeys,
      rawFiles,
      scannedAt
    };
  }
}

export * from './dependencyScanner';
export * from './folderScanner';
export * from './importScanner';
export * from './gitScanner';
export * from './envScanner';
