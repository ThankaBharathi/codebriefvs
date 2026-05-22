import { ScanResult } from '../../types/scan.types';

// Mock scan result for a Frontend React project
export const mockReactProject: ScanResult = {
  workspacePath: '/mock/react-project',
  dependencies: {
    'react': '^18.2.0',
    'react-dom': '^18.2.0',
    'zustand': '^4.4.1',
    'tailwindcss': '^3.3.3',
  },
  devDependencies: {
    'vite': '^4.4.9',
    'typescript': '^5.1.6',
  },
  fileTree: [
    {
      name: 'package.json',
      relativePath: 'package.json',
      type: 'file',
      extension: 'json'
    },
    {
      name: 'vite.config.ts',
      relativePath: 'vite.config.ts',
      type: 'file',
      extension: 'ts'
    },
    {
      name: 'src',
      relativePath: 'src',
      type: 'directory',
      extension: null,
      children: [
        {
          name: 'main.tsx',
          relativePath: 'src/main.tsx',
          type: 'file',
          extension: 'tsx'
        },
        {
          name: 'components',
          relativePath: 'src/components',
          type: 'directory',
          extension: null,
          children: [
            {
              name: 'Button.tsx',
              relativePath: 'src/components/Button.tsx',
              type: 'file',
              extension: 'tsx'
            },
            {
              name: 'Navbar.tsx',
              relativePath: 'src/components/Navbar.tsx',
              type: 'file',
              extension: 'tsx'
            }
          ]
        },
        {
          name: 'store',
          relativePath: 'src/store',
          type: 'directory',
          extension: null,
          children: [
            {
              name: 'authStore.ts',
              relativePath: 'src/store/authStore.ts',
              type: 'file',
              extension: 'ts'
            }
          ]
        }
      ]
    }
  ],
  imports: [
    { filePath: 'src/main.tsx', moduleName: 'react', importType: 'esm' },
    { filePath: 'src/main.tsx', moduleName: 'react-dom', importType: 'esm' },
    { filePath: 'src/store/authStore.ts', moduleName: 'zustand', importType: 'esm' }
  ],
  gitInfo: {
    remoteUrl: 'git@github.com:user/react-project.git',
    currentBranch: 'main',
    commitCount: 42,
    lastCommitDate: '2026-05-20',
    authorName: 'Test Dev'
  },
  envKeys: ['VITE_API_URL'],
  rawFiles: {},
  scannedAt: new Date()
};

// Mock scan result for a Python Machine Learning project
export const mockMLProject: ScanResult = {
  workspacePath: '/mock/ml-project',
  dependencies: {},
  devDependencies: {},
  fileTree: [
    {
      name: 'requirements.txt',
      relativePath: 'requirements.txt',
      type: 'file',
      extension: 'txt'
    },
    {
      name: 'train.py',
      relativePath: 'train.py',
      type: 'file',
      extension: 'py'
    },
    {
      name: 'evaluate.py',
      relativePath: 'evaluate.py',
      type: 'file',
      extension: 'py'
    },
    {
      name: 'model',
      relativePath: 'model',
      type: 'directory',
      extension: null,
      children: [
        {
          name: 'classifier.py',
          relativePath: 'model/classifier.py',
          type: 'file',
          extension: 'py'
        }
      ]
    },
    {
      name: 'data',
      relativePath: 'data',
      type: 'directory',
      extension: null,
      children: [
        {
          name: 'preprocess.py',
          relativePath: 'data/preprocess.py',
          type: 'file',
          extension: 'py'
        }
      ]
    }
  ],
  imports: [
    { filePath: 'train.py', moduleName: 'pandas', importType: 'python' },
    { filePath: 'train.py', moduleName: 'numpy', importType: 'python' },
    { filePath: 'train.py', moduleName: 'sklearn.ensemble', importType: 'python' },
    { filePath: 'data/preprocess.py', moduleName: 'pandas', importType: 'python' },
    { filePath: 'model/classifier.py', moduleName: 'joblib', importType: 'python' }
  ],
  gitInfo: {
    remoteUrl: 'git@github.com:user/ml-project.git',
    currentBranch: 'main',
    commitCount: 150,
    lastCommitDate: '2026-05-18',
    authorName: 'ML Engineer'
  },
  envKeys: ['AWS_ACCESS_KEY_ID'],
  rawFiles: {},
  scannedAt: new Date()
};

