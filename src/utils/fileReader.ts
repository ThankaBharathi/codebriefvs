import * as vscode from 'vscode';
import { logger } from './logger';

/**
 * Safely reads the text content of a file using VS Code's workspace filesystem API.
 * @param fileUri The URI of the file to read.
 * @returns The string content of the file, or an empty string if reading fails.
 */
export async function readFileContent(fileUri: vscode.Uri): Promise<string> {
  try {
    logger.debug(`Reading file content: ${fileUri.fsPath}`);
    const rawData = await vscode.workspace.fs.readFile(fileUri);
    return new TextDecoder('utf-8').decode(rawData);
  } catch (error) {
    logger.debug(`Error reading file ${fileUri.fsPath}: ${error}`);
    return '';
  }
}

/**
 * Checks if a file exists at the given URI.
 * @param fileUri The URI of the file to check.
 * @returns A promise that resolves to true if the file exists, false otherwise.
 */
export async function fileExists(fileUri: vscode.Uri): Promise<boolean> {
  try {
    const stat = await vscode.workspace.fs.stat(fileUri);
    return stat.type === vscode.FileType.File;
  } catch {
    return false;
  }
}

/**
 * Checks if a directory exists at the given URI.
 * @param dirUri The URI of the directory to check.
 * @returns A promise that resolves to true if the directory exists, false otherwise.
 */
export async function dirExists(dirUri: vscode.Uri): Promise<boolean> {
  try {
    const stat = await vscode.workspace.fs.stat(dirUri);
    return stat.type === vscode.FileType.Directory;
  } catch {
    return false;
  }
}
