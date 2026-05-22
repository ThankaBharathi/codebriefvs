import * as fs from 'fs';
import * as path from 'path';
import { execSync } from 'child_process';
import { Scanner } from '../../scanner';
import { Analyzer } from '../../analyzers';
import { ReadmeGenerator } from '../../generators/readmeGenerator';
import { ResumeGenerator } from '../../generators/resumeGenerator';
import { LinkedinGenerator } from '../../generators/linkedinGenerator';
import { InterviewGenerator } from '../../generators/interviewGenerator';

const TEMP_DIR = path.join(__dirname, 'temp_fixtures');

// Helper to recursively delete a folder (handles read-only files on Windows)
function deleteFolderRecursive(dirPath: string) {
  if (fs.existsSync(dirPath)) {
    fs.readdirSync(dirPath).forEach((file) => {
      const curPath = path.join(dirPath, file);
      if (fs.lstatSync(curPath).isDirectory()) {
        deleteFolderRecursive(curPath);
      } else {
        try {
          fs.chmodSync(curPath, 0o666);
        } catch {}
        fs.unlinkSync(curPath);
      }
    });
    fs.rmdirSync(dirPath);
  }
}

// Helper to write file hierarchy
function writeFiles(basePath: string, files: Record<string, string>) {
  for (const [relativePath, content] of Object.entries(files)) {
    const fullPath = path.join(basePath, relativePath);
    const dir = path.dirname(fullPath);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
    fs.writeFileSync(fullPath, content, 'utf8');
  }
}

// Helper to setup Git inside a folder
function setupGit(dir: string) {
  try {
    execSync('git init', { cwd: dir, stdio: 'ignore' });
    execSync('git config user.name "Test Dev"', { cwd: dir, stdio: 'ignore' });
    execSync('git config user.email "test@example.com"', { cwd: dir, stdio: 'ignore' });
    fs.writeFileSync(path.join(dir, 'initial_file.txt'), 'initial content');
    execSync('git add .', { cwd: dir, stdio: 'ignore' });
    execSync('git commit -m "Initial commit"', { cwd: dir, stdio: 'ignore' });
  } catch (err) {
    console.warn(`Git init failed for ${dir}, proceeding without git metadata.`, err);
  }
}

