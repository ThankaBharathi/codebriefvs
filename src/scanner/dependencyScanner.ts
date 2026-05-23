import * as vscode from 'vscode';

import type { DependencyMap } from '../types/scan.types';

import { readFileContent, fileExists } from '../utils/fileReader';
import { safeJsonParse } from '../utils/jsonParser';
import { logger } from '../utils/logger';
import { getWorkspaceUri } from '../utils/pathUtils';

/**
 * Scans the workspace configuration files to extract dependencies and devDependencies.
 * Operates completely offline and handles failures gracefully.
 */
export class DependencyScanner {
  /**
   * Scans the workspace and parses all recognized dependency registry files.
   *
   * @param workspaceRoot - The absolute path of the workspace folder root
   * @returns Resolves with dependency and devDependency record mappings
   */
  public static async scan(workspaceRoot: string): Promise<{ dependencies: DependencyMap; devDependencies: DependencyMap }> {
    logger.info('[DependencyScanner] Initiating dependency file discovery');
    const dependencies: DependencyMap = {};
    const devDependencies: DependencyMap = {};

    await this.scanNode(workspaceRoot, dependencies, devDependencies);
    await this.scanPython(workspaceRoot, dependencies);
    await this.scanRust(workspaceRoot, dependencies);
    await this.scanGo(workspaceRoot, dependencies);
    await this.scanJava(workspaceRoot, dependencies);
    await this.scanFlutter(workspaceRoot, dependencies);
    await this.scanRuby(workspaceRoot, dependencies);

    logger.info(`[DependencyScanner] Dependency scan completed — ${Object.keys(dependencies).length} packages detected`);
    return { dependencies, devDependencies };
  }

  /**
   * Parses Node.js dependency settings from package.json if present.
   */
  private static async scanNode(workspaceRoot: string, dependencies: DependencyMap, devDependencies: DependencyMap): Promise<void> {
    const fileUri = getWorkspaceUri(workspaceRoot, 'package.json');
    if (!(await fileExists(fileUri))) {
      return;
    }

    try {
      logger.info('[DependencyScanner] Reading package.json dependencies');
      const content = await readFileContent(fileUri);
      const packageJson = safeJsonParse<{
        dependencies?: Record<string, string>;
        devDependencies?: Record<string, string>;
      }>(content, {});

      if (packageJson.dependencies) {
        for (const [name, version] of Object.entries(packageJson.dependencies)) {
          dependencies[name.toLowerCase()] = version;
        }
      }
      if (packageJson.devDependencies) {
        for (const [name, version] of Object.entries(packageJson.devDependencies)) {
          devDependencies[name.toLowerCase()] = version;
        }
      }
    } catch (error) {
      logger.debug(`[DependencyScanner] Failed to parse package.json: ${error instanceof Error ? error.message : String(error)}`);
    }
  }

