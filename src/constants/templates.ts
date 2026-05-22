export const RESUME_TEMPLATES = {
  short: 'Developed a {projectType} using {topTech} to solve {coreProblem}.',
  long: 'Built and deployed a {projectType} leveraging {techStack} featuring {features}. {achievement}.',
  atsOptimized: '{verb} {projectType} using {techList} to implement {features}; achieved {complexityLabel} system complexity across {fileCount} modules.',
  impactFocused: '{verb} an {complexityLabel}-complexity {projectType} integrating {featureCount} core features across {techStack}, demonstrating full-stack proficiency in {primaryLanguage} and {topTech}.'
} as const;

export const INTERVIEW_TOPICS = [
  {
    topic: 'Project Motivation',
    explanation: 'Discuss why this project was built and the specific developer challenges it addresses.',
    likelyFollowUp: 'What was the initial problem you were trying to solve, and how did you validate that this was the right solution?',
    suggestedAnswer: 'Situation: I identified that {context} lacked a streamlined workflow. Task: I set out to build {projectName} to solve this gap. Action: Using {tech}, I designed a local, high-performance architecture. Result: This successfully resolved {outcome}, improving developer productivity.'
  },
  {
    topic: 'Architecture & Design Decisions',
    explanation: 'Explain the choice of the {architecture} pattern and how it impacts codebase structure.',
    likelyFollowUp: 'Why did you choose a {architecture} design over alternative architectural options?',
    suggestedAnswer: 'Situation: I needed a structure that allowed separation of concerns and scaling. Task: Deciding on the layout for {projectName}. Action: Adopted {architecture} to decouple business logic from scanning and generation. Result: This choice kept core code clean, modularized imports, and reduced file size footprint.'
  },
  {
    topic: 'Hardest Technical Challenge',
    explanation: 'Explain the technical bottleneck around scanning and offline parsing.',
    likelyFollowUp: 'What was the most difficult technical hurdle you faced, and how did you overcome it?',
    suggestedAnswer: 'Situation: Scanning files synchronously across large directories could lock the main thread. Task: Make directory scanning fast, asynchronous, and non-blocking. Action: Utilized VS Code\'s workspace fs API combined with async recursion and depth-throttling. Result: Achieved non-blocking parsing of {fileCount} folders within milliseconds.'
  },
  {
    topic: 'Offline Extraction Logic',
    explanation: 'Explain how rules detect languages and stack dependencies without remote LLM services.',
    likelyFollowUp: 'How does your application achieve high accuracy in classification without using external APIs or ML services?',
    suggestedAnswer: 'Situation: The extension must respect user privacy by running 100% offline. Task: Correctly classify projects and features. Action: Implemented regular expression patterns and rule maps matching specific packages and file hierarchies. Result: Delivered deterministic classifications across multiple stacks with zero network footprint.'
  },
  {
    topic: 'Scaling and Production Roadmap',
    explanation: 'Identify the next steps to scale or deploy the analysis engine.',
    likelyFollowUp: 'How would you scale this tool if it had to handle repositories with millions of lines of code?',
    suggestedAnswer: 'Situation: Large mono-repos require faster processing. Task: Design a scaling roadmap. Action: Introduce caching of file trees via a database-like key-value store and run worker threads for AST parsing. Result: Reduces re-scan times and optimizes CPU utilization to handle massive codebases.'
  }
] as const;

export const LINKEDIN_TEMPLATE = {
  intro: '🚀 Just built {projectName} — a {projectType} codebase analyzer!\n\nI wanted to share my latest project, designed to perform deep static analysis and automatically build professional documentation, resume bullets, and interview guides 100% offline.',
  featuresTitle: '✨ Key Features:',
  techTitle: '🛠️ Built With:',
  outro: 'Would love to hear your feedback on the architecture! Check out the details below. 👇\n\n#webdev #developer #programming'
} as const;
