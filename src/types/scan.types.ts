export interface ScanResult {
  workspacePath: string;
  dependencies: DependencyMap;
  devDependencies: DependencyMap;
  fileTree: FileTreeNode[];
  imports: ImportRecord[];
  gitInfo: GitInfo | null;
  envKeys: string[];
  rawFiles: RawFileMap;
  scannedAt: Date;
}

export interface DependencyMap {
  [packageName: string]: string; // name → version string
}

export interface FileTreeNode {
  name: string;
  relativePath: string;
  type: 'file' | 'directory';
  extension: string | null;
  children?: FileTreeNode[];
}

export interface ImportRecord {
  filePath: string;
  moduleName: string;
  importType: 'esm' | 'commonjs' | 'python' | 'go' | 'rust';
}

export interface GitInfo {
  remoteUrl: string | null;
  currentBranch: string | null;
  commitCount: number;
  lastCommitDate: string | null;
  authorName: string | null;
}

export interface RawFileMap {
  [relativePath: string]: string; // path → raw content string
}
