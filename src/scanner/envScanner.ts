import * as vscode from 'vscode';

import { readFileContent, fileExists } from '../utils/fileReader';
import { getWorkspaceUri } from '../utils/pathUtils';
import { logger } from '../utils/logger';

/**
 * Scans the workspace folder structure for environment file configurations.
 */
export class EnvScanner {
  /**
   * Scans the workspace for environment variable keys from .env.example or .env.
   * Prioritizes configuration example templates (.env.example) to safeguard secrets.
   *
   * @param workspaceRoot - The absolute path of the workspace folder root
   * @returns Promise resolving to an array of environment variable keys
   */
  public static async scan(workspaceRoot: string): Promise<string[]> {
    logger.info('[EnvScanner] Starting environment variable scan');
    const variableKeys: string[] = [];

    let fileUri = getWorkspaceUri(workspaceRoot, '.env.example');
    if (!(await fileExists(fileUri))) {
      fileUri = getWorkspaceUri(workspaceRoot, '.env');
      if (!(await fileExists(fileUri))) {
        logger.debug('[EnvScanner] No .env.example or .env file found in workspace');
        return [];
      }
    }

    try {
      logger.info(`[EnvScanner] Reading environment config file: ${fileUri.fsPath}`);
      const content = await readFileContent(fileUri);
      const lines = content.split(/\r?\n/);

      for (const line of lines) {
        const trimmed = line.trim();
        if (!trimmed || trimmed.startsWith('#')) {
          continue;
        }

        const parts = trimmed.split('=');
        const key = parts[0]?.trim();
        if (key && !key.startsWith('#') && /^[a-zA-Z_][a-zA-Z0-9_]*$/.test(key)) {
          variableKeys.push(key);
        }
      }
    } catch (error) {
      logger.debug(`[EnvScanner] Failed to parse environment file: ${error instanceof Error ? error.message : String(error)}`);
    }

    logger.info(`[EnvScanner] Environment scan completed — ${variableKeys.length} keys detected`);
    return variableKeys;
  }
}