// Mock scan result for a Web3 Blockchain project
export const mockWeb3Project: ScanResult = {
  workspacePath: '/mock/web3-project',
  dependencies: {
    'ethers': '^5.7.2',
    '@openzeppelin/contracts': '^4.9.0'
  },
  devDependencies: {
    'hardhat': '^2.14.0'
  },
  fileTree: [
    {
      name: 'package.json',
      relativePath: 'package.json',
      type: 'file',
      extension: 'json'
    },
    {
      name: 'hardhat.config.js',
      relativePath: 'hardhat.config.js',
      type: 'file',
      extension: 'js'
    },
    {
      name: 'contracts',
      relativePath: 'contracts',
      type: 'directory',
      extension: null,
      children: [
        {
          name: 'Token.sol',
          relativePath: 'contracts/Token.sol',
          type: 'file',
          extension: 'sol'
        },
        {
          name: 'Vault.sol',
          relativePath: 'contracts/Vault.sol',
          type: 'file',
          extension: 'sol'
        }
      ]
    },
    {
      name: 'scripts',
      relativePath: 'scripts',
      type: 'directory',
      extension: null,
      children: [
        {
          name: 'deploy.js',
          relativePath: 'scripts/deploy.js',
          type: 'file',
          extension: 'js'
        }
      ]
    }
  ],
  imports: [
    { filePath: 'hardhat.config.js', moduleName: 'hardhat', importType: 'commonjs' },
    { filePath: 'scripts/deploy.js', moduleName: 'ethers', importType: 'commonjs' }
  ],
  gitInfo: null,
  envKeys: ['INFURA_API_KEY', 'PRIVATE_KEY'],
  rawFiles: {},
  scannedAt: new Date()
};

// Mock scan result for a Node Backend project
export const mockBackendProject: ScanResult = {
  workspacePath: '/mock/backend-project',
  dependencies: {
    'express': '^4.18.2',
    'mongoose': '^7.4.0',
    'jsonwebtoken': '^9.0.1'
  },
  devDependencies: {
    'jest': '^29.6.1',
    'supertest': '^6.3.3'
  },
  fileTree: [
    {
      name: 'package.json',
      relativePath: 'package.json',
      type: 'file',
      extension: 'json'
    },
    {
      name: 'src',
      relativePath: 'src',
      type: 'directory',
      extension: null,
      children: [
        {
          name: 'app.js',
          relativePath: 'src/app.js',
          type: 'file',
          extension: 'js'
        },
        {
          name: 'controllers',
          relativePath: 'src/controllers',
          type: 'directory',
          extension: null,
          children: [
            {
              name: 'authController.js',
              relativePath: 'src/controllers/authController.js',
              type: 'file',
              extension: 'js'
            }
          ]
        },
        {
          name: 'models',
          relativePath: 'src/models',
          type: 'directory',
          extension: null,
          children: [
            {
              name: 'User.js',
              relativePath: 'src/models/User.js',
              type: 'file',
              extension: 'js'
            }
          ]
        },
        {
          name: 'routes',
          relativePath: 'src/routes',
          type: 'directory',
          extension: null,
          children: [
            {
              name: 'authRoutes.js',
              relativePath: 'src/routes/authRoutes.js',
              type: 'file',
              extension: 'js'
            }
          ]
        }
      ]
    }
  ],
  imports: [
    { filePath: 'src/app.js', moduleName: 'express', importType: 'esm' },
    { filePath: 'src/controllers/authController.js', moduleName: 'jsonwebtoken', importType: 'esm' },
    { filePath: 'src/models/User.js', moduleName: 'mongoose', importType: 'esm' }
  ],
  gitInfo: {
    remoteUrl: 'https://github.com/org/backend.git',
    currentBranch: 'develop',
    commitCount: 22,
    lastCommitDate: '2026-05-19',
    authorName: 'Backend Dev'
  },
  envKeys: ['DATABASE_URL', 'JWT_SECRET'],
  rawFiles: {},
  scannedAt: new Date()
};
