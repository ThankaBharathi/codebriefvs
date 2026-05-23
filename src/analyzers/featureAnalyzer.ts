import type { ScanResult, FileTreeNode } from '../types/scan.types';
import type { Feature } from '../types/analysis.types';

import { FEATURE_RULES } from '../constants/featureRules';

import { logger } from '../utils/logger';

/**
 * Analyzes workspace artifacts and code imports to identify functional application features.
 */
export class FeatureAnalyzer {
  /**
   * Analyzes the scan results to detect application features based on rules.
   *
   * @param scanResult - Raw repository scan output
   * @returns Array of identified application features with confidence ratings
   */
  public static analyze(scanResult: ScanResult): Feature[] {
    logger.info('[FeatureAnalyzer] Analyzing features from workspace file tree and imports');

    const folders: string[] = [];
    const files: string[] = [];
    this.flattenTree(scanResult.fileTree, folders, files);

    const featureMap = new Map<string, { confidence: 'high' | 'medium' | 'low'; evidence: string[] }>();

    FEATURE_RULES.forEach((featureRule) => {
      const folderEvidence: string[] = [];
      const fileEvidence: string[] = [];
      const importEvidence: string[] = [];

      featureRule.folderPatterns.forEach((pattern) => {
        folders.forEach((folder) => {
          if (folder.toLowerCase().includes(pattern.toLowerCase())) {
            folderEvidence.push(`folder: ${folder}`);
          }
        });
      });

      featureRule.filePatterns.forEach((pattern) => {
        files.forEach((file) => {
          if (file.toLowerCase().includes(pattern.toLowerCase())) {
            fileEvidence.push(`file: ${file}`);
          }
        });
      });

      featureRule.importPatterns.forEach((pattern) => {
        scanResult.imports.forEach((importRecord) => {
          if (importRecord.moduleName.toLowerCase().includes(pattern.toLowerCase())) {
            importEvidence.push(`import: ${importRecord.moduleName}`);
          }
        });
        
        Object.keys(scanResult.dependencies || {}).forEach((dependency) => {
          if (dependency.toLowerCase().includes(pattern.toLowerCase())) {
            importEvidence.push(`dependency: ${dependency}`);
          }
        });
        Object.keys(scanResult.devDependencies || {}).forEach((dependency) => {
          if (dependency.toLowerCase().includes(pattern.toLowerCase())) {
            importEvidence.push(`devDependency: ${dependency}`);
          }
        });
      });

      const totalMatches = folderEvidence.length + fileEvidence.length + importEvidence.length;
      if (totalMatches > 0) {
        const combinedEvidence = [...folderEvidence, ...fileEvidence, ...importEvidence].slice(0, 3);
        const evidenceStr = combinedEvidence.join(', ');

        const existing = featureMap.get(featureRule.name);
        if (existing) {
          const confidenceLevels = { low: 1, medium: 2, high: 3 };
          const currentLevel = confidenceLevels[featureRule.confidence];
          const existingLevel = confidenceLevels[existing.confidence];

          if (currentLevel > existingLevel) {
            existing.confidence = featureRule.confidence;
          }
          existing.evidence.push(evidenceStr);
        } else {
          featureMap.set(featureRule.name, {
            confidence: featureRule.confidence,
            evidence: [evidenceStr],
          });
        }
      }
    });

    const features: Feature[] = Array.from(featureMap.entries()).map(([name, data]) => {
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
   * Recursively flattens the file tree into separate lists of folders and files.
   */
  private static flattenTree(nodes: FileTreeNode[], folders: string[], files: string[]): void {
    const traverse = (node: FileTreeNode): void => {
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
