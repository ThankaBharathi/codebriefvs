export interface FeatureRule {
  name: string;
  folderPatterns: string[];  // folder name contains any of these
  filePatterns: string[];    // file name contains any of these
  importPatterns: string[];  // import statement contains any of these
  confidence: 'high' | 'medium' | 'low';
}

export const FEATURE_RULES: FeatureRule[] = [
  {
    name: 'User Authentication & Authorization',
    folderPatterns: ['auth', 'authentication', 'authorization', 'login', 'signup'],
    filePatterns: ['auth', 'login', 'register', 'signup', 'jwt', 'oauth', 'session', 'middleware/auth'],
    importPatterns: ['passport', 'jsonwebtoken', 'jwt', 'bcrypt', 'argon2', 'firebase-auth', 'next-auth', '@auth'],
    confidence: 'high',
  },
  {
    name: 'AI / ML Model Inference',
    folderPatterns: ['model', 'models', 'inference', 'predict', 'ml'],
    filePatterns: ['predict', 'inference', 'model', 'classifier', 'regressor'],
    importPatterns: ['sklearn', 'torch', 'tensorflow', 'keras', 'joblib', 'pickle'],
    confidence: 'high',
  },
  {
    name: 'REST API Layer',
    folderPatterns: ['routes', 'controllers', 'api', 'endpoints', 'handlers'],
    filePatterns: ['router', 'routes', 'controller', 'handler', 'api'],
    importPatterns: ['express', 'fastify', 'router', 'app.get', 'app.post'],
    confidence: 'high',
  },
  {
    name: 'Database Integration',
    folderPatterns: ['db', 'database', 'models', 'schema', 'migrations', 'repositories'],
    filePatterns: ['schema', 'model', 'entity', 'migration', 'seed', 'repository'],
    importPatterns: ['mongoose', 'prisma', 'typeorm', 'sequelize', 'pg', 'mongodb', 'sqlite'],
    confidence: 'high',
  },
  {
    name: 'Payment Processing',
    folderPatterns: ['payment', 'payments', 'billing', 'checkout', 'subscription'],
    filePatterns: ['payment', 'stripe', 'razorpay', 'paypal', 'checkout', 'billing'],
    importPatterns: ['stripe', 'razorpay', '@stripe/stripe-js', 'paypal'],
    confidence: 'high',
  },
  {
    name: 'Real-time Communication',
    folderPatterns: ['socket', 'websocket', 'realtime', 'chat', 'live'],
    filePatterns: ['socket', 'ws', 'chat', 'realtime', 'broadcast'],
    importPatterns: ['socket.io', 'ws', 'socket.io-client', 'ably', 'pusher'],
    confidence: 'high',
  },
  {
    name: 'File Upload & Storage',
    folderPatterns: ['upload', 'uploads', 'storage', 'media', 'files'],
    filePatterns: ['upload', 'storage', 'multer', 's3', 'cloudinary', 'file'],
    importPatterns: ['multer', 'aws-sdk', '@aws-sdk/s3', 'cloudinary', 'formidable'],
    confidence: 'high',
  },
  {
    name: 'Email Notifications',
    folderPatterns: ['email', 'mail', 'notifications', 'mailer'],
    filePatterns: ['email', 'mailer', 'sendgrid', 'nodemailer', 'smtp'],
    importPatterns: ['nodemailer', 'sendgrid', '@sendgrid/mail', 'resend', 'postmark'],
    confidence: 'high',
  },
  {
    name: 'Data Visualization & Charts',
    folderPatterns: ['charts', 'dashboard', 'analytics', 'visualization', 'graphs'],
    filePatterns: ['chart', 'graph', 'dashboard', 'analytics', 'visualization'],
    importPatterns: ['recharts', 'd3', 'chart.js', 'plotly', 'victory', 'nivo', 'apexcharts'],
    confidence: 'high',
  },
  {
    name: 'Smart Contracts',
    folderPatterns: ['contracts', 'solidity', 'hardhat', 'foundry'],
    filePatterns: ['.sol', 'contract', 'token', 'nft', 'dao', 'vault'],
    importPatterns: ['@openzeppelin', 'hardhat', 'ethers', 'foundry'],
    confidence: 'high',
  },
  {
    name: 'State Management',
    folderPatterns: ['store', 'redux', 'state', 'context'],
    filePatterns: ['store', 'reducer', 'action', 'slice', 'context'],
    importPatterns: ['redux', '@reduxjs/toolkit', 'zustand', 'jotai', 'recoil', 'mobx', 'pinia'],
    confidence: 'medium',
  },
  {
    name: 'Caching Layer',
    folderPatterns: ['cache', 'caching', 'redis'],
    filePatterns: ['cache', 'redis', 'memcache'],
    importPatterns: ['redis', 'ioredis', 'node-cache', 'lru-cache'],
    confidence: 'medium',
  },
  {
    name: 'Background Jobs & Queues',
    folderPatterns: ['jobs', 'workers', 'queue', 'tasks', 'cron'],
    filePatterns: ['job', 'worker', 'queue', 'task', 'cron', 'bull', 'agenda'],
    importPatterns: ['bull', 'bullmq', 'bee-queue', 'agenda', 'celery', 'rq'],
    confidence: 'medium',
  },
  {
    name: 'Data Preprocessing Pipeline',
    folderPatterns: ['preprocessing', 'preprocess', 'etl', 'pipeline', 'transform'],
    filePatterns: ['preprocess', 'transform', 'clean', 'pipeline', 'feature'],
    importPatterns: ['pandas', 'numpy', 'sklearn.preprocessing', 'sklearn.pipeline'],
    confidence: 'medium',
  },
  {
    name: 'Model Training & Evaluation',
    folderPatterns: ['training', 'train', 'evaluation', 'eval', 'experiments'],
    filePatterns: ['train', 'evaluate', 'experiment', 'metrics'],
    importPatterns: ['mlflow', 'wandb', 'tensorboard', 'sklearn.metrics'],
    confidence: 'high',
  },
  {
    name: 'CI/CD Pipeline',
    folderPatterns: ['.github', '.circleci', '.gitlab'],
    filePatterns: ['ci.yml', 'cd.yml', '.github/workflows', 'Jenkinsfile', '.travis.yml'],
    importPatterns: ['@actions/core', '@actions/github'],
    confidence: 'high',
  },
  {
    name: 'Docker Containerization',
    folderPatterns: ['docker'],
    filePatterns: ['Dockerfile', 'docker-compose.yml', 'docker-compose.yaml', '.dockerignore'],
    importPatterns: ['dockerode', 'docker-cli-js'],
    confidence: 'high',
  },
  {
    name: 'GraphQL API',
    folderPatterns: ['graphql', 'schema', 'resolvers', 'mutations', 'queries'],
    filePatterns: ['schema.graphql', '.graphql', 'resolver', 'mutation', 'query'],
    importPatterns: ['graphql', 'apollo-server', '@apollo/server', 'nexus', 'pothos', 'strawberry'],
    confidence: 'high',
  },
  {
    name: 'Vector Database / Embeddings',
    folderPatterns: ['embeddings', 'vectors', 'vectordb'],
    filePatterns: ['embed', 'vector', 'similarity', 'retrieval'],
    importPatterns: ['chromadb', 'pinecone', 'weaviate', 'qdrant', 'milvus', 'faiss'],
    confidence: 'high',
  },
  {
    name: 'Testing Suite',
    folderPatterns: ['test', 'tests', 'spec', '__tests__', 'e2e', 'integration'],
    filePatterns: ['.test.', '.spec.', 'test_', '_test.', 'conftest'],
    importPatterns: ['jest', 'vitest', 'pytest', 'mocha', 'cypress', 'playwright'],
    confidence: 'high',
  },
  {
    name: 'Internationalization (i18n)',
    folderPatterns: ['i18n', 'locales', 'translations', 'lang'],
    filePatterns: ['i18n', 'locale', 'translation', 'en.json', 'messages'],
    importPatterns: ['i18next', 'react-i18next', 'next-intl', 'vue-i18n', 'fluent'],
    confidence: 'medium',
  },
  {
    name: 'Search Functionality',
    folderPatterns: ['search', 'elastic', 'algolia'],
    filePatterns: ['search', 'elastic', 'algolia', 'typesense', 'meilisearch'],
    importPatterns: ['@elastic/elasticsearch', 'algoliasearch', 'typesense', 'meilisearch'],
    confidence: 'medium',
  },
];
