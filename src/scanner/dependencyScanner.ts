import * as vscode from 'vscode';
import { DependencyMap } from '../types/scan.types';
import { readFileContent, fileExists } from '../utils/fileReader';
import { safeJsonParse } from '../utils/jsonParser';
import { logger } from '../utils/logger';
import { getWorkspaceUri } from '../utils/pathUtils';

/**
 * Scan workspace configuration files to extract dependencies and devDependencies.
 * This class runs entirely offline and catches all errors gracefully.
 */
export class DependencyScanner {
  /**
   * Scans the workspace and parses all recognized dependency files.
   * @param workspaceRoot Absolute path to the workspace root directory.
   */
  public static async scan(workspaceRoot: string): Promise<{ dependencies: DependencyMap; devDependencies: DependencyMap }> {
    logger.info('Starting dependency scan...');
    const dependencies: DependencyMap = {};
    const devDependencies: DependencyMap = {};

    // 1. package.json (Node.js)
    await this.scanNode(workspaceRoot, dependencies, devDependencies);

    // 2. requirements.txt (Python)
    await this.scanPython(workspaceRoot, dependencies);

    // 3. Cargo.toml (Rust)
    await this.scanRust(workspaceRoot, dependencies);

    // 4. go.mod (Go)
    await this.scanGo(workspaceRoot, dependencies);

    // 5. pom.xml (Java Maven)
    await this.scanJava(workspaceRoot, dependencies);

    // 6. pubspec.yaml (Flutter/Dart)
    await this.scanFlutter(workspaceRoot, dependencies);

    // 7. Gemfile (Ruby)
    await this.scanRuby(workspaceRoot, dependencies);

    logger.info(`Dependency scan complete. Found ${Object.keys(dependencies).length} dependencies.`);
    return { dependencies, devDependencies };
  }

  private static async scanNode(workspaceRoot: string, deps: DependencyMap, devDeps: DependencyMap): Promise<void> {
    const uri = getWorkspaceUri(workspaceRoot, 'package.json');
    if (!(await fileExists(uri))) { return; }

    try {
      logger.info('Reading package.json dependencies...');
      const content = await readFileContent(uri);
      const pkg = safeJsonParse<{
        dependencies?: Record<string, string>;
        devDependencies?: Record<string, string>;
      }>(content, {});

      if (pkg.dependencies) {
        for (const [name, version] of Object.entries(pkg.dependencies)) {
          deps[name.toLowerCase()] = version;
        }
      }
      if (pkg.devDependencies) {
        for (const [name, version] of Object.entries(pkg.devDependencies)) {
          devDeps[name.toLowerCase()] = version;
        }
      }
    } catch (err) {
      logger.debug(`Error reading package.json: ${err}`);
    }
  }

