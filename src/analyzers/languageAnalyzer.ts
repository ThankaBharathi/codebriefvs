import type { FileTreeNode } from '../types/scan.types';
import type { LanguageBreakdown } from '../types/analysis.types';

import { logger } from '../utils/logger';

const EXTENSION_MAP: Record<string, string> = {
  ts: 'TypeScript',
  tsx: 'TypeScript',
  js: 'JavaScript',
  jsx: 'JavaScript',
  mjs: 'JavaScript',
  cjs: 'JavaScript',
  
  py: 'Python',
  go: 'Go',
  rs: 'Rust',
  java: 'Java',
  kt: 'Kotlin',
  kts: 'Kotlin',
  swift: 'Swift',
  cpp: 'C++',
  cc: 'C++',
  cxx: 'C++',
  h: 'C/C++',
  hpp: 'C++',
  c: 'C',
  cs: 'C#',
  rb: 'Ruby',
  php: 'PHP',
  dart: 'Dart',
  sol: 'Solidity',
  
  html: 'HTML',
  htm: 'HTML',
  css: 'CSS',
  scss: 'SCSS',
  sass: 'Sass',
  less: 'Less',
  
  sh: 'Shell',
  bash: 'Shell',
  sql: 'SQL',
  yaml: 'YAML',
  yml: 'YAML',
  json: 'JSON',
  md: 'Markdown',
};

/**
 * Analyzes workspace files to compute language metrics and estimate lines of code.
 */
export class LanguageAnalyzer {
  /**
   * Analyzes the workspace file tree to break down code languages and estimate LOC.
   *
   * @param fileTree - Scanned workspace directory file tree
   * @returns Breakdown of languages, primary programming language, and estimated LOC
   */
  public static analyze(fileTree: FileTreeNode[]): {
    languages: LanguageBreakdown[];
    primaryLanguage: string;
    estimatedLOC: number;
  } {
    logger.info('[LanguageAnalyzer] Analyzing languages and estimating codebase size');

    const counts: Record<string, number> = {};
    let totalCodeFiles = 0;

    const traverse = (node: FileTreeNode): void => {
      if (node.type === 'file') {
        const fileExtension = node.extension?.replace('.', '').toLowerCase() || '';
        const languageName = EXTENSION_MAP[fileExtension];
        
        if (languageName) {
          counts[languageName] = (counts[languageName] || 0) + 1;
          totalCodeFiles++;
        } else if (fileExtension && !['json', 'md', 'lock', 'env'].includes(fileExtension)) {
          counts['Other'] = (counts['Other'] || 0) + 1;
          totalCodeFiles++;
        }
      } else if (node.children) {
        node.children.forEach(traverse);
      }
    };

    fileTree.forEach(traverse);

    const languages: LanguageBreakdown[] = Object.keys(counts)
      .map((language) => {
        const count = counts[language];
        const percentage = totalCodeFiles > 0 ? parseFloat(((count / totalCodeFiles) * 100).toFixed(1)) : 0;
        return {
          language,
          fileCount: count,
          percentage,
        };
      })
      .sort((a, b) => b.percentage - a.percentage);

    const programmingLanguages = [
      'TypeScript',
      'JavaScript',
      'Python',
      'Java',
      'Go',
      'Rust',
      'C++',
      'C',
      'C#',
      'Ruby',
      'PHP',
      'Kotlin',
      'Swift',
      'Dart',
      'Solidity'
    ];

    const filteredLanguages = languages.filter((languageItem) =>
      programmingLanguages.includes(languageItem.language)
    );

    const primaryLanguage =
      filteredLanguages.length > 0
        ? filteredLanguages[0].language
        : 'Unknown';

    let codeFilesForLOC = 0;
    const locTraverse = (node: FileTreeNode): void => {
      if (node.type === 'file') {
        const fileExtension = node.extension?.replace('.', '').toLowerCase() || '';
        if (['ts', 'tsx', 'js', 'jsx', 'py', 'go', 'rs', 'java', 'cpp', 'c', 'cs', 'rb', 'php', 'sol', 'dart', 'html', 'css'].includes(fileExtension)) {
          codeFilesForLOC++;
        }
      } else if (node.children) {
        node.children.forEach(locTraverse);
      }
    };
    fileTree.forEach(locTraverse);

    const estimatedLOC = codeFilesForLOC * 180;

    logger.info(`[LanguageAnalyzer] Primary language detected: ${primaryLanguage}, estimated LOC: ${estimatedLOC}`);

    return {
      languages,
      primaryLanguage,
      estimatedLOC,
    };
  }
}