  /**
   * Parses Python dependency definitions from requirements.txt if present.
   */
  private static async scanPython(workspaceRoot: string, dependencies: DependencyMap): Promise<void> {
    const fileUri = getWorkspaceUri(workspaceRoot, 'requirements.txt');
    if (!(await fileExists(fileUri))) {
      return;
    }

    try {
      logger.info('[DependencyScanner] Reading requirements.txt dependencies');
      const content = await readFileContent(fileUri);
      const lines = content.split(/\r?\n/);

      for (const line of lines) {
        const trimmed = line.trim();
        if (!trimmed || trimmed.startsWith('#') || trimmed.startsWith('-r')) {
          continue;
        }

        let name = trimmed.split(/[=<>~!#]/)[0].trim();
        if (name.includes('[')) {
          name = name.split('[')[0].trim();
        }

        if (name) {
          dependencies[name.toLowerCase()] = 'latest';
        }
      }
    } catch (error) {
      logger.debug(`[DependencyScanner] Failed to parse requirements.txt: ${error instanceof Error ? error.message : String(error)}`);
    }
  }

  /**
   * Parses Rust dependencies from Cargo.toml if present.
   */
  private static async scanRust(workspaceRoot: string, dependencies: DependencyMap): Promise<void> {
    const fileUri = getWorkspaceUri(workspaceRoot, 'Cargo.toml');
    if (!(await fileExists(fileUri))) {
      return;
    }

    try {
      logger.info('[DependencyScanner] Reading Cargo.toml dependencies');
      const content = await readFileContent(fileUri);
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
            dependencies[name.toLowerCase()] = 'latest';
          }
        }
      }
    } catch (error) {
      logger.debug(`[DependencyScanner] Failed to parse Cargo.toml: ${error instanceof Error ? error.message : String(error)}`);
    }
  }

  /**
   * Parses Go dependency structures from go.mod if present.
   */
  private static async scanGo(workspaceRoot: string, dependencies: DependencyMap): Promise<void> {
    const fileUri = getWorkspaceUri(workspaceRoot, 'go.mod');
    if (!(await fileExists(fileUri))) {
      return;
    }

    try {
      logger.info('[DependencyScanner] Reading go.mod dependencies');
      const content = await readFileContent(fileUri);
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
            dependencies[name.toLowerCase()] = parts[1] || 'latest';
          }
        } else if (trimmed.startsWith('require ')) {
          const parts = trimmed.substring(8).trim().split(/\s+/);
          const name = parts[0];
          if (name) {
            dependencies[name.toLowerCase()] = parts[1] || 'latest';
          }
        }
      }
    } catch (error) {
      logger.debug(`[DependencyScanner] Failed to parse go.mod: ${error instanceof Error ? error.message : String(error)}`);
    }
  }

  /**
   * Parses Java dependencies from Maven pom.xml if present.
   */
  private static async scanJava(workspaceRoot: string, dependencies: DependencyMap): Promise<void> {
    const fileUri = getWorkspaceUri(workspaceRoot, 'pom.xml');
    if (!(await fileExists(fileUri))) {
      return;
    }

    try {
      logger.info('[DependencyScanner] Reading pom.xml dependencies');
      const content = await readFileContent(fileUri);
      const artifactIdRegex = /<artifactId>(.*?)<\/artifactId>/g;
      let match;
      while ((match = artifactIdRegex.exec(content)) !== null) {
        const artifactId = match[1]?.trim();
        if (artifactId && !artifactId.startsWith('${')) {
          dependencies[artifactId.toLowerCase()] = 'latest';
        }
      }
    } catch (error) {
      logger.debug(`[DependencyScanner] Failed to parse pom.xml: ${error instanceof Error ? error.message : String(error)}`);
    }
  }

  /**
   * Parses Flutter/Dart dependencies from pubspec.yaml if present.
   */
  private static async scanFlutter(workspaceRoot: string, dependencies: DependencyMap): Promise<void> {
    const fileUri = getWorkspaceUri(workspaceRoot, 'pubspec.yaml');
    if (!(await fileExists(fileUri))) {
      return;
    }

    try {
      logger.info('[DependencyScanner] Reading pubspec.yaml dependencies');
      const content = await readFileContent(fileUri);
      const lines = content.split(/\r?\n/);
      let inDependencies = false;

      for (const line of lines) {
        const trimmed = line.trim();
        if (line.startsWith('dependencies:')) {
          inDependencies = true;
          continue;
        } else if (line.startsWith('dev_dependencies:') || (line.length > 0 && !line.startsWith(' ') && inDependencies)) {
          if (!line.startsWith('dependencies:')) {
            inDependencies = false;
          }
        }

        if (inDependencies && trimmed && !trimmed.startsWith('#')) {
          const parts = trimmed.split(':');
          const name = parts[0].trim();
          if (name && name !== 'dependencies') {
            dependencies[name.toLowerCase()] = 'latest';
          }
        }
      }
    } catch (error) {
      logger.debug(`[DependencyScanner] Failed to parse pubspec.yaml: ${error instanceof Error ? error.message : String(error)}`);
    }
  }

  /**
   * Parses Ruby dependencies from Gemfile if present.
   */
  private static async scanRuby(workspaceRoot: string, dependencies: DependencyMap): Promise<void> {
    const fileUri = getWorkspaceUri(workspaceRoot, 'Gemfile');
    if (!(await fileExists(fileUri))) {
      return;
    }

    try {
      logger.info('[DependencyScanner] Reading Gemfile dependencies');
      const content = await readFileContent(fileUri);
      const lines = content.split(/\r?\n/);

      for (const line of lines) {
        const trimmed = line.trim();
        if (trimmed.startsWith('gem ')) {
          const parts = trimmed.substring(4).trim().split(/[,#]/);
          const gemName = parts[0].trim().replace(/['"]/g, '');
          if (gemName) {
            dependencies[gemName.toLowerCase()] = 'latest';
          }
        }
      }
    } catch (error) {
      logger.debug(`[DependencyScanner] Failed to parse Gemfile: ${error instanceof Error ? error.message : String(error)}`);
    }
  }
}
