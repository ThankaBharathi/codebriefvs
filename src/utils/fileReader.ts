import * as vscode from 'vscode';

import { logger } from './logger';

/**
 * Reads the text content of a file using VS Code workspace filesystem API.
 * Returns an empty string on read failure.
 *
 * @param fileUri - The URI identifier of the target file
 * @returns Promise resolving to text content or empty string
 */
export async function readFileContent(fileUri: vscode.Uri): Promise<string> {
  try {
    logger.debug(`[FileReader] Accessing file content at: ${fileUri.fsPath}`);
    const rawBytes = await vscode.workspace.fs.readFile(fileUri);
    return new TextDecoder('utf-8').decode(rawBytes);
  } catch (error) {
    logger.debug(`[FileReader] Failed to read file content at ${fileUri.fsPath}: ${error instanceof Error ? error.message : String(error)}`);
    return '';
  }
}

/**
 * Assesses whether a file exists at a designated URI location.
 *
 * @param fileUri - Target file URI location
 * @returns Promise resolving to boolean evaluation
 */
export async function fileExists(fileUri: vscode.Uri): Promise<boolean> {
  try {
    const fileStat = await vscode.workspace.fs.stat(fileUri);
    return fileStat.type === vscode.FileType.File;
  } catch {
    return false;
  }
}

/**
 * Evaluates whether a directory folder exists at a designated URI location.
 *
 * @param directoryUri - Target directory URI location
 * @returns Promise resolving to boolean evaluation
 */
export async function dirExists(directoryUri: vscode.Uri): Promise<boolean> {
  try {
    const fileStat = await vscode.workspace.fs.stat(directoryUri);
    return fileStat.type === vscode.FileType.Directory;
  } catch {
    return false;
  }
}
