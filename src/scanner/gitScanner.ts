import { exec } from 'child_process';
import { GitInfo } from '../types/scan.types';
import { logger } from '../utils/logger';

export class GitScanner {
  /**
   * Scans git metadata in the workspace folder.
   * @param workspaceRoot Absolute path to workspace root.
   * @returns GitInfo object or null if git is not available or initialized.
   */
  public static async scan(workspaceRoot: string): Promise<GitInfo | null> {
    logger.info('Starting Git repository metadata scan...');
    try {
      // First check if git is initialized by running git status
      await this.runGitCommand('git rev-parse --is-inside-work-tree', workspaceRoot);
    } catch {
      logger.debug('Git not initialized in this workspace folder.');
      return null;
    }

    try {
      const remoteUrl = await this.runGitCommand('git remote get-url origin', workspaceRoot).catch(() => null);
      const currentBranch = await this.runGitCommand('git branch --show-current', workspaceRoot).catch(() => null);
      const commitCountStr = await this.runGitCommand('git rev-list --count HEAD', workspaceRoot).catch(() => '0');
      const commitCount = parseInt(commitCountStr, 10) || 0;
      const lastCommitDate = await this.runGitCommand('git log -1 --format=%cd --date=short', workspaceRoot).catch(() => null);
      const authorName = await this.runGitCommand('git log -1 --format=%an', workspaceRoot).catch(() => null);

      logger.info(`Git scan complete. Found branch: ${currentBranch || 'unknown'}, commits: ${commitCount}`);
      return {
        remoteUrl,
        currentBranch,
        commitCount,
        lastCommitDate,
        authorName
      };
    } catch (err) {
      logger.debug(`Error reading Git info: ${err}`);
      return null;
    }
  }

  private static runGitCommand(command: string, cwd: string): Promise<string> {
    return new Promise((resolve, reject) => {
      exec(command, { cwd }, (error, stdout, stderr) => {
        if (error) {
          reject(error);
        } else {
          resolve(stdout.trim());
        }
      });
    });
  }
}
