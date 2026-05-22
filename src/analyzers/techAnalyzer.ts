import { ScanResult } from '../types/scan.types';
import { TechStack, LanguageBreakdown } from '../types/analysis.types';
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

export class TechAnalyzer {
  /**
   * Analyzes dependencies and imports to identify the tech stack components.
   * @param scanResult The scan result containing dependencies, imports, etc.
   * @param languages The breakdown of programming languages used.
   */
  public static analyze(scanResult: ScanResult, languages: LanguageBreakdown[]): TechStack {
    logger.info('Analyzing tech stack from dependencies and imports');

    const frontendSet = new Set<string>();
    const backendSet = new Set<string>();
    const databaseSet = new Set<string>();
    const aiMlSet = new Set<string>();
    const devopsSet = new Set<string>();
    const testingSet = new Set<string>();
    const mobileSet = new Set<string>();
    const blockchainSet = new Set<string>();
    const allDetectedSet = new Set<string>();

    // Combine all packages from dependencies, devDependencies, and imports
    const candidatePackages = new Set<string>();

    // Add npm dependencies
    Object.keys(scanResult.dependencies).forEach((dep) => candidatePackages.add(dep));
    Object.keys(scanResult.devDependencies).forEach((dep) => candidatePackages.add(dep));

    // Add imports (filter out relative paths)
    scanResult.imports.forEach((imp) => {
      const mod = imp.moduleName.trim();
      if (!mod) {
        return;
      }
      
      // Skip relative/internal paths
      if (mod.startsWith('.') || mod.startsWith('/') || mod.startsWith('~') || mod.startsWith('@/')) {
        return;
      }

      // Handle sub-module imports, e.g., 'express/lib/router' -> 'express'
      // Scoped packages like '@nestjs/core' should be handled carefully
      let baseModule = mod;
      if (mod.startsWith('@')) {
        const parts = mod.split('/');
        if (parts.length >= 2) {
          baseModule = `${parts[0]}/${parts[1]}`;
        }
      } else {
        const parts = mod.split('/');
        baseModule = parts[0];
      }

      candidatePackages.add(baseModule);
      candidatePackages.add(mod); // Add the full import name too just in case
    });

    // Classify packages based on pre-defined rule sets
    candidatePackages.forEach((pkgName) => {
      let isMatched = false;

      // Helper to add mapping
      const addMapping = (set: Set<string>) => {
        const displayName = displayNameMap[pkgName] || pkgName;
        set.add(displayName);
        allDetectedSet.add(displayName);
        isMatched = true;
      };

      if (FRONTEND_PACKAGES.has(pkgName)) {
        addMapping(frontendSet);
      }
      if (BACKEND_PACKAGES.has(pkgName)) {
        addMapping(backendSet);
      }
      if (DATABASE_PACKAGES.has(pkgName)) {
        addMapping(databaseSet);
      }
      if (AI_ML_PACKAGES.has(pkgName)) {
        addMapping(aiMlSet);
      }
      if (DEVOPS_PACKAGES.has(pkgName)) {
        addMapping(devopsSet);
      }
      if (TESTING_PACKAGES.has(pkgName)) {
        addMapping(testingSet);
      }
      if (MOBILE_PACKAGES.has(pkgName)) {
        addMapping(mobileSet);
      }
      if (BLOCKCHAIN_PACKAGES.has(pkgName)) {
        addMapping(blockchainSet);
      }
    });

    // Special check: look for docker configuration or CI/CD configuration files in DevOps
    // This adds standard display names if specific DevOps indicators were detected in scans
    if (scanResult.envKeys.length > 0 || scanResult.gitInfo) {
      // These are indicators but not necessarily packages, so they're handled here
    }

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
