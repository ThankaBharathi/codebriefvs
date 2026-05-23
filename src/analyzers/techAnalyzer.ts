import type { ScanResult } from '../types/scan.types';
import type { TechStack, LanguageBreakdown } from '../types/analysis.types';

import {
  FRONTEND_PACKAGES,
  BACKEND_PACKAGES,
  DATABASE_PACKAGES,
  AI_ML_PACKAGES,
  DEVOPS_PACKAGES,
  BLOCKCHAIN_PACKAGES,
  TESTING_PACKAGES,
  MOBILE_PACKAGES,
  displayNameMap,
} from '../constants/techRules';

import { logger } from '../utils/logger';

/**
 * Analyzes workspace dependencies and source imports to reconstruct the technology stack.
 */
export class TechAnalyzer {
  /**
   * Analyzes dependencies and imports to identify tech stack components.
   *
   * @param scanResult - Comprehensive raw workspace scan result
   * @param languages - Analyzed language metrics breakdown
   * @returns Analyzed technology stack categories
   */
  public static analyze(scanResult: ScanResult, languages: LanguageBreakdown[]): TechStack {
    logger.info('[TechAnalyzer] Analyzing tech stack from dependencies and imports');

    const frontendSet = new Set<string>();
    const backendSet = new Set<string>();
    const databaseSet = new Set<string>();
    const aiMlSet = new Set<string>();
    const devopsSet = new Set<string>();
    const testingSet = new Set<string>();
    const mobileSet = new Set<string>();
    const blockchainSet = new Set<string>();
    const allDetectedSet = new Set<string>();

    const candidatePackages = new Set<string>();

    Object.keys(scanResult.dependencies).forEach((dependency) => candidatePackages.add(dependency));
    Object.keys(scanResult.devDependencies).forEach((dependency) => candidatePackages.add(dependency));

    scanResult.imports.forEach((importRecord) => {
      const moduleName = importRecord.moduleName.trim();
      if (!moduleName) {
        return;
      }
      
      if (moduleName.startsWith('.') || moduleName.startsWith('/') || moduleName.startsWith('~') || moduleName.startsWith('@/')) {
        return;
      }

      let baseModule = moduleName;
      if (moduleName.startsWith('@')) {
        const parts = moduleName.split('/');
        if (parts.length >= 2) {
          baseModule = `${parts[0]}/${parts[1]}`;
        }
      } else {
        const parts = moduleName.split('/');
        baseModule = parts[0];
      }

      candidatePackages.add(baseModule);
      candidatePackages.add(moduleName);
    });

    candidatePackages.forEach((packageName) => {
      let isMatched = false;

      const addMapping = (targetSet: Set<string>): void => {
        const displayName = displayNameMap[packageName] || packageName;
        targetSet.add(displayName);
        allDetectedSet.add(displayName);
        isMatched = true;
      };

      if (FRONTEND_PACKAGES.has(packageName)) {
        addMapping(frontendSet);
      }
      if (BACKEND_PACKAGES.has(packageName)) {
        addMapping(backendSet);
      }
      if (DATABASE_PACKAGES.has(packageName)) {
        addMapping(databaseSet);
      }
      if (AI_ML_PACKAGES.has(packageName)) {
        addMapping(aiMlSet);
      }
      if (DEVOPS_PACKAGES.has(packageName)) {
        addMapping(devopsSet);
      }
      if (TESTING_PACKAGES.has(packageName)) {
        addMapping(testingSet);
      }
      if (MOBILE_PACKAGES.has(packageName)) {
        addMapping(mobileSet);
      }
      if (BLOCKCHAIN_PACKAGES.has(packageName)) {
        addMapping(blockchainSet);
      }
    });

    return {
      frontend: Array.from(frontendSet).sort(),
      backend: Array.from(backendSet).sort(),
      database: Array.from(databaseSet).sort(),
      ai_ml: Array.from(aiMlSet).sort(),
      devops: Array.from(devopsSet).sort(),
      testing: Array.from(testingSet).sort(),
      mobile: Array.from(mobileSet).sort(),
      blockchain: Array.from(blockchainSet).sort(),
      languages,
      allDetected: Array.from(allDetectedSet).sort(),
    };
  }
}