describe('CodeBrief Integration Tests (End-to-End)', () => {
  beforeAll(() => {
    if (fs.existsSync(TEMP_DIR)) {
      deleteFolderRecursive(TEMP_DIR);
    }
    fs.mkdirSync(TEMP_DIR, { recursive: true });
  });

  afterAll(() => {
    if (fs.existsSync(TEMP_DIR)) {
      deleteFolderRecursive(TEMP_DIR);
    }
  });

  test('should scan and analyze a Frontend React project', async () => {
    const reactPath = path.join(TEMP_DIR, 'react-project');
    const files = {
      'package.json': JSON.stringify({
        name: 'my-react-app',
        dependencies: {
          react: '^18.2.0',
          'react-dom': '^18.2.0',
          zustand: '^4.4.1',
          tailwindcss: '^3.3.3',
        },
        devDependencies: {
          vite: '^4.4.9',
          typescript: '^5.1.6',
        },
      }),
      'vite.config.ts': 'export default {};',
      '.env.example': 'VITE_API_URL=https://api.example.com',
      'src/main.tsx': `
        import React from 'react';
        import ReactDOM from 'react-dom';
        import './index.css';
      `,
      'src/components/Button.tsx': `
        import React from 'react';
        export const Button = () => <button>Click me</button>;
      `,
      'src/components/Navbar.tsx': `
        import React from 'react';
        export const Navbar = () => <nav>Nav</nav>;
      `,
      'src/store/authStore.ts': `
        import { create } from 'zustand';
        export const useAuth = create(() => ({ user: null }));
      `,
    };

    writeFiles(reactPath, files);
    setupGit(reactPath);

    // Run scanner
    const scanResult = await Scanner.scanWorkspace(reactPath);
    expect(scanResult.workspacePath).toBe(reactPath);
    expect(scanResult.dependencies).toHaveProperty('react');
    expect(scanResult.devDependencies).toHaveProperty('vite');
    expect(scanResult.envKeys).toContain('VITE_API_URL');
    if (scanResult.gitInfo) {
      expect(scanResult.gitInfo.authorName).toBe('Test Dev');
    }

    // Run analyzer
    const analysis = Analyzer.analyze(scanResult);
    expect(analysis.projectName).toBe('react-project');
    expect(analysis.projectType).toBe('frontend-web');
    expect(analysis.primaryLanguage).toBe('TypeScript');
    expect(analysis.techStack.frontend).toContain('React');
    expect(analysis.techStack.frontend).toContain('Zustand');
    expect(analysis.techStack.frontend).toContain('Tailwind CSS');
    expect(analysis.techStack.frontend).toContain('Vite');
    expect(analysis.features.some(f => f.name === 'State Management')).toBe(true);

    // Run generators
    const readme = ReadmeGenerator.generate(analysis);
    expect(readme).toContain('# react-project');
    expect(readme).toContain('React');
    
    const resume = ResumeGenerator.generate(analysis);
    expect(resume.short).toBeDefined();
    expect(resume.atsOptimized).toBeDefined();

    const linkedin = LinkedinGenerator.generate(analysis);
    expect(linkedin.body).toContain('react-project');

    const interview = InterviewGenerator.generate(analysis);
    expect(interview.length).toBe(5);
  });

  test('should scan and analyze a Python Machine Learning project', async () => {
    const mlPath = path.join(TEMP_DIR, 'ml-project');
    const files = {
      'requirements.txt': `
        numpy>=1.24.0
        pandas==2.0.0
        scikit-learn>=1.2.0
      `,
      'train.py': `
        import numpy as np
        import pandas as pd
        from sklearn.ensemble import RandomForestClassifier
        print("Training model...")
      `,
      'evaluate.py': `
        import numpy as np
        from sklearn.metrics import accuracy_score
      `,
      'data/preprocess.py': `
        import pandas as pd
        print("Pre-processing...")
      `,
      'model/classifier.py': `
        # classifier configuration
      `,
    };

    writeFiles(mlPath, files);

    // Run scanner
    const scanResult = await Scanner.scanWorkspace(mlPath);
    expect(scanResult.dependencies).toHaveProperty('numpy');
    expect(scanResult.dependencies).toHaveProperty('pandas');
    expect(scanResult.dependencies).toHaveProperty('scikit-learn');

    // Run analyzer
    const analysis = Analyzer.analyze(scanResult);
    expect(analysis.projectName).toBe('ml-project');
    expect(analysis.projectType).toBe('machine-learning');
    expect(analysis.primaryLanguage).toBe('Python');
    expect(analysis.techStack.ai_ml).toContain('NumPy');
    expect(analysis.techStack.ai_ml).toContain('Pandas');
    expect(analysis.techStack.ai_ml).toContain('Scikit-Learn');
    expect(analysis.features.some(f => f.name === 'AI / ML Model Inference')).toBe(true);
    expect(analysis.features.some(f => f.name === 'Data Preprocessing Pipeline')).toBe(true);

    // Run generators
    const readme = ReadmeGenerator.generate(analysis);
    expect(readme).toContain('machine learning');
    expect(readme).toContain('NumPy');
  });

  test('should scan and analyze a Web3 Solidity project', async () => {
    const web3Path = path.join(TEMP_DIR, 'web3-project');
    const files = {
      'package.json': JSON.stringify({
        name: 'my-web3-app',
        dependencies: {
          ethers: '^5.7.2',
          '@openzeppelin/contracts': '^4.9.0',
        },
        devDependencies: {
          hardhat: '^2.14.0',
        },
      }),
      'hardhat.config.js': `
        require("@nomiclabs/hardhat-waffle");
        module.exports = {};
      `,
      'contracts/Token.sol': `
        // SPDX-License-Identifier: MIT
        pragma solidity ^0.8.0;
        import "@openzeppelin/contracts/token/ERC20/ERC20.sol";
        contract Token is ERC20 {}
      `,
      'contracts/Vault.sol': `
        // SPDX-License-Identifier: MIT
        pragma solidity ^0.8.0;
        contract Vault {}
      `,
      'scripts/deploy.js': `
        const hre = require("hardhat");
        async function main() {}
      `,
    };

    writeFiles(web3Path, files);

    // Run scanner
    const scanResult = await Scanner.scanWorkspace(web3Path);
    expect(scanResult.dependencies).toHaveProperty('ethers');
    expect(scanResult.devDependencies).toHaveProperty('hardhat');

    // Run analyzer
    const analysis = Analyzer.analyze(scanResult);
    expect(analysis.projectName).toBe('web3-project');
    expect(analysis.projectType).toBe('web3-blockchain');
    expect(analysis.primaryLanguage).toBe('Solidity');
    expect(analysis.techStack.blockchain).toContain('Ethers.js');
    expect(analysis.techStack.blockchain).toContain('OpenZeppelin Contracts');
    expect(analysis.techStack.allDetected).toContain('Hardhat');
    expect(analysis.features.some(f => f.name === 'Smart Contracts')).toBe(true);

    // Run generators
    const readme = ReadmeGenerator.generate(analysis);
    expect(readme).toContain('Solidity');
    expect(readme).toContain('Ethers.js');
  });

  test('should scan and analyze a Node/Express backend project with MVC structure', async () => {
    const backendPath = path.join(TEMP_DIR, 'backend-project');
    const files = {
      'package.json': JSON.stringify({
        name: 'my-backend-api',
        dependencies: {
          express: '^4.18.2',
          mongoose: '^7.4.0',
          jsonwebtoken: '^9.0.1',
        },
        devDependencies: {
          jest: '^29.6.1',
        },
      }),
      'src/app.js': `
        const express = require('express');
        const app = express();
      `,
      'src/controllers/authController.js': `
        const jwt = require('jsonwebtoken');
      `,
      'src/models/User.js': `
        const mongoose = require('mongoose');
      `,
      'src/routes/authRoutes.js': `
        const express = require('express');
        const router = express.Router();
      `,
      'src/views/index.html': `
        <html><body><h1>Login</h1></body></html>
      `,
    };

    writeFiles(backendPath, files);

    // Run scanner
    const scanResult = await Scanner.scanWorkspace(backendPath);
    expect(scanResult.dependencies).toHaveProperty('express');
    expect(scanResult.dependencies).toHaveProperty('mongoose');
    expect(scanResult.dependencies).toHaveProperty('jsonwebtoken');

    // Run analyzer
    const analysis = Analyzer.analyze(scanResult);
    expect(analysis.projectName).toBe('backend-project');
    expect(analysis.projectType).toBe('backend-api');
    expect(analysis.architecture).toBe('mvc');
    expect(analysis.techStack.backend).toContain('Express');
    expect(analysis.techStack.database).toContain('Mongoose ODM');
    expect(analysis.features.some(f => f.name === 'REST API Layer')).toBe(true);
    expect(analysis.features.some(f => f.name === 'Database Integration')).toBe(true);
    expect(analysis.features.some(f => f.name === 'User Authentication & Authorization')).toBe(true);

    // Run generators
    const readme = ReadmeGenerator.generate(analysis);
    expect(readme).toContain('Express');
    expect(readme).toContain('Mongoose');
  });
});
