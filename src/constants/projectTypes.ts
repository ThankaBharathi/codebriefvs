import { ProjectType } from '../types/analysis.types';

export interface ProjectTypeMetadata {
  label: string;
  description: string;
}

export const PROJECT_TYPE_METADATA: Record<ProjectType, ProjectTypeMetadata> = {
  'machine-learning': {
    label: 'Machine Learning Project',
    description: 'Classical ML pipeline including feature engineering, training, and evaluation.',
  },
  'deep-learning': {
    label: 'Deep Learning System',
    description: 'Neural network training, inference, and optimization system.',
  },
  'genai-rag': {
    label: 'GenAI / RAG Application',
    description: 'LLM-powered application using Retrieval-Augmented Generation and vector search.',
  },
  'computer-vision': {
    label: 'Computer Vision System',
    description: 'Image processing, object detection, and visual recognition system.',
  },
  'nlp': {
    label: 'Natural Language Processing System',
    description: 'Text analysis, translation, parsing, or computational linguistics pipeline.',
  },
  'frontend-web': {
    label: 'Frontend Web Application',
    description: 'Client-side SPA or MPA featuring component-driven architecture.',
  },
  'fullstack-web': {
    label: 'Full-Stack Web Application',
    description: 'End-to-end web system integrating frontend UI, server logic, and database.',
  },
  'backend-api': {
    label: 'Backend API / Service',
    description: 'REST, GraphQL, or RPC microservice handling business rules and persistence.',
  },
  'mobile': {
    label: 'Mobile Application',
    description: 'Cross-platform or native application targeting iOS and Android.',
  },
  'desktop': {
    label: 'Desktop Application',
    description: 'Native desktop utility or shell (e.g. Electron, Tauri, or Qt).',
  },
  'web3-blockchain': {
    label: 'Web3 / Decentralized Application',
    description: 'DApp integrating blockchain smart contracts, tokens, or wallets.',
  },
  'devops-infra': {
    label: 'DevOps / Infrastructure Codebase',
    description: 'Infrastructure-as-code configuration and automated deployment scripts.',
  },
  'cli-tool': {
    label: 'Command Line Tool',
    description: 'Console utility automating workflows, processing files, or running tasks.',
  },
  'data-engineering': {
    label: 'Data Pipeline',
    description: 'Large-scale ETL pipeline, data warehouse orchestration, or stream processing.',
  },
  'game': {
    label: 'Game Development Project',
    description: 'Interactive gaming experience built with canvas, engine, or web tech.',
  },
  'embedded': {
    label: 'Embedded / IoT Firmware',
    description: 'Microcontroller code, hardware interface logic, or robotics controller.',
  },
  'unknown': {
    label: 'General Codebase',
    description: 'Unclassified software repository containing source files.',
  },
};
