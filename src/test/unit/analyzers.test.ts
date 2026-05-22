import { TechAnalyzer } from '../../analyzers/techAnalyzer';
import { FeatureAnalyzer } from '../../analyzers/featureAnalyzer';
import { ProjectClassifier } from '../../analyzers/projectClassifier';
import { ArchitectureAnalyzer } from '../../analyzers/architectureAnalyzer';
import { ComplexityScorer } from '../../analyzers/complexityScorer';
import { LanguageAnalyzer } from '../../analyzers/languageAnalyzer';
import { mockReactProject, mockMLProject, mockWeb3Project, mockBackendProject } from '../fixtures/mockProjects';
import { TechStack, Feature, LanguageBreakdown } from '../../types/analysis.types';

describe('CodeBrief Analyzers Unit Tests', () => {
  
  // -------------------------------------------------------------
  // LanguageAnalyzer Tests
  // -------------------------------------------------------------
  describe('LanguageAnalyzer', () => {
    const fileTree = mockReactProject.fileTree;

    test('should extract primary language correctly', () => {
      const result = LanguageAnalyzer.analyze(fileTree);
      expect(result.primaryLanguage).toBe('TypeScript');
    });

    test('should return sorted language percentages', () => {
      const result = LanguageAnalyzer.analyze(fileTree);
      expect(result.languages.length).toBeGreaterThan(0);
      expect(result.languages[0].percentage).toBeGreaterThanOrEqual(result.languages[1]?.percentage || 0);
    });

    test('should estimate LOC based on file heuristics', () => {
      const result = LanguageAnalyzer.analyze(fileTree);
      // Main.tsx, Button.tsx, Navbar.tsx, authStore.ts, vite.config.ts -> 5 typescript files.
      // 5 * 180 = 900 LOC.
      expect(result.estimatedLOC).toBe(900);
    });

    test('should handle empty file trees', () => {
      const result = LanguageAnalyzer.analyze([]);
      expect(result.primaryLanguage).toBe('Unknown');
      expect(result.languages).toEqual([]);
      expect(result.estimatedLOC).toBe(0);
    });

    test('should identify JavaScript extensions correctly', () => {
      const jsTree = [{ name: 'index.js', relativePath: 'index.js', type: 'file' as const, extension: 'js' }];
      const result = LanguageAnalyzer.analyze(jsTree);
      expect(result.primaryLanguage).toBe('JavaScript');
      expect(result.languages[0].language).toBe('JavaScript');
    });

    test('should identify Python extensions correctly', () => {
      const pyTree = [{ name: 'app.py', relativePath: 'app.py', type: 'file' as const, extension: 'py' }];
      const result = LanguageAnalyzer.analyze(pyTree);
      expect(result.primaryLanguage).toBe('Python');
    });

    test('should group unrecognized extensions under Other', () => {
      const otherTree = [{ name: 'config.xyz', relativePath: 'config.xyz', type: 'file' as const, extension: 'xyz' }];
      const result = LanguageAnalyzer.analyze(otherTree);
      expect(result.languages[0].language).toBe('Other');
    });
  });

  // -------------------------------------------------------------
  // TechAnalyzer Tests
  // -------------------------------------------------------------
  describe('TechAnalyzer', () => {
    const mockLangs: LanguageBreakdown[] = [{ language: 'TypeScript', fileCount: 5, percentage: 100 }];

    test('should categorize frontend packages correctly', () => {
      const result = TechAnalyzer.analyze(mockReactProject, mockLangs);
      expect(result.frontend).toContain('React');
      expect(result.frontend).toContain('Zustand');
    });

    test('should categorize backend packages correctly', () => {
      const result = TechAnalyzer.analyze(mockBackendProject, mockLangs);
      expect(result.backend).toContain('Express');
    });

    test('should categorize database packages correctly', () => {
      const result = TechAnalyzer.analyze(mockBackendProject, mockLangs);
      expect(result.database).toContain('Mongoose ODM');
    });

    test('should categorize testing packages correctly', () => {
      const result = TechAnalyzer.analyze(mockBackendProject, mockLangs);
      expect(result.testing).toContain('Jest');
    });

    test('should collect all classified packages into allDetected', () => {
      const result = TechAnalyzer.analyze(mockReactProject, mockLangs);
      expect(result.allDetected).toContain('React');
      expect(result.allDetected).toContain('Zustand');
      expect(result.allDetected).toContain('Vite');
    });

    test('should filter out relative internal imports', () => {
      const projectWithRelativeImports = {
        ...mockReactProject,
        imports: [{ filePath: 'src/main.tsx', moduleName: './components/Button', importType: 'esm' as const }]
      };
      const result = TechAnalyzer.analyze(projectWithRelativeImports, mockLangs);
      expect(result.allDetected).not.toContain('./components/Button');
    });

    test('should handle projects with zero dependencies and imports', () => {
      const emptyProject = { ...mockReactProject, dependencies: {}, devDependencies: {}, imports: [] };
      const result = TechAnalyzer.analyze(emptyProject, mockLangs);
      expect(result.allDetected).toEqual([]);
      expect(result.frontend).toEqual([]);
      expect(result.backend).toEqual([]);
    });
  });

  // -------------------------------------------------------------
  // FeatureAnalyzer Tests
  // -------------------------------------------------------------
  describe('FeatureAnalyzer', () => {
    test('should detect User Authentication from import signals', () => {
      const result = FeatureAnalyzer.analyze(mockBackendProject);
      const authFeature = result.find(f => f.name.includes('Authentication'));
      expect(authFeature).toBeDefined();
      expect(authFeature?.confidence).toBe('high');
    });

    test('should detect Database Integration from models folder/mongoose imports', () => {
      const result = FeatureAnalyzer.analyze(mockBackendProject);
      const dbFeature = result.find(f => f.name.includes('Database'));
      expect(dbFeature).toBeDefined();
    });

    test('should detect State Management from store folders', () => {
      const result = FeatureAnalyzer.analyze(mockReactProject);
      const stateFeature = result.find(f => f.name.includes('State Management'));
      expect(stateFeature).toBeDefined();
    });

    test('should detect Testing Suites from Jest devDependencies', () => {
      const result = FeatureAnalyzer.analyze(mockBackendProject);
      const testFeature = result.find(f => f.name.includes('Testing'));
      expect(testFeature).toBeDefined();
    });

    test('should aggregate multiple matches without duplication', () => {
      const result = FeatureAnalyzer.analyze(mockBackendProject);
      const duplicates = result.filter(f => f.name === 'User Authentication & Authorization');
      expect(duplicates.length).toBe(1);
    });

    test('should limit evidence list lengths to avoid UI overcrowding', () => {
      const result = FeatureAnalyzer.analyze(mockBackendProject);
      result.forEach(f => {
        const evidenceCount = f.detectedFrom.split(';').length;
        expect(evidenceCount).toBeLessThanOrEqual(3);
      });
    });

    test('should return empty list when no matches are found', () => {
      const emptyProject = { ...mockReactProject, fileTree: [], dependencies: {}, devDependencies: {}, imports: [], envKeys: [] };
      const result = FeatureAnalyzer.analyze(emptyProject);
      expect(result).toEqual([]);
    });
  });

  // -------------------------------------------------------------
  // ProjectClassifier Tests
  // -------------------------------------------------------------
  describe('ProjectClassifier', () => {
    test('should classify react-project as frontend-web', () => {
      const type = ProjectClassifier.classify(mockReactProject);
      expect(type).toBe('frontend-web');
    });

    test('should classify ml-project as machine-learning', () => {
      const type = ProjectClassifier.classify(mockMLProject);
      expect(type).toBe('machine-learning');
    });

    test('should classify web3-project as web3-blockchain', () => {
      const type = ProjectClassifier.classify(mockWeb3Project);
      expect(type).toBe('web3-blockchain');
    });

    test('should classify backend-project as backend-api', () => {
      const type = ProjectClassifier.classify(mockBackendProject);
      expect(type).toBe('backend-api');
    });

    test('should fallback to cli-tool for Python files without ML dependencies', () => {
      const pyProject = { ...mockMLProject, imports: [] }; // Remove imports matching ML
      const type = ProjectClassifier.classify(pyProject);
      expect(type).toBe('cli-tool');
    });

    test('should fallback to unknown for random files and folder structures', () => {
      const randomProject = { ...mockReactProject, fileTree: [], dependencies: {}, devDependencies: {}, imports: [] };
      const type = ProjectClassifier.classify(randomProject);
      expect(type).toBe('unknown');
    });

    test('should score and choose highest scoring matching rule', () => {
      const multiProject = {
        ...mockReactProject,
        dependencies: {
          'react': '^18.2.0',
          'torch': '^2.0.0', // Machine Learning Deep Learning trigger
          'tensorflow': '^2.12.0'
        }
      };
      const type = ProjectClassifier.classify(multiProject);
      expect(type).toBe('deep-learning'); // deep learning gets higher base score for multiple packages
    });
  });

  // -------------------------------------------------------------
  // ArchitectureAnalyzer Tests
  // -------------------------------------------------------------
  describe('ArchitectureAnalyzer', () => {
    test('should detect MVC architecture from controllers, models, and views folders', () => {
      const mvcProject = {
        ...mockBackendProject,
        fileTree: [
          ...mockBackendProject.fileTree,
          { name: 'views', relativePath: 'src/views', type: 'directory' as const, extension: null }
        ]
      };
      const pattern = ArchitectureAnalyzer.analyze(mvcProject);
      expect(pattern).toBe('mvc');
    });

    test('should detect Monorepo from pnpm-workspace file configurations', () => {
      const pnpmProject = {
        ...mockReactProject,
        fileTree: [{ name: 'pnpm-workspace.yaml', relativePath: 'pnpm-workspace.yaml', type: 'file' as const, extension: 'yaml' }]
      };
      const pattern = ArchitectureAnalyzer.analyze(pnpmProject);
      expect(pattern).toBe('monorepo');
    });

    test('should detect Microservices from docker compose and separate services subfolders', () => {
      const servicesProject = {
        ...mockReactProject,
        fileTree: [
          { name: 'docker-compose.yml', relativePath: 'docker-compose.yml', type: 'file' as const, extension: 'yml' },
          { name: 'auth-service', relativePath: 'auth-service', type: 'directory' as const, extension: null },
          { name: 'user-service', relativePath: 'user-service', type: 'directory' as const, extension: null }
        ]
      };
      const pattern = ArchitectureAnalyzer.analyze(servicesProject);
      expect(pattern).toBe('microservices');
    });

    test('should detect Serverless from serverless config YAML configurations', () => {
      const slsProject = {
        ...mockReactProject,
        fileTree: [{ name: 'serverless.yml', relativePath: 'serverless.yml', type: 'file' as const, extension: 'yml' }]
      };
      const pattern = ArchitectureAnalyzer.analyze(slsProject);
      expect(pattern).toBe('serverless');
    });

    test('should detect Layered architecture from repository/service folder layouts', () => {
      const layeredProject = {
        ...mockBackendProject,
        fileTree: [
          { name: 'repositories', relativePath: 'src/repositories', type: 'directory' as const, extension: null },
          { name: 'services', relativePath: 'src/services', type: 'directory' as const, extension: null }
        ]
      };
      const pattern = ArchitectureAnalyzer.analyze(layeredProject);
      expect(pattern).toBe('layered');
    });

    test('should detect Event-Driven from BullMQ/AMQP dependency imports', () => {
      const eventProject = {
        ...mockBackendProject,
        dependencies: { 'bullmq': '^1.0.0' }
      };
      const pattern = ArchitectureAnalyzer.analyze(eventProject);
      expect(pattern).toBe('event-driven');
    });

    test('should fallback to Monolith for basic Node backend packages', () => {
      const pattern = ArchitectureAnalyzer.analyze(mockBackendProject);
      expect(pattern).toBe('monolith');
    });
  });

  // -------------------------------------------------------------
  // ComplexityScorer Tests
  // -------------------------------------------------------------
  describe('ComplexityScorer', () => {
    const mockTech: TechStack = {
      frontend: ['React', 'Zustand'],
      backend: [],
      database: [],
      ai_ml: [],
      devops: [],
      testing: [],
      mobile: [],
      blockchain: [],
      languages: [],
      allDetected: ['React', 'Zustand', 'Vite']
    };
    const mockFeatures: Feature[] = [
      { name: 'State Management', confidence: 'medium', detectedFrom: '' }
    ];

    test('should score beginner projects correctly', () => {
      const score = ComplexityScorer.calculate(mockReactProject, mockTech, mockFeatures, 500, false, false, false);
      expect(score.total).toBeLessThanOrEqual(25);
      expect(score.label).toBe('Beginner');
    });

    test('should score intermediate projects correctly', () => {
      const score = ComplexityScorer.calculate(mockReactProject, mockTech, mockFeatures, 3000, true, false, false);
      // LOC > 1000 increases size score, testing adds integration points
      expect(score.total).toBeGreaterThan(25);
      expect(score.total).toBeLessThanOrEqual(50);
      expect(score.label).toBe('Intermediate');
    });

    test('should score advanced projects correctly', () => {
      const advancedTech = { ...mockTech, database: ['MongoDB'], allDetected: ['React', 'Zustand', 'Vite', 'MongoDB', 'Express', 'Mongoose'] };
      const score = ComplexityScorer.calculate(mockReactProject, advancedTech, mockFeatures, 10000, true, true, true);
      expect(score.total).toBeGreaterThan(50);
      expect(score.total).toBeLessThanOrEqual(75);
      expect(score.label).toBe('Advanced');
    });

    test('should score expert projects correctly', () => {
      const expertTech = {
        ...mockTech,
        database: ['MongoDB'],
        allDetected: ['React', 'Zustand', 'Vite', 'MongoDB', 'Express', 'Mongoose', 'Docker', 'Jest', 'TypeScript', 'Web3']
      };
      const manyFeatures: Feature[] = [
        ...mockFeatures,
        { name: 'User Authentication', confidence: 'high', detectedFrom: '' },
        { name: 'Database Integration', confidence: 'high', detectedFrom: '' },
        { name: 'CI/CD Pipeline', confidence: 'high', detectedFrom: '' },
        { name: 'Docker Containerization', confidence: 'high', detectedFrom: '' },
        { name: 'Testing Suite', confidence: 'high', detectedFrom: '' }
      ];
      const expertProject = {
        ...mockReactProject,
        gitInfo: { ...mockReactProject.gitInfo!, commitCount: 500 }
      };

      const score = ComplexityScorer.calculate(expertProject, expertTech, manyFeatures, 30000, true, true, true);
      expect(score.total).toBeGreaterThan(75);
      expect(score.label).toBe('Expert');
    });

    test('should write a descriptive technical justification detailing all parameters', () => {
      const score = ComplexityScorer.calculate(mockReactProject, mockTech, mockFeatures, 500, false, false, false);
      expect(score.justification).toContain('Beginner');
      expect(score.justification).toContain('3 distinct technologies');
    });

    test('should constrain total score within 1 to 100 limits', () => {
      const score = ComplexityScorer.calculate(mockReactProject, mockTech, [], 0, false, false, false);
      expect(score.total).toBeGreaterThanOrEqual(1);
      expect(score.total).toBeLessThanOrEqual(100);
    });

    test('should tally breakdown categories exactly', () => {
      const score = ComplexityScorer.calculate(mockReactProject, mockTech, mockFeatures, 1200, true, true, true);
      const sum = score.breakdown.techDiversity + score.breakdown.featureCount + score.breakdown.codebaseSize + score.breakdown.integrationDepth;
      expect(score.total).toBe(sum);
    });
  });
});
