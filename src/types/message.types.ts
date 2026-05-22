export type WebviewToExtensionMessage =
  | { type: 'ANALYZE_PROJECT' }
  | { type: 'EXPORT_README' }
  | { type: 'COPY_TEXT'; payload: { content: string; label: string } }
  | { type: 'REFRESH' }
  | { type: 'READY' };

export type ExtensionToWebviewMessage =
  | { type: 'ANALYSIS_START' }
  | { type: 'ANALYSIS_COMPLETE'; payload: { analysis: import('./analysis.types').AnalysisResult; content: import('./generation.types').GeneratedContent } }
  | { type: 'ANALYSIS_ERROR'; payload: { message: string } }
  | { type: 'COPY_SUCCESS'; payload: { label: string } }
  | { type: 'EXPORT_SUCCESS'; payload: { filePath: string } };
