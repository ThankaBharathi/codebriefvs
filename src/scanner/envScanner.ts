import * as vscode from 'vscode';
import { readFileContent, fileExists } from '../utils/fileReader';
import { getWorkspaceUri } from '../utils/pathUtils';
import { logger } from '../utils/logger';

export class EnvScanner {
  /**
   * Scans the workspace for environment variable keys from .env.example or .env.
   * @param workspaceRoot Absolute path to workspace root.
   */
  public static async scan(workspaceRoot: string): Promise<string[]> {
    logger.info('Starting environment variable scan...');
    const keys: string[] = [];

    // Prioritize .env.example over .env for privacy reasons
    let uri = getWorkspaceUri(workspaceRoot, '.env.example');
    if (!(await fileExists(uri))) {
      uri = getWorkspaceUri(workspaceRoot, '.env');
      if (!(await fileExists(uri))) {
        logger.debug('No .env.example or .env file found in workspace.');
        return [];
      }
    }

    try {
      logger.info(`Reading environment file: ${uri.fsPath}`);
      const content = await readFileContent(uri);
      const lines = content.split(/\r?\n/);

      for (const line of lines) {
        const trimmed = line.trim();
        // Skip comments and empty lines
        if (!trimmed || trimmed.startsWith('#')) {
          continue;
        }

        // Matches KEY=VALUE or KEY = VALUE
        const parts = trimmed.split('=');
        const key = parts[0]?.trim();
        if (key && !key.startsWith('#') && /^[a-zA-Z_][a-zA-Z0-9_]*$/.test(key)) {
          keys.push(key);
        }
      }
    } catch (err) {
      logger.debug(`Error reading environment file: ${err}`);
    }

    logger.info(`Environment scan complete. Found ${keys.length} keys.`);
    return keys;
  }
}
