import { BadgeGenerator } from '../../generators/badgeGenerator';
import { SummaryGenerator } from '../../generators/summaryGenerator';
import { ReadmeGenerator } from '../../generators/readmeGenerator';
import { ResumeGenerator } from '../../generators/resumeGenerator';
import { LinkedinGenerator } from '../../generators/linkedinGenerator';
import { InterviewGenerator } from '../../generators/interviewGenerator';
import { AnalysisResult } from '../../types/analysis.types';

describe('CodeBrief Generators Unit Tests', () => {
  // Mock Analysis Result for inputs
  const mockAnalysis: AnalysisResult = {
    projectName: 'test-app',
    projectType: 'fullstack-web',
    primaryLanguage: 'TypeScript',
    architecture: 'mvc',
    complexity: {
      total: 55,
      breakdown: { techDiversity: 15, featureCount: 15, codebaseSize: 10, integrationDepth: 15 },
      label: 'Advanced',
      justification: 'This is a test justification.'
    },
    techStack: {
      frontend: ['React', 'Zustand'],
      backend: ['Express'],
      database: ['MongoDB'],
      ai_ml: [],
      devops: ['Docker'],
      testing: ['Jest'],
      mobile: [],
      blockchain: [],
      languages: [
        { language: 'TypeScript', fileCount: 4, percentage: 80 },
        { language: 'CSS', fileCount: 1, percentage: 20 }
      ],
      allDetected: ['React', 'Zustand', 'Express', 'MongoDB', 'Docker', 'Jest']
    },
    features: [
      { name: 'User Authentication', confidence: 'high', detectedFrom: 'file: auth.ts' },
      { name: 'Database Integration', confidence: 'high', detectedFrom: 'file: schema.ts' }
    ],
    estimatedLOC: 900,
    gitInfo: null,
    hasTests: true,
    hasDocumentation: true,
    hasCICD: false,
    hasDocker: true,
    analyzedAt: new Date()
  };

  // -------------------------------------------------------------
  // BadgeGenerator Tests
  // -------------------------------------------------------------
  describe('BadgeGenerator', () => {
    test('should generate shields.io markdown image badges', () => {
      const badges = BadgeGenerator.generate(mockAnalysis);
      expect(badges).toContain('https://img.shields.io/badge/');
    });

    test('should include primary language badge with TypeScript specifications', () => {
      const badges = BadgeGenerator.generate(mockAnalysis);
      expect(badges).toContain('Language-TypeScript-3178c6');
    });

    test('should include complexity badge with advanced styling configurations', () => {
      const badges = BadgeGenerator.generate(mockAnalysis);
      expect(badges).toContain('Complexity-55%2F100--Advanced-orange');
    });

    test('should include tests status badge correctly', () => {
      const badges = BadgeGenerator.generate(mockAnalysis);
      expect(badges).toContain('Tests-Passing-success');
    });

    test('should encode space values correctly for shields.io URLs', () => {
      const badges = BadgeGenerator.generate(mockAnalysis);
      expect(badges).toContain('Type-fullstack%20web');
    });
  });

  // -------------------------------------------------------------
  // SummaryGenerator Tests
  // -------------------------------------------------------------
  describe('SummaryGenerator', () => {
    test('should contain project name and headers in summary', () => {
      const summary = SummaryGenerator.generate(mockAnalysis);
      expect(summary).toContain('# CodeBrief Project Summary: test-app');
    });

    test('should format tech stack items as lists in summary output', () => {
      const summary = SummaryGenerator.generate(mockAnalysis);
      expect(summary).toContain('React, Zustand');
      expect(summary).toContain('Express');
      expect(summary).toContain('MongoDB');
    });

    test('should list detected features with confidence labels in summary', () => {
      const summary = SummaryGenerator.generate(mockAnalysis);
      expect(summary).toContain('User Authentication');
      expect(summary).toContain('Confidence: _high_');
    });

    test('should include complexity justification in summary', () => {
      const summary = SummaryGenerator.generate(mockAnalysis);
      expect(summary).toContain('This is a test justification.');
    });
  });

  // -------------------------------------------------------------
  // ReadmeGenerator Tests
  // -------------------------------------------------------------
  describe('ReadmeGenerator', () => {
    test('should include markdown structure and header logo row', () => {
      const readme = ReadmeGenerator.generate(mockAnalysis);
      expect(readme).toContain('# test-app');
    });

    test('should map dynamic project type descriptions', () => {
      const readme = ReadmeGenerator.generate(mockAnalysis);
      expect(readme).toContain('fullstack web');
    });

    test('should list categories of the technology stack', () => {
      const readme = ReadmeGenerator.generate(mockAnalysis);
      expect(readme).toContain('Frontend');
      expect(readme).toContain('Backend & APIs');
      expect(readme).toContain('Database');
    });

    test('should resolve setup and installation commands for Node.js runtimes', () => {
      const readme = ReadmeGenerator.generate(mockAnalysis);
      expect(readme).toContain('npm install');
      expect(readme).toContain('npm run dev');
      expect(readme).toContain('npm test');
    });
  });

  // -------------------------------------------------------------
  // ResumeGenerator Tests
  // -------------------------------------------------------------
  describe('ResumeGenerator', () => {
    test('should output four distinct types of resume bullets', () => {
      const bullets = ResumeGenerator.generate(mockAnalysis);
      expect(bullets.short).toBeDefined();
      expect(bullets.long).toBeDefined();
      expect(bullets.atsOptimized).toBeDefined();
      expect(bullets.impactFocused).toBeDefined();
    });

    test('should construct concise short format resume bullet', () => {
      const bullets = ResumeGenerator.generate(mockAnalysis);
      expect(bullets.short.length).toBeLessThanOrEqual(180);
      expect(bullets.short).toContain('fullstack web system');
    });

    test('should replace technical placeholders inside long resume bullet template', () => {
      const bullets = ResumeGenerator.generate(mockAnalysis);
      expect(bullets.long).toContain('Built and deployed');
      expect(bullets.long).toContain('React, Zustand');
    });

    test('should inject action verbs and metrics inside ATS bullet template', () => {
      const bullets = ResumeGenerator.generate(mockAnalysis);
      expect(bullets.atsOptimized).toContain('Architected');
      expect(bullets.atsOptimized).toContain('Advanced system complexity');
    });
  });

  // -------------------------------------------------------------
  // LinkedIn & Interview Talking Points Tests
  // -------------------------------------------------------------
  describe('Social and Interview Generators', () => {
    test('should build engaging LinkedIn post text with tags and hashtags', () => {
      const post = LinkedinGenerator.generate(mockAnalysis);
      expect(post.body).toContain('test-app');
      expect(post.hashtags).toContain('#typescript');
      expect(post.hashtags).toContain('#fullstack');
      expect(post.fullText).toContain('#coding');
    });

    test('should generate five STAR interview talking points matching rules', () => {
      const points = InterviewGenerator.generate(mockAnalysis);
      expect(points.length).toBe(5);
      expect(points[0].topic).toBe('Project Motivation');
      expect(points[1].topic).toBe('Architecture & Design Decisions');
      expect(points[2].topic).toBe('Hardest Technical Challenge');
    });

    test('should write structured Situation/Task/Action/Result suggestions inside answers', () => {
      const points = InterviewGenerator.generate(mockAnalysis);
      expect(points[0].suggestedAnswer).toContain('Situation:');
      expect(points[0].suggestedAnswer).toContain('Task:');
      expect(points[0].suggestedAnswer).toContain('Action:');
      expect(points[0].suggestedAnswer).toContain('Result:');
    });
  });
});
