import * as vscode from 'vscode';

/**
 * Extracts the file extension type from a path string in lowercase format.
 * Returns null if no valid extension exists.
 *
 * @param filePath - The full file path string
 * @returns File extension string or null
 */
export function getFileExtension(filePath: string): string | null {
  const pathParts = filePath.split(/[\\/]/);
  const fileName = pathParts[pathParts.length - 1];
  if (!fileName || !fileName.includes('.') || fileName.startsWith('.')) {
    return null;
  }
  const extensionParts = fileName.split('.');
  return extensionParts[extensionParts.length - 1].toLowerCase();
}

/**
 * Standardizes Windows path slashes to unified forward slash structures.
 *
 * @param pathString - Source system path structure
 * @returns Normalized forward slash path string
 */
export function normalizePath(pathString: string): string {
  return pathString.replace(/\\/g, '/');
}

/**
 * Builds an absolute workspace file URI from a relative directory location.
 *
 * @param workspaceRoot - System root workspace directory path
 * @param relativePath - Target relative path location
 * @returns Resolved file URI
 */
export function getWorkspaceUri(workspaceRoot: string, relativePath: string): vscode.Uri {
  return vscode.Uri.file(`${workspaceRoot}/${relativePath}`);
}

/**
 * Derives the filename base segment from a path structure.
 *
 * @param filePath - Target file path string
 * @returns Name of the file base segment
 */
export function getBasename(filePath: string): string {
  const normalizedPath = normalizePath(filePath);
  const pathParts = normalizedPath.split('/');
  return pathParts[pathParts.length - 1] || '';
}
