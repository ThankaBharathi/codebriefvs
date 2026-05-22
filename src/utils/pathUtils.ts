import * as vscode from 'vscode';

/**
 * Returns the file extension of a path or null if none exists.
 * @param path The filepath string.
 */
export function getFileExtension(path: string): string | null {
  const parts = path.split(/[\\/]/);
  const fileName = parts[parts.length - 1];
  if (!fileName || !fileName.includes('.') || fileName.startsWith('.')) {
    return null;
  }
  const extParts = fileName.split('.');
  return extParts[extParts.length - 1].toLowerCase();
}

/**
 * Normalizes windows backslashes to forward slashes for consistent relative paths.
 * @param path The path string.
 */
export function normalizePath(path: string): string {
  return path.replace(/\\/g, '/');
}

/**
 * Resolves a file relative path inside the active workspace.
 * @param workspaceRoot The root workspace folder path.
 * @param relativePath The target file relative path.
 */
export function getWorkspaceUri(workspaceRoot: string, relativePath: string): vscode.Uri {
  return vscode.Uri.file(`${workspaceRoot}/${relativePath}`);
}

/**
 * Extracts the base name from a file path.
 * @param path The filepath string.
 */
export function getBasename(path: string): string {
  const normalized = normalizePath(path);
  const parts = normalized.split('/');
  return parts[parts.length - 1] || '';
}
