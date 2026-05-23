import { exec } from 'child_process';
import { promisify } from 'util';

import type { GitInfo } from '../types/scan.types';

import { logger } from '../utils/logger';

const execAsync = promisify(exec);

/**
 * Scans the workspace directory to retrieve Git repository metadata.
 */
export class GitScanner {
  /**
   * Scans Git metadata in the workspace folder.
   *
   * @param workspaceRoot - The absolute path of the workspace folder root
   * @returns Promise resolving to GitInfo object or null if git is not initialized
   */
  public static async scan(workspaceRoot: string): Promise<GitInfo | null> {
    logger.info('[GitScanner] Starting Git repository metadata scan');
    try {
      await this.runGitCommand('git rev-parse --is-inside-work-tree', workspaceRoot);
    } catch {
      logger.debug('[GitScanner] Git not initialized in this workspace folder');
      return null;
    }

    try {
      const remoteUrl = await this.runGitCommand('git remote get-url origin', workspaceRoot).catch(() => null);
      const currentBranch = await this.runGitCommand('git branch --show-current', workspaceRoot).catch(() => null);
      const commitCountString = await this.runGitCommand('git rev-list --count HEAD', workspaceRoot).catch(() => '0');
      const commitCount = parseInt(commitCountString, 10) || 0;
      const lastCommitDate = await this.runGitCommand('git log -1 --format=%cd --date=short', workspaceRoot).catch(() => null);
      const authorName = await this.runGitCommand('git log -1 --format=%an', workspaceRoot).catch(() => null);

      logger.info(`[GitScanner] Git scan completed — branch: ${currentBranch || 'unknown'}, commits: ${commitCount}`);
      return {
        remoteUrl,
        currentBranch,
        commitCount,
        lastCommitDate,
        authorName
      };
    } catch (error) {
      logger.debug(`[GitScanner] Failed to parse Git information: ${error instanceof Error ? error.message : String(error)}`);
      return null;
    }
  }

  /**
   * Helper utility executing a shell git command asynchronously.
   */
  private static async runGitCommand(command: string, cwd: string): Promise<string> {
    const { stdout } = await execAsync(command, { cwd });
    return stdout.trim();
  }
}
