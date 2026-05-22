import * as vscode from 'vscode';
import { FileTreeNode } from '../types/scan.types';
import { getFileExtension, normalizePath } from '../utils/pathUtils';
import { logger } from '../utils/logger';

export interface FolderScanResult {
  fileTree: FileTreeNode[];
  totalFiles: number;
  estimatedLOC: number;
}

export class FolderScanner {
  private static maxDepth = 3;
  private static excludeFolders: Set<string> = new Set();
  private static totalFiles = 0;
  private static totalBytes = 0;

  /**
   * Scans the workspace directory tree up to the configured depth.
   * @param workspaceRoot Absolute path to workspace root.
   */
  public static async scan(workspaceRoot: string): Promise<FolderScanResult> {
    logger.info('Starting folder and file tree scan...');
    this.totalFiles = 0;
    this.totalBytes = 0;

    const config = vscode.workspace.getConfiguration('codebrief');
    this.maxDepth = config.get<number>('maxFolderDepth') ?? 3;
    const excludes = config.get<string[]>('excludeFolders') ?? [
      'node_modules', '.git', 'dist', 'build', '__pycache__', '.next', 'venv', '.venv', 'vendor'
    ];
    this.excludeFolders = new Set(excludes.map(e => e.toLowerCase()));

    const rootUri = vscode.Uri.file(workspaceRoot);
    const fileTree = await this.scanDirectory(rootUri, 1, '');

    const estimatedLOC = Math.round(this.totalBytes / 40);
    logger.info(`Folder scan complete. Found ${this.totalFiles} files, estimated LOC: ${estimatedLOC}`);

    return {
      fileTree,
      totalFiles: this.totalFiles,
      estimatedLOC
    };
  }

  private static async scanDirectory(
    dirUri: vscode.Uri,
    currentDepth: number,
    relativePrefix: string
  ): Promise<FileTreeNode[]> {
    const nodes: FileTreeNode[] = [];
    try {
      const entries = await vscode.workspace.fs.readDirectory(dirUri);
      
      const promises = entries.map(async ([name, fileType]) => {
        const lowercaseName = name.toLowerCase();
        if (this.excludeFolders.has(lowercaseName)) {
          return null;
        }

        const relativePath = relativePrefix ? `${relativePrefix}/${name}` : name;
        const entryUri = vscode.Uri.file(`${dirUri.fsPath}/${name}`);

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
            // Fallback: average file size 2KB if stat fails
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
        if (item) { nodes.push(item); }
      }
    } catch (err) {
      logger.debug(`Error reading directory ${dirUri.fsPath}: ${err}`);
    }

    return nodes.sort((a, b) => {
      if (a.type !== b.type) {
        return a.type === 'directory' ? -1 : 1;
      }
      return a.name.localeCompare(b.name);
    });
  }
}
