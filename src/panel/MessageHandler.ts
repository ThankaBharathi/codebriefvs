import * as vscode from 'vscode';

import type { WebviewToExtensionMessage, ExtensionToWebviewMessage } from '../types/message.types';
import type { AnalysisResult } from '../types/analysis.types';
import type { GeneratedContent } from '../types/generation.types';

import { logger } from '../utils/logger';

import { Scanner } from '../scanner/index';
import { Analyzer } from '../analyzers/index';
import { Generator } from '../generators/index';

/**
 * Handles incoming communications from the sidebar webview panel and runs extension routines.
 */
export class MessageHandler {
  private static lastAnalysis: AnalysisResult | null = null;
  private static lastContent: GeneratedContent | null = null;

  /**
   * Handles messages received from the webview.
   *
   * @param message - The raw message payload from the webview container
   * @param webview - Target webview communication channel
   * @param context - Extension context settings
   */
  public static async handleMessage(
    message: WebviewToExtensionMessage,
    webview: vscode.Webview,
    context: vscode.ExtensionContext
  ): Promise<void> {
    logger.info(`[MessageHandler] Received webview message of type: ${message.type}`);

    switch (message.type) {
      case 'READY':
        if (this.lastAnalysis && this.lastContent) {
          logger.info('[MessageHandler] Sending cached analysis to webview');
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
        logger.warn('[MessageHandler] Unhandled message type');
    }
  }

  /**
   * Posts strongly-typed message payloads back to the webview frame.
   */
  private static postToWebview(webview: vscode.Webview, webviewMessage: ExtensionToWebviewMessage): void {
    webview.postMessage(webviewMessage);
  }

  /**
   * Runs the full static analysis scanning and developer collateral generation pipeline.
   */
  private static async runAnalysis(webview: vscode.Webview): Promise<void> {
    this.postToWebview(webview, { type: 'ANALYSIS_START' });

    const workspaceFolders = vscode.workspace.workspaceFolders;
    if (!workspaceFolders || workspaceFolders.length === 0) {
      logger.error('[MessageHandler] No workspace folder is currently open');
      this.postToWebview(webview, {
        type: 'ANALYSIS_ERROR',
        payload: { message: 'No workspace folder open. Please open a directory in VS Code to analyze.' },
      });
      vscode.window.showErrorMessage('DevBrief: Please open a workspace folder first.');
      return;
    }

    const workspacePath = workspaceFolders[0].uri.fsPath;

    try {
      logger.info('[MessageHandler] Starting workspace scan');
      const scanResult = await Scanner.scanWorkspace(workspacePath);

      logger.info('[MessageHandler] Starting static analysis');
      const analysisResult = Analyzer.analyze(scanResult);

      logger.info('[MessageHandler] Starting developer collateral generation');
      const generatedContent = Generator.generateAll(analysisResult);

      this.lastAnalysis = analysisResult;
      this.lastContent = generatedContent;

      logger.info('[MessageHandler] Analysis pipeline completed');
      this.postToWebview(webview, {
        type: 'ANALYSIS_COMPLETE',
        payload: {
          analysis: analysisResult,
          content: generatedContent,
        },
      });

      vscode.window.showInformationMessage(`DevBrief: Workspace "${analysisResult.projectName}" analyzed successfully.`);
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : String(error);
      logger.error(`[MessageHandler] Error during analysis: ${errorMessage}`);
      
      this.postToWebview(webview, {
        type: 'ANALYSIS_ERROR',
        payload: { message: `Analysis failed: ${errorMessage}` },
      });

      vscode.window.showErrorMessage(`DevBrief analysis failed: ${errorMessage}.`);
    }
  }

  /**
   * Writes chosen output string properties onto the host operating system clipboard.
   */
  private static async handleCopyText(content: string, label: string, webview: vscode.Webview): Promise<void> {
    try {
      await vscode.env.clipboard.writeText(content);
      logger.info(`[MessageHandler] Copied ${label} content to clipboard`);

      vscode.window.showInformationMessage(`DevBrief: Copied ${label} to clipboard.`);

      this.postToWebview(webview, {
        type: 'COPY_SUCCESS',
        payload: { label },
      });
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : String(error);
      vscode.window.showErrorMessage(`Failed to copy to clipboard: ${errorMessage}.`);
    }
  }

  /**
   * Writes the generated README.md onto the workspace root folder.
   */
  private static async handleExportReadme(webview: vscode.Webview): Promise<void> {
    if (!this.lastContent) {
      vscode.window.showErrorMessage('DevBrief: No analysis content available to export.');
      return;
    }

    const workspaceFolders = vscode.workspace.workspaceFolders;
    if (!workspaceFolders || workspaceFolders.length === 0) {
      return;
    }

    const workspacePath = workspaceFolders[0].uri.fsPath;
    const readmeUri = vscode.Uri.file(`${workspacePath}/README.md`);

    try {
      const encoder = new TextEncoder();
      const data = encoder.encode(this.lastContent.readme);

      await vscode.workspace.fs.writeFile(readmeUri, data);
      logger.info(`[MessageHandler] Successfully wrote README.md to ${readmeUri.fsPath}`);

      vscode.window.showInformationMessage('DevBrief: README.md successfully created or updated in your workspace root.');

      this.postToWebview(webview, {
        type: 'EXPORT_SUCCESS',
        payload: { filePath: 'README.md' },
      });
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : String(error);
      logger.error(`[MessageHandler] Failed to export README: ${errorMessage}`);
      vscode.window.showErrorMessage(`Failed to export README: ${errorMessage}.`);
    }
  }
}
