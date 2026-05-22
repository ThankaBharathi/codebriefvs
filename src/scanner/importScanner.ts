import * as vscode from 'vscode';
import { ImportRecord, FileTreeNode } from '../types/scan.types';
import { readFileContent } from '../utils/fileReader';
import { getWorkspaceUri } from '../utils/pathUtils';
import { logger } from '../utils/logger';

export class ImportScanner {
  private static maxFilesToScan = 50;

  /**
   * Traverses the folder tree, selects up to 50 source files, and scans them for imports.
   * @param workspaceRoot Absolute path to workspace root.
   * @param fileTree The scanned file tree.
   */
  public static async scan(workspaceRoot: string, fileTree: FileTreeNode[]): Promise<ImportRecord[]> {
    logger.info('Starting source file import scan...');
    const importRecords: ImportRecord[] = [];
    const sourceFiles = this.collectSourceFiles(fileTree).slice(0, this.maxFilesToScan);

    logger.debug(`Found ${sourceFiles.length} candidate files to parse for imports.`);

    for (const relativePath of sourceFiles) {
      const uri = getWorkspaceUri(workspaceRoot, relativePath);
      try {
        const content = await readFileContent(uri);
        const fileImports = this.parseImports(relativePath, content);
        importRecords.push(...fileImports);
      } catch (err) {
        logger.debug(`Skipping import scan for ${relativePath}: ${err}`);
      }
    }

    logger.info(`Import scan complete. Found ${importRecords.length} import statements.`);
    return importRecords;
  }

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

  private static parseJsTsImports(filePath: string, lines: string[], records: ImportRecord[]): void {
    // Matches: import { x } from 'mod'; or import x from 'mod'; or import 'mod';
    const esmRegex = /import\s+(?:(?:\s*[a-zA-Z0-9_*$,{}\s]+\s+from\s+)|)['"]([^'"]+)['"]/g;
    // Matches: require('mod');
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

  private static parsePythonImports(filePath: string, lines: string[], records: ImportRecord[]): void {
    // Matches: import x or from x import y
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

  private static parseRustImports(filePath: string, lines: string[], records: ImportRecord[]): void {
    // use std::collections::HashMap; -> std or external crate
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

  private static parseJavaImports(filePath: string, lines: string[], records: ImportRecord[]): void {
    const importRegex = /^\s*import\s+(?:static\s+)?([a-zA-Z0-9_.-]+);/;
    for (const line of lines) {
      const match = importRegex.exec(line);
      if (match && match[1]) {
        // e.g. java.util.List -> java
        const rootPkg = match[1].split('.')[0];
        records.push({ filePath, moduleName: rootPkg, importType: 'esm' }); // Reuse ESM tag
      }
    }
  }

  private static parseRubyImports(filePath: string, lines: string[], records: ImportRecord[]): void {
    const requireRegex = /^\s*require\s+['"]([^'"]+)['"]/;
    for (const line of lines) {
      const match = requireRegex.exec(line);
      if (match && match[1]) {
        records.push({ filePath, moduleName: match[1], importType: 'commonjs' }); // Reuse tag
      }
    }
  }
}
