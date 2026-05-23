import type { AnalysisResult } from '../types/analysis.types';

import { BadgeGenerator } from './badgeGenerator';

import { logger } from '../utils/logger';

/**
 * Generates a professional, production-grade README.md for the analyzed workspace.
 */
export class ReadmeGenerator {
  /**
   * Generates a professional, production-grade README.md.
   *
   * @param analysis - Unified AnalysisResult details model
   * @returns Formatted markdown README content
   */
  public static generate(analysis: AnalysisResult): string {
    logger.info('[ReadmeGenerator] Generating professional README.md');

    const badgesRow = BadgeGenerator.generate(analysis);

    const runInstructions = this.getRunInstructions(analysis);

    const featureSection = analysis.features.length > 0
      ? analysis.features.map((featureItem) => `- **${featureItem.name}**: Detected via \`${featureItem.detectedFrom}\` (${featureItem.confidence} confidence).`).join('\n')
      : '- **Core System Pipeline**: Analyzed workspace and structured execution flow.';

    const tech = analysis.techStack;
    const techCategories: string[] = [];

    if (tech.frontend.length > 0) {
      techCategories.push(`- **Frontend**: ${tech.frontend.join(', ')}`);
    }
    if (tech.backend.length > 0) {
      techCategories.push(`- **Backend & APIs**: ${tech.backend.join(', ')}`);
    }
    if (tech.database.length > 0) {
      techCategories.push(`- **Database**: ${tech.database.join(', ')}`);
    }
    if (tech.ai_ml.length > 0) {
      techCategories.push(`- **AI & Machine Learning**: ${tech.ai_ml.join(', ')}`);
    }
    if (tech.devops.length > 0) {
      techCategories.push(`- **DevOps & Infrastructure**: ${tech.devops.join(', ')}`);
    }
    if (tech.testing.length > 0) {
      techCategories.push(`- **Testing & Quality**: ${tech.testing.join(', ')}`);
    }
    if (tech.mobile.length > 0) {
      techCategories.push(`- **Mobile Applications**: ${tech.mobile.join(', ')}`);
    }
    if (tech.blockchain.length > 0) {
      techCategories.push(`- **Web3 & Blockchain**: ${tech.blockchain.join(', ')}`);
    }

    const techStackSection = techCategories.length > 0
      ? techCategories.join('\n')
      : `- **Primary Language**: ${analysis.primaryLanguage}`;

    let architectureText = '';
    switch (analysis.architecture) {
      case 'mvc':
        architectureText = 'This repository adheres to the Model-View-Controller (MVC) architectural pattern, separating the data layer, visual interfaces, and request/logic routing.';
        break;
      case 'monorepo':
        architectureText = 'Organized as a monorepo workspace. Multiple sub-packages/apps reside within this codebase under shared dependencies and versioning rules.';
        break;
      case 'microservices':
        architectureText = 'Structured as multiple independent microservices. Each service encapsulates its own domain model, routing, and environment settings, typically unified via Docker Compose.';
        break;
      case 'serverless':
        architectureText = 'Configured using serverless architectures, deploying isolated execution functions/handlers triggered by standard API events or cloud cron jobs.';
        break;
      case 'layered':
        architectureText = 'Follows a clean/layered/hexagonal architecture separating core domains, application services, repository interfaces, and infra adapters.';
        break;
      case 'event-driven':
        architectureText = 'Adopts an event-driven flow leveraging publish/subscribe messaging channels, message queues, and async consumer handlers.';
        break;
      case 'jamstack':
        architectureText = 'Employs a JAMstack architecture consisting of static markup files and serverless endpoint integrations for maximum page speed and security.';
        break;
      case 'monolith':
        architectureText = 'Built as a cohesive monolithic codebase where data layer, backend routes, and business rules share a unified execution process.';
        break;
      default:
        architectureText = 'Constructed with standard directory organizations separating logic files, helper modules, and static assets.';
    }

    return `# ${analysis.projectName}

${badgesRow}

## Description

Welcome to **${analysis.projectName}**! This is a professional **${analysis.projectType.replace(/-/g, ' ')}** codebase designed and developed with **${analysis.primaryLanguage}**. 

The architecture is built using a **${analysis.architecture.toUpperCase()}** pattern to guarantee maintainability, modularity, and smooth scaling.

---

## Key Features

${featureSection}

---

## Technology Stack

${techStackSection}

---

## Architectural Design

${architectureText}

To inspect the file organization, view the project tree:
- Modular folders separating core features
- Centralized configuration files for setup and execution
- Unified workspace settings

---

## Getting Started

### Prerequisites

Ensure you have the appropriate runtime installed for **${analysis.primaryLanguage}** development.

### Installation

\`\`\`bash
${runInstructions.install}
\`\`\`

### Running the Application

\`\`\`bash
${runInstructions.run}
\`\`\`

${analysis.hasTests ? `### Running Tests

\`\`\`bash
${runInstructions.test}
\`\`\`
` : ''}---

## License

This project is licensed under the MIT License. See the LICENSE file for more details.

---
_Generated automatically by [DevBrief](https://github.com/ThankaBharathi/codebriefvs)_
`;
  }

  /**
   * Derives runtime configuration setup commands based on technologies.
   */
  private static getRunInstructions(
    analysis: AnalysisResult
  ): { install: string; run: string; test: string } {
    const language = analysis.primaryLanguage.toLowerCase();
    const tech = analysis.techStack;

    if (
      tech.frontend.includes('React') ||
      tech.frontend.includes('Next.js')
    ) {
      return {
        install: 'npm install',
        run: 'npm run dev',
        test: 'npm test',
      };
    }

    if (language === 'typescript' || language === 'javascript') {
      return {
        install: 'npm install',
        run: 'npm run dev',
        test: 'npm test',
      };
    }

    if (language === 'python') {
      return {
        install: 'pip install -r requirements.txt',
        run: 'python main.py',
        test: 'pytest',
      };
    }

    if (language === 'go') {
      return {
        install: 'go mod download',
        run: 'go run .',
        test: 'go test ./...',
      };
    }

    if (language === 'rust') {
      return {
        install: 'cargo build',
        run: 'cargo run',
        test: 'cargo test',
      };
    }

    return {
      install: 'npm install  # or install dependencies manually',
      run: 'npm run dev  # or execute the main entry file',
      test: 'npm test',
    };
  }
}
