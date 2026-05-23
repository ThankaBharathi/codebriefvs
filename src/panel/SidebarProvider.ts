import * as fs from 'fs';

import * as vscode from 'vscode';

import { logger } from '../utils/logger';

import { MessageHandler } from './MessageHandler';

/**
 * Provides and manages the sidebar webview panel layout within the VS Code UI.
 */
export class SidebarProvider implements vscode.WebviewViewProvider {
  public static readonly viewType = 'devbrief.sidebarView';
  private view?: vscode.WebviewView;

  constructor(
    private readonly extensionUri: vscode.Uri,
    private readonly context: vscode.ExtensionContext
  ) {}

  /**
   * Resolves the WebviewView, configuring options, security, and loading HTML.
   *
   * @param webviewView - Webview panel instance to initialize
   * @param context - Context information about webview view resolution
   * @param token - Token to cancel resolving processes
   */
  public resolveWebviewView(
    webviewView: vscode.WebviewView,
    context: vscode.WebviewViewResolveContext,
    token: vscode.CancellationToken
  ): void {
    logger.info('[SidebarProvider] Resolving sidebar webview view');
    this.view = webviewView;

    webviewView.webview.options = {
      enableScripts: true,
      localResourceRoots: [
        this.extensionUri,
        vscode.Uri.joinPath(this.extensionUri, 'dist', 'webview')
      ],
    };

    webviewView.webview.html = this.getHtmlForWebview(webviewView.webview);

    webviewView.webview.onDidReceiveMessage(async (message) => {
      try {
        await MessageHandler.handleMessage(message, webviewView.webview, this.context);
      } catch (error) {
        logger.error(`[SidebarProvider] Error handling webview message: ${error instanceof Error ? error.message : String(error)}`);
      }
    });
  }

  /**
   * Refreshes the webview by executing the analysis pipeline.
   */
  public async forceRefresh(): Promise<void> {
    if (this.view) {
      this.view.show(true);
      await MessageHandler.handleMessage({ type: 'REFRESH' }, this.view.webview, this.context);
    }
  }

  /**
   * Generates the index document markup containing scripts, styling, and security configurations.
   */
  private getHtmlForWebview(webview: vscode.Webview): string {
    const styleResetUri = webview.asWebviewUri(
      vscode.Uri.joinPath(this.extensionUri, 'media', 'reset.css')
    );
    const styleVSCodeUri = webview.asWebviewUri(
      vscode.Uri.joinPath(this.extensionUri, 'media', 'vscode.css')
    );
    const styleMainUri = webview.asWebviewUri(
      vscode.Uri.joinPath(this.extensionUri, 'dist', 'webview', 'style.css')
    );
    const scriptMainUri = webview.asWebviewUri(
      vscode.Uri.joinPath(this.extensionUri, 'dist', 'webview', 'main.js')
    );

    const templatePath = vscode.Uri.joinPath(
      this.extensionUri, 'dist', 'webview', 'index.html'
    );
    let bodyHtml = '';
    try {
      bodyHtml = fs.readFileSync(templatePath.fsPath, 'utf8');
    } catch (error) {
      logger.error(`[SidebarProvider] Failed to read index.html template: ${error instanceof Error ? error.message : String(error)}`);
      bodyHtml = '<div class="error-msg">Failed to load UI template.</div>';
    }

    const nonce = this.getNonce();

    return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <meta http-equiv="Content-Security-Policy" content="default-src 'none'; img-src ${webview.cspSource} https:; style-src ${webview.cspSource} 'unsafe-inline'; script-src 'nonce-${nonce}';">
  
  <link href="${styleResetUri}" rel="stylesheet" />
  <link href="${styleVSCodeUri}" rel="stylesheet" />
  <link href="${styleMainUri}" rel="stylesheet" />
  <title>DevBrief</title>
</head>
<body>
  ${bodyHtml}
  <script nonce="${nonce}" src="${scriptMainUri}"></script>
</body>
</html>`;
  }

  /**
   * Generates random nonce for validation purposes.
   */
  private getNonce(): string {
    let text = '';
    const possible = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
    for (let i = 0; i < 32; i++) {
      text += possible.charAt(Math.floor(Math.random() * possible.length));
    }
    return text;
  }
}
