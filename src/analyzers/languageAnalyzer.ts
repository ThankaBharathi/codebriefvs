import { FileTreeNode } from '../types/scan.types';
import { LanguageBreakdown } from '../types/analysis.types';
import { logger } from '../utils/logger';

// Map of common extensions to human-readable programming languages
const EXTENSION_MAP: Record<string, string> = {
  // Web Core
  ts: 'TypeScript',
  tsx: 'TypeScript',
  js: 'JavaScript',
  jsx: 'JavaScript',
  mjs: 'JavaScript',
  cjs: 'JavaScript',
  
  // Backend & Systems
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
  
  // Markup & Styling
  html: 'HTML',
  htm: 'HTML',
  css: 'CSS',
  scss: 'SCSS',
  sass: 'Sass',
  less: 'Less',
  
  // Shell & Config
  sh: 'Shell',
  bash: 'Shell',
  sql: 'SQL',
  yaml: 'YAML',
  yml: 'YAML',
  json: 'JSON',
  md: 'Markdown',
};

export class LanguageAnalyzer {
  /**
   * Analyzes the workspace file tree to break down code languages and estimate LOC.
   */
  public static analyze(fileTree: FileTreeNode[]): {
    languages: LanguageBreakdown[];
    primaryLanguage: string;
    estimatedLOC: number;
  } {
    logger.info('Analyzing languages and estimating codebase size');

    const counts: Record<string, number> = {};
    let totalCodeFiles = 0;

    const traverse = (node: FileTreeNode) => {
      if (node.type === 'file') {
        const ext = node.extension?.replace('.', '').toLowerCase() || '';
        const lang = EXTENSION_MAP[ext];
        
        if (lang) {
          counts[lang] = (counts[lang] || 0) + 1;
          totalCodeFiles++;
        } else if (ext && !['json', 'md', 'lock', 'env'].includes(ext)) {
          counts['Other'] = (counts['Other'] || 0) + 1;
          totalCodeFiles++;
        }
      } else if (node.children) {
        node.children.forEach(traverse);
      }
    };

    fileTree.forEach(traverse);

    // Calculate percentages and sort descending
    const languages: LanguageBreakdown[] = Object.keys(counts)
      .map((lang) => {
        const count = counts[lang];
        const percentage = totalCodeFiles > 0 ? parseFloat(((count / totalCodeFiles) * 100).toFixed(1)) : 0;
        return {
          language: lang,
          fileCount: count,
          percentage,
        };
      })
      .sort((a, b) => b.percentage - a.percentage);

    // Determine primary language
    // Determine primary programming language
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

const filteredLanguages = languages.filter(lang =>
  programmingLanguages.includes(lang.language)
);

const primaryLanguage =
  filteredLanguages.length > 0
    ? filteredLanguages[0].language
    : 'Unknown';

    // Heuristics: average 180 lines of code (LOC) per standard code file.
    // Excluding structural JSON or markdown to avoid inflating size.
    let codeFilesForLOC = 0;
    const locTraverse = (node: FileTreeNode) => {
      if (node.type === 'file') {
        const ext = node.extension?.replace('.', '').toLowerCase() || '';
        // Count typical code files
        if (['ts', 'tsx', 'js', 'jsx', 'py', 'go', 'rs', 'java', 'cpp', 'c', 'cs', 'rb', 'php', 'sol', 'dart', 'html', 'css'].includes(ext)) {
          codeFilesForLOC++;
        }
      } else if (node.children) {
        node.children.forEach(locTraverse);
      }
    };
    fileTree.forEach(locTraverse);

    const estimatedLOC = codeFilesForLOC * 180;

    logger.info(`Detected primary language: ${primaryLanguage}. Estimated LOC: ${estimatedLOC}`);

    return {
      languages,
      primaryLanguage,
      estimatedLOC,
    };
  }
}