  private static async scanPython(workspaceRoot: string, deps: DependencyMap): Promise<void> {
    const uri = getWorkspaceUri(workspaceRoot, 'requirements.txt');
    if (!(await fileExists(uri))) { return; }

    try {
      logger.info('Reading requirements.txt dependencies...');
      const content = await readFileContent(uri);
      const lines = content.split(/\r?\n/);

      for (const line of lines) {
        const trimmed = line.trim();
        // Skip comments or empty lines
        if (!trimmed || trimmed.startsWith('#') || trimmed.startsWith('-r')) {
          continue;
        }

        // Clean version tags e.g. numpy==1.24.0 or torch>=2.0
        // Clean extras e.g. torch[cuda] -> torch
        let name = trimmed.split(/[=<>~!#]/)[0].trim();
        if (name.includes('[')) {
          name = name.split('[')[0].trim();
        }

        if (name) {
          deps[name.toLowerCase()] = 'latest';
        }
      }
    } catch (err) {
      logger.debug(`Error reading requirements.txt: ${err}`);
    }
  }

  private static async scanRust(workspaceRoot: string, deps: DependencyMap): Promise<void> {
    const uri = getWorkspaceUri(workspaceRoot, 'Cargo.toml');
    if (!(await fileExists(uri))) { return; }

    try {
      logger.info('Reading Cargo.toml dependencies...');
      const content = await readFileContent(uri);
      const lines = content.split(/\r?\n/);
      let inDependencies = false;

      for (const line of lines) {
        const trimmed = line.trim();
        if (trimmed.startsWith('[') && trimmed.endsWith(']')) {
          const section = trimmed.slice(1, -1).trim();
          inDependencies = section === 'dependencies' || section.startsWith('dependencies.');
          continue;
        }

        if (inDependencies && trimmed && !trimmed.startsWith('#')) {
          const parts = trimmed.split('=');
          const name = parts[0].trim();
          if (name) {
            deps[name.toLowerCase()] = 'latest';
          }
        }
      }
    } catch (err) {
      logger.debug(`Error reading Cargo.toml: ${err}`);
    }
  }

  private static async scanGo(workspaceRoot: string, deps: DependencyMap): Promise<void> {
    const uri = getWorkspaceUri(workspaceRoot, 'go.mod');
    if (!(await fileExists(uri))) { return; }

    try {
      logger.info('Reading go.mod dependencies...');
      const content = await readFileContent(uri);
      const lines = content.split(/\r?\n/);
      let inRequireBlock = false;

      for (const line of lines) {
        const trimmed = line.trim();
        if (trimmed.startsWith('require (')) {
          inRequireBlock = true;
          continue;
        }
        if (inRequireBlock && trimmed === ')') {
          inRequireBlock = false;
          continue;
        }

        if (inRequireBlock) {
          const parts = trimmed.split(/\s+/);
          const name = parts[0];
          if (name && !trimmed.startsWith('//')) {
            deps[name.toLowerCase()] = parts[1] || 'latest';
          }
        } else if (trimmed.startsWith('require ')) {
          const parts = trimmed.substring(8).trim().split(/\s+/);
          const name = parts[0];
          if (name) {
            deps[name.toLowerCase()] = parts[1] || 'latest';
          }
        }
      }
    } catch (err) {
      logger.debug(`Error reading go.mod: ${err}`);
    }
  }

  private static async scanJava(workspaceRoot: string, deps: DependencyMap): Promise<void> {
    const uri = getWorkspaceUri(workspaceRoot, 'pom.xml');
    if (!(await fileExists(uri))) { return; }

    try {
      logger.info('Reading pom.xml dependencies...');
      const content = await readFileContent(uri);
      
      // Basic XML regex parsing (safe and offline)
      const artifactIdRegex = /<artifactId>(.*?)<\/artifactId>/g;
      let match;
      while ((match = artifactIdRegex.exec(content)) !== null) {
        const artifactId = match[1]?.trim();
        if (artifactId && !artifactId.startsWith('${')) {
          deps[artifactId.toLowerCase()] = 'latest';
        }
      }
    } catch (err) {
      logger.debug(`Error reading pom.xml: ${err}`);
    }
  }

  private static async scanFlutter(workspaceRoot: string, deps: DependencyMap): Promise<void> {
    const uri = getWorkspaceUri(workspaceRoot, 'pubspec.yaml');
    if (!(await fileExists(uri))) { return; }

    try {
      logger.info('Reading pubspec.yaml dependencies...');
      const content = await readFileContent(uri);
      const lines = content.split(/\r?\n/);
      let inDependencies = false;

      for (const line of lines) {
        const trimmed = line.trim();
        if (line.startsWith('dependencies:')) {
          inDependencies = true;
          continue;
        } else if (line.startsWith('dev_dependencies:') || (line.length > 0 && !line.startsWith(' ') && inDependencies)) {
          // If a new root key starts and we were in dependencies, stop
          if (!line.startsWith('dependencies:')) {
            inDependencies = false;
          }
        }

        if (inDependencies && trimmed && !trimmed.startsWith('#')) {
          const parts = trimmed.split(':');
          const name = parts[0].trim();
          if (name && name !== 'dependencies') {
            deps[name.toLowerCase()] = 'latest';
          }
        }
      }
    } catch (err) {
      logger.debug(`Error reading pubspec.yaml: ${err}`);
    }
  }

  private static async scanRuby(workspaceRoot: string, deps: DependencyMap): Promise<void> {
    const uri = getWorkspaceUri(workspaceRoot, 'Gemfile');
    if (!(await fileExists(uri))) { return; }

    try {
      logger.info('Reading Gemfile dependencies...');
      const content = await readFileContent(uri);
      const lines = content.split(/\r?\n/);

      for (const line of lines) {
        const trimmed = line.trim();
        if (trimmed.startsWith('gem ')) {
          // gem 'rails', '~> 6.0' or gem "sqlite3"
          const parts = trimmed.substring(4).trim().split(/[,#]/);
          const gemName = parts[0].trim().replace(/['"]/g, '');
          if (gemName) {
            deps[gemName.toLowerCase()] = 'latest';
          }
        }
      }
    } catch (err) {
      logger.debug(`Error reading Gemfile: ${err}`);
    }
  }
}
