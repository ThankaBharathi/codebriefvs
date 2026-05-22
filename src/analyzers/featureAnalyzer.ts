import { ScanResult, FileTreeNode } from '../types/scan.types';
import { Feature } from '../types/analysis.types';
import { FEATURE_RULES, FeatureRule } from '../constants/featureRules';
import { logger } from '../utils/logger';

export class FeatureAnalyzer {
  /**
   * Analyzes the scan results to detect application features based on rules.
   * @param scanResult The scan result.
   */
  public static analyze(scanResult: ScanResult): Feature[] {
    logger.info('Analyzing features from workspace file tree and imports');

    // Flatten file tree to get all folder and file names
    const folders: string[] = [];
    const files: string[] = [];
    this.flattenTree(scanResult.fileTree, folders, files);

    const featureMap = new Map<string, { confidence: 'high' | 'medium' | 'low'; evidence: string[] }>();

    // Process each feature rule
    FEATURE_RULES.forEach((rule) => {
      const folderEvidence: string[] = [];
      const fileEvidence: string[] = [];
      const importEvidence: string[] = [];

      // Check folder patterns (case-insensitive substring match)
      rule.folderPatterns.forEach((pattern) => {
        folders.forEach((folder) => {
          if (folder.toLowerCase().includes(pattern.toLowerCase())) {
            folderEvidence.push(`folder: ${folder}`);
          }
        });
      });

      // Check file patterns (case-insensitive substring match)
      rule.filePatterns.forEach((pattern) => {
        files.forEach((file) => {
          if (file.toLowerCase().includes(pattern.toLowerCase())) {
            fileEvidence.push(`file: ${file}`);
          }
        });
      });

      // Check import patterns (case-insensitive substring match)
      rule.importPatterns.forEach((pattern) => {
        scanResult.imports.forEach((imp) => {
          if (imp.moduleName.toLowerCase().includes(pattern.toLowerCase())) {
            importEvidence.push(`import: ${imp.moduleName}`);
          }
        });
        
        // Also check dependencies and devDependencies for matching package names
        Object.keys(scanResult.dependencies || {}).forEach((dep) => {
          if (dep.toLowerCase().includes(pattern.toLowerCase())) {
            importEvidence.push(`dependency: ${dep}`);
          }
        });
        Object.keys(scanResult.devDependencies || {}).forEach((dep) => {
          if (dep.toLowerCase().includes(pattern.toLowerCase())) {
            importEvidence.push(`devDependency: ${dep}`);
          }
        });
      });

      const totalMatches = folderEvidence.length + fileEvidence.length + importEvidence.length;
      if (totalMatches > 0) {
        // Collect evidence descriptions (limit to top 3 to keep it clean)
        const combinedEvidence = [...folderEvidence, ...fileEvidence, ...importEvidence].slice(0, 3);
        const evidenceStr = combinedEvidence.join(', ');

        const existing = featureMap.get(rule.name);
        if (existing) {
          // Keep the highest confidence
          const confidenceLevels = { low: 1, medium: 2, high: 3 };
          const currentLevel = confidenceLevels[rule.confidence];
          const existingLevel = confidenceLevels[existing.confidence];

          if (currentLevel > existingLevel) {
            existing.confidence = rule.confidence;
          }
          existing.evidence.push(evidenceStr);
        } else {
          featureMap.set(rule.name, {
            confidence: rule.confidence,
            evidence: [evidenceStr],
          });
        }
      }
    });

    // Convert map to Features list
    const features: Feature[] = Array.from(featureMap.entries()).map(([name, data]) => {
      // Remove duplicate evidence snippets and format
      const uniqueEvidence = Array.from(new Set(data.evidence)).join('; ');
      return {
        name,
        confidence: data.confidence,
        detectedFrom: uniqueEvidence,
      };
    });

    return features;
  }

  /**
   * Helper to recursively flatten the file tree into separate lists of folders and files.
   */
  private static flattenTree(nodes: FileTreeNode[], folders: string[], files: string[]): void {
    const traverse = (node: FileTreeNode) => {
      if (node.type === 'directory') {
        folders.push(node.name);
        if (node.children) {
          node.children.forEach(traverse);
        }
      } else {
        files.push(node.name);
      }
    };

    nodes.forEach(traverse);
  }
}
