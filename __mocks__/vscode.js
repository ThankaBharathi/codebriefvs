const fs = require('fs');

const Uri = {
  file: (filePath) => ({
    fsPath: filePath,
    path: filePath,
    scheme: 'file',
    toString: () => `file://${filePath}`
  }),
  parse: (val) => ({
    fsPath: val,
    path: val,
    scheme: 'file',
    toString: () => val
  })
};

const FileType = {
  Unknown: 0,
  File: 1,
  Directory: 2,
  SymbolicLink: 64
};

const window = {
  createOutputChannel: jest.fn(() => ({
    appendLine: jest.fn(),
    show: jest.fn(),
    dispose: jest.fn()
  })),
  showWarningMessage: jest.fn(),
  showErrorMessage: jest.fn(),
  showInformationMessage: jest.fn()
};

const workspace = {
  getConfiguration: jest.fn(() => ({
    get: jest.fn((key, defaultValue) => {
      if (key === 'excludeFolders') {
        return ['node_modules', '.git', 'dist', 'build', '__pycache__', '.next', 'venv', '.venv', 'vendor'];
      }
      if (key === 'maxFolderDepth') {
        return 3;
      }
      return defaultValue;
    })
  })),
  fs: {
    readFile: jest.fn(async (uri) => {
      return fs.readFileSync(uri.fsPath);
    }),
    stat: jest.fn(async (uri) => {
      const stats = fs.statSync(uri.fsPath);
      return {
        type: stats.isDirectory() ? FileType.Directory : FileType.File,
        size: stats.size,
        ctime: stats.ctimeMs,
        mtime: stats.mtimeMs
      };
    }),
    readDirectory: jest.fn(async (uri) => {
      const entries = fs.readdirSync(uri.fsPath, { withFileTypes: true });
      return entries.map(entry => {
        const type = entry.isDirectory() ? FileType.Directory : FileType.File;
        return [entry.name, type];
      });
    })
  }
};

const Position = jest.fn((line, character) => ({ line, character }));
const Range = jest.fn((start, end) => ({ start, end }));
const Selection = jest.fn((anchor, active) => ({ anchor, active }));

module.exports = {
  Uri,
  FileType,
  window,
  workspace,
  Position,
  Range,
  Selection
};
