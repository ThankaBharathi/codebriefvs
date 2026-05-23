import * as vscode from 'vscode';

import type { ImportRecord, FileTreeNode } from '../types/scan.types';

import { UI_CONSTANTS } from '../constants/scoring';

import { readFileContent } from '../utils/fileReader';
import { getWorkspaceUri } from '../utils/pathUtils';
import { logger } from '../utils/logger';

/**
 * Scans workspace source code files to extract code level imports.
 */
export class ImportScanner {
  private static maxFilesToScan = UI_CONSTANTS.MAX_IMPORT_SCAN_FILES;

  /**
   * Traverses the file tree structure, selects candidate source files, and parses their imports.
   *
   * @param workspaceRoot - The absolute path of the workspace folder root
   * @param fileTree - The pre-scanned folder file tree structure
   * @returns Promise resolving to an array of parsed import statements
   */
  public static async scan(workspaceRoot: string, fileTree: FileTreeNode[]): Promise<ImportRecord[]> {
    logger.info('[ImportScanner] Starting source file import scan');
    const importRecords: ImportRecord[] = [];
    const sourceFiles = this.collectSourceFiles(fileTree).slice(0, this.maxFilesToScan);

    logger.debug(`[ImportScanner] Found ${sourceFiles.length} candidate files to parse for imports`);

    for (const relativePath of sourceFiles) {
      const fileUri = getWorkspaceUri(workspaceRoot, relativePath);
      try {
        const content = await readFileContent(fileUri);
        const fileImports = this.parseImports(relativePath, content);
        importRecords.push(...fileImports);
      } catch (error) {
        logger.debug(`[ImportScanner] Skipping import scan for file at ${relativePath}: ${error instanceof Error ? error.message : String(error)}`);
      }
    }

    logger.info(`[ImportScanner] Import scan completed — ${importRecords.length} import statements detected`);
    return importRecords;
  }

  /**
   * Recursively aggregates all source file paths from the file tree structure.
   */
  private static collectSourceFiles(nodes: FileTreeNode[]): string[] {
    const paths: string[] = [];
    const supportedExtensions = new Set(['js', 'jsx', 'ts', 'tsx', 'py', 'go', 'rs', 'java', 'rb']);
    
    for (const node of nodes) {
      if (node.type === 'file') {
        if (node.extension && supportedExtensions.has(node.extension)) {
          paths.push(node.relativePath);
        }
      } else if (node.children) {
        paths.push(...this.collectSourceFiles(node.children));
      }
    }
    return paths;
  }

  /**
   * Directs parsing of a file based on its extension.
   */
  private static parseImports(filePath: string, content: string): ImportRecord[] {
    const records: ImportRecord[] = [];
    const lines = content.split(/\r?\n/);
    const extension = filePath.split('.').pop()?.toLowerCase();

    if (extension === 'js' || extension === 'jsx' || extension === 'ts' || extension === 'tsx') {
      this.parseJsTsImports(filePath, lines, records);
    } else if (extension === 'py') {
      this.parsePythonImports(filePath, lines, records);
    } else if (extension === 'go') {
      this.parseGoImports(filePath, lines, records);
    } else if (extension === 'rs') {
      this.parseRustImports(filePath, lines, records);
    } else if (extension === 'java') {
      this.parseJavaImports(filePath, lines, records);
    } else if (extension === 'rb') {
      this.parseRubyImports(filePath, lines, records);
    }

    return records;
  }

  /**
   * Parses imports for JavaScript and TypeScript syntax.
   */
  private static parseJsTsImports(filePath: string, lines: string[], records: ImportRecord[]): void {
    const esmRegex = /import\s+(?:(?:\s*[a-zA-Z0-9_*$,{}\s]+\s+from\s+)|)['"]([^'"]+)['"]/g;
    const cjsRegex = /require\s*\(\s*['"]([^'"]+)['"]\s*\)/g;

    for (const line of lines) {
      const trimmed = line.trim();
      if (trimmed.startsWith('//') || trimmed.startsWith('/*')) {
        continue;
      }

      let match;
      esmRegex.lastIndex = 0;
      while ((match = esmRegex.exec(trimmed)) !== null) {
        const moduleName = match[1];
        if (moduleName && !moduleName.startsWith('.')) {
          records.push({ filePath, moduleName, importType: 'esm' });
        }
      }

      cjsRegex.lastIndex = 0;
      while ((match = cjsRegex.exec(trimmed)) !== null) {
        const moduleName = match[1];
        if (moduleName && !moduleName.startsWith('.')) {
          records.push({ filePath, moduleName, importType: 'commonjs' });
        }
      }
    }
  }

