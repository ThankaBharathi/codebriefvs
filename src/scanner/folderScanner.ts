import * as vscode from 'vscode';

import type { FileTreeNode } from '../types/scan.types';

import { UI_CONSTANTS } from '../constants/scoring';

import { getFileExtension } from '../utils/pathUtils';
import { logger } from '../utils/logger';

export interface FolderScanResult {
  fileTree: FileTreeNode[];
  totalFiles: number;
  estimatedLOC: number;
}

/**
 * Scans directories recursively and constructs the file tree structure representation of the workspace.
 */
export class FolderScanner {
  private static maxDepth: number = UI_CONSTANTS.DEFAULT_SCAN_DEPTH;
  private static excludeFolders: Set<string> = new Set();
  private static totalFiles = 0;
  private static totalBytes = 0;

  /**
   * Scans the workspace folder structure and returns a normalized file tree.
   * Skips excluded directories defined in devbrief.excludeFolders configuration.
   *
   * @param workspaceRoot - Absolute path to the workspace root folder
   * @returns Promise resolving to FolderScanResult structure
   */
  public static async scan(workspaceRoot: string): Promise<FolderScanResult> {
    logger.info('[FolderScanner] Starting folder and file tree scan');
    this.totalFiles = 0;
    this.totalBytes = 0;

    const configuration = vscode.workspace.getConfiguration('devbrief');
    this.maxDepth = configuration.get<number>('maxFolderDepth') ?? UI_CONSTANTS.DEFAULT_SCAN_DEPTH;
    const excludes = configuration.get<string[]>('excludeFolders') ?? [
      'node_modules', '.git', 'dist', 'build', '__pycache__', '.next', 'venv', '.venv', 'vendor'
    ];
    this.excludeFolders = new Set(excludes.map(exclude => exclude.toLowerCase()));

    const rootUri = vscode.Uri.file(workspaceRoot);
    const fileTree = await this.scanDirectory(rootUri, 1, '');

    const estimatedLOC = Math.round(this.totalBytes / 40);
    logger.info(`[FolderScanner] Folder scan completed — ${this.totalFiles} files found, estimated LOC: ${estimatedLOC}`);

    return {
      fileTree,
      totalFiles: this.totalFiles,
      estimatedLOC
    };
  }

  /**
   * Internal recursive directory traversal method.
   */
  private static async scanDirectory(
    directoryUri: vscode.Uri,
    currentDepth: number,
    relativePrefix: string
  ): Promise<FileTreeNode[]> {
    const nodes: FileTreeNode[] = [];
    try {
      const entries = await vscode.workspace.fs.readDirectory(directoryUri);
      
      const promises = entries.map(async ([name, fileType]) => {
        const lowercaseName = name.toLowerCase();
        if (this.excludeFolders.has(lowercaseName)) {
          return null;
        }

        const relativePath = relativePrefix ? `${relativePrefix}/${name}` : name;
        const entryUri = vscode.Uri.file(`${directoryUri.fsPath}/${name}`);

        if (fileType === vscode.FileType.Directory) {
          const node: FileTreeNode = {
            name,
            relativePath,
            type: 'directory',
            extension: null
          };

          if (currentDepth < this.maxDepth) {
            const children = await this.scanDirectory(entryUri, currentDepth + 1, relativePath);
            if (children.length > 0) {
              node.children = children;
            }
          }
          return node;
        } else if (fileType === vscode.FileType.File) {
          this.totalFiles++;
          try {
            const stat = await vscode.workspace.fs.stat(entryUri);
            this.totalBytes += stat.size;
          } catch {
            this.totalBytes += 2000;
          }

          const node: FileTreeNode = {
            name,
            relativePath,
            type: 'file',
            extension: getFileExtension(name)
          };
          return node;
        }
        return null;
      });

      const resolved = await Promise.all(promises);
      for (const item of resolved) {
        if (item) {
          nodes.push(item);
        }
      }
    } catch (error) {
      logger.debug(`[FolderScanner] Failed to read directory at ${directoryUri.fsPath}: ${error instanceof Error ? error.message : String(error)}`);
    }

    return nodes.sort((a, b) => {
      if (a.type !== b.type) {
        return a.type === 'directory' ? -1 : 1;
      }
      return a.name.localeCompare(b.name);
    });
  }
}
