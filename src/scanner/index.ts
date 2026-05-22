import { ScanResult } from '../types/scan.types';
import { DependencyScanner } from './dependencyScanner';
import { FolderScanner } from './folderScanner';
import { ImportScanner } from './importScanner';
import { GitScanner } from './gitScanner';
import { EnvScanner } from './envScanner';
import { logger } from '../utils/logger';

export class Scanner {
  /**
   * Runs all workspace scanners concurrently to build a comprehensive scan result.
   * @param workspacePath Absolute path to the workspace root directory.
   */
  public static async scanWorkspace(workspacePath: string): Promise<ScanResult> {
    logger.info(`Orchestrating scan on workspace: ${workspacePath}`);
    const scannedAt = new Date();

    // Run dependency, folder, env, and git scanning concurrently
    const [depsResult, folderResult, envKeys, gitInfo] = await Promise.all([
      DependencyScanner.scan(workspacePath),
      FolderScanner.scan(workspacePath),
      EnvScanner.scan(workspacePath),
      GitScanner.scan(workspacePath),
    ]);

    // Import scanning uses the file tree constructed by the folder scanner
    const imports = await ImportScanner.scan(workspacePath, folderResult.fileTree);

    // Build raw files map for project files (like readme or main script)
    const rawFiles: Record<string, string> = {};

    return {
      workspacePath,
      dependencies: depsResult.dependencies,
      devDependencies: depsResult.devDependencies,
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