  /**
   * Parses imports for Python files.
   */
  private static parsePythonImports(filePath: string, lines: string[], records: ImportRecord[]): void {
    const importRegex = /^\s*import\s+([a-zA-Z0-9_.-]+)/;
    const fromRegex = /^\s*from\s+([a-zA-Z0-9_.-]+)\s+import/;

    for (const line of lines) {
      const trimmed = line.trim();
      if (trimmed.startsWith('#')) {
        continue;
      }

      let match = importRegex.exec(line);
      if (match) {
        const moduleName = match[1].split('.')[0];
        records.push({ filePath, moduleName, importType: 'python' });
      }

      match = fromRegex.exec(line);
      if (match) {
        const moduleName = match[1].split('.')[0];
        records.push({ filePath, moduleName, importType: 'python' });
      }
    }
  }

  /**
   * Parses imports for Go source files.
   */
  private static parseGoImports(filePath: string, lines: string[], records: ImportRecord[]): void {
    let inImportBlock = false;
    const singleImportRegex = /^\s*import\s+['"]([^'"]+)['"]/;

    for (const line of lines) {
      const trimmed = line.trim();
      if (trimmed.startsWith('//')) {
        continue;
      }

      if (trimmed.startsWith('import (')) {
        inImportBlock = true;
        continue;
      }
      if (inImportBlock && trimmed === ')') {
        inImportBlock = false;
        continue;
      }

      if (inImportBlock) {
        const name = trimmed.replace(/['"]/g, '').split(/\s+/).pop();
        if (name) {
          records.push({ filePath, moduleName: name, importType: 'go' });
        }
      } else {
        const match = singleImportRegex.exec(line);
        if (match && match[1]) {
          records.push({ filePath, moduleName: match[1], importType: 'go' });
        }
      }
    }
  }

  /**
   * Parses imports for Rust crates.
   */
  private static parseRustImports(filePath: string, lines: string[], records: ImportRecord[]): void {
    const useRegex = /^\s*use\s+([a-zA-Z0-9_]+)/;
    const externRegex = /^\s*extern\s+crate\s+([a-zA-Z0-9_]+)/;

    for (const line of lines) {
      const trimmed = line.trim();
      if (trimmed.startsWith('//')) {
        continue;
      }

      let match = useRegex.exec(line);
      if (match && match[1]) {
        records.push({ filePath, moduleName: match[1], importType: 'rust' });
      }

      match = externRegex.exec(line);
      if (match && match[1]) {
        records.push({ filePath, moduleName: match[1], importType: 'rust' });
      }
    }
  }

  /**
   * Parses imports for Java files.
   */
  private static parseJavaImports(filePath: string, lines: string[], records: ImportRecord[]): void {
    const importRegex = /^\s*import\s+(?:static\s+)?([a-zA-Z0-9_.-]+);/;
    for (const line of lines) {
      const match = importRegex.exec(line);
      if (match && match[1]) {
        const rootPkg = match[1].split('.')[0];
        records.push({ filePath, moduleName: rootPkg, importType: 'esm' });
      }
    }
  }

  /**
   * Parses imports for Ruby scripts.
   */
  private static parseRubyImports(filePath: string, lines: string[], records: ImportRecord[]): void {
    const requireRegex = /^\s*require\s+['"]([^'"]+)['"]/;
    for (const line of lines) {
      const match = requireRegex.exec(line);
      if (match && match[1]) {
        records.push({ filePath, moduleName: match[1], importType: 'commonjs' });
      }
    }
  }
}
