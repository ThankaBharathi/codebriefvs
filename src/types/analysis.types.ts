import { GitInfo } from './scan.types';

export type ProjectType =
  | 'machine-learning'
  | 'deep-learning'
  | 'genai-rag'
  | 'computer-vision'
  | 'nlp'
  | 'frontend-web'
  | 'fullstack-web'
  | 'backend-api'
  | 'mobile'
  | 'desktop'
  | 'web3-blockchain'
  | 'devops-infra'
  | 'cli-tool'
  | 'data-engineering'
  | 'game'
  | 'embedded'
  | 'unknown';

export type ArchitecturePattern =
  | 'mvc'
  | 'microservices'
  | 'serverless'
  | 'monorepo'
  | 'monolith'
  | 'layered'
  | 'event-driven'
  | 'jamstack'
  | 'unknown';

export interface TechStack {
  frontend: string[];
  backend: string[];
  database: string[];
  ai_ml: string[];
  devops: string[];
  testing: string[];
  mobile: string[];
  blockchain: string[];
  languages: LanguageBreakdown[];
  allDetected: string[];
}

export interface LanguageBreakdown {
  language: string;
  fileCount: number;
  percentage: number;
}

export interface Feature {
  name: string;
  confidence: 'high' | 'medium' | 'low';
  detectedFrom: string; // e.g. "folder: auth/, file: login.ts"
}

export interface ComplexityScore {
  total: number; // 1–100
  breakdown: {
    techDiversity: number;   // 0–25
    featureCount: number;    // 0–25
    codebaseSize: number;    // 0–25
    integrationDepth: number; // 0–25
  };
  label: 'Beginner' | 'Intermediate' | 'Advanced' | 'Expert';
  justification: string;
}

export interface AnalysisResult {
  projectType: ProjectType;
  projectName: string;
  techStack: TechStack;
  architecture: ArchitecturePattern;
  features: Feature[];
  complexity: ComplexityScore;
  primaryLanguage: string;
  estimatedLOC: number;
  gitInfo: GitInfo | null;
  hasTests: boolean;
  hasDocumentation: boolean;
  hasCICD: boolean;
  hasDocker: boolean;
  analyzedAt: Date;
}
