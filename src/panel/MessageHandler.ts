import * as vscode from 'vscode';
import { Scanner } from '../scanner/index';
import { Analyzer } from '../analyzers/index';
import { Generator } from '../generators/index';
import { WebviewToExtensionMessage, ExtensionToWebviewMessage } from '../types/message.types';
import { AnalysisResult } from '../types/analysis.types';
import { GeneratedContent } from '../types/generation.types';
import { logger } from '../utils/logger';

export class MessageHandler {
  private static lastAnalysis: AnalysisResult | null = null;
  private static lastContent: GeneratedContent | null = null;

  /**
   * Handles messages received from the webview.
   */
  public static async handleMessage(
    message: WebviewToExtensionMessage,
    webview: vscode.Webview,
    context: vscode.ExtensionContext
  ): Promise<void> {
    logger.info(`Received webview message of type: ${message.type}`);

    switch (message.type) {
      case 'READY':
        // If we already have a cached result, send it back immediately
        if (this.lastAnalysis && this.lastContent) {
          logger.info('Sending cached analysis to webview');
          this.postToWebview(webview, {
            type: 'ANALYSIS_COMPLETE',
            payload: {
              analysis: this.lastAnalysis,
              content: this.lastContent,
            },
          });
        }
        break;

      case 'ANALYZE_PROJECT':
      case 'REFRESH':
        await this.runAnalysis(webview);
        break;

      case 'COPY_TEXT':
        await this.handleCopyText(message.payload.content, message.payload.label, webview);
        break;

      case 'EXPORT_README':
        await this.handleExportReadme(webview);
        break;

      default:
        logger.warn(`Unhandled message type`);
    }
  }

  /**
   * Helper to post strongly-typed messages back to the webview.
   */
  private static postToWebview(webview: vscode.Webview, msg: ExtensionToWebviewMessage): void {
    webview.postMessage(msg);
  }

  /**
   * Runs the full static analysis and generation pipeline.
   */
  private static async runAnalysis(webview: vscode.Webview): Promise<void> {
    this.postToWebview(webview, { type: 'ANALYSIS_START' });

    // Ensure there is a workspace open
    const workspaceFolders = vscode.workspace.workspaceFolders;
    if (!workspaceFolders || workspaceFolders.length === 0) {
      logger.error('No workspace folder is currently open');
      this.postToWebview(webview, {
        type: 'ANALYSIS_ERROR',
        payload: { message: 'No workspace folder open. Please open a directory in VS Code to analyze.' },
      });
      vscode.window.showErrorMessage('CodeBrief: Please open a workspace folder first.');
      return;
    }

    const workspacePath = workspaceFolders[0].uri.fsPath;

    try {
      // 1. Scan
      logger.info('Starting workspace scan');
      const scanResult = await Scanner.scanWorkspace(workspacePath);

      // 2. Analyze
      logger.info('Starting static analysis');
      const analysisResult = Analyzer.analyze(scanResult);

      // 3. Generate
      logger.info('Starting developer collateral generation');
      const generatedContent = Generator.generateAll(analysisResult);

      // Cache results
      this.lastAnalysis = analysisResult;
      this.lastContent = generatedContent;

      logger.info('Analysis pipeline complete');
      this.postToWebview(webview, {
        type: 'ANALYSIS_COMPLETE',
        payload: {
          analysis: analysisResult,
          content: generatedContent,
        },
      });

      vscode.window.showInformationMessage(`CodeBrief: Workspace "${analysisResult.projectName}" analyzed successfully!`);
    } catch (error: any) {
      const errMsg = error?.message || String(error);
      logger.error(`Error during analysis: ${errMsg}`);
      
      this.postToWebview(webview, {
        type: 'ANALYSIS_ERROR',
        payload: { message: `Analysis failed: ${errMsg}` },
      });

      vscode.window.showErrorMessage(`CodeBrief Analysis failed: ${errMsg}`);
    }
  }

  /**
   * Copies text to clipboard and notifies both host and webview.
   */
  private static async handleCopyText(content: string, label: string, webview: vscode.Webview): Promise<void> {
    try {
      await vscode.env.clipboard.writeText(content);
      logger.info(`Copied ${label} content to clipboard`);

      // Toast feedback
      vscode.window.showInformationMessage(`CodeBrief: Copied ${label} to clipboard!`);

      // Webview feedback
      this.postToWebview(webview, {
        type: 'COPY_SUCCESS',
        payload: { label },
      });
    } catch (error: any) {
      vscode.window.showErrorMessage(`Failed to copy to clipboard: ${error?.message || error}`);
    }
  }

  /**
   * Writes the generated README.md to the workspace root directory.
   */
  private static async handleExportReadme(webview: vscode.Webview): Promise<void> {
    if (!this.lastContent) {
      vscode.window.showErrorMessage('CodeBrief: No analysis content available to export.');
      return;
    }

    const workspaceFolders = vscode.workspace.workspaceFolders;
    if (!workspaceFolders || workspaceFolders.length === 0) {
      return;
    }

    const workspacePath = workspaceFolders[0].uri.fsPath;
    const readmeUri = vscode.Uri.file(`${workspacePath}/README.md`);

    try {
      // Check if file already exists to warn user (but in webview context we just write or write to README-codebrief.md)
      // The user clicked "Export README.md" - so writing to workspace root README.md is the expected direct action.
      const encoder = new TextEncoder();
      const data = encoder.encode(this.lastContent.readme);

      await vscode.workspace.fs.writeFile(readmeUri, data);
      logger.info(`Successfully wrote README.md to ${readmeUri.fsPath}`);

      vscode.window.showInformationMessage('CodeBrief: README.md successfully created/updated in your workspace root!');

      this.postToWebview(webview, {
        type: 'EXPORT_SUCCESS',
        payload: { filePath: 'README.md' },
      });
    } catch (error: any) {
      const errMsg = error?.message || String(error);
      logger.error(`Failed to export README: ${errMsg}`);
      vscode.window.showErrorMessage(`Failed to export README: ${errMsg}`);
    }
  }
}
