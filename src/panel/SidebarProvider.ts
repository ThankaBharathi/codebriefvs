import * as vscode from 'vscode';
import * as fs from 'fs';
import { MessageHandler } from './MessageHandler';
import { logger } from '../utils/logger';

export class SidebarProvider implements vscode.WebviewViewProvider {
  public static readonly viewType = 'codebrief.sidebarView';
  private _view?: vscode.WebviewView;

  constructor(
    private readonly _extensionUri: vscode.Uri,
    private readonly _context: vscode.ExtensionContext
  ) {}

  /**
   * Resolves the WebviewView, configuring options, security, and loading HTML.
   */
  public resolveWebviewView(
    webviewView: vscode.WebviewView,
    context: vscode.WebviewViewResolveContext,
    _token: vscode.CancellationToken
  ): void {
    logger.info('Resolving sidebar webview view');
    this._view = webviewView;

    // Configure webview settings
    webviewView.webview.options = {
    enableScripts: true,
    localResourceRoots: [
      this._extensionUri,
      vscode.Uri.joinPath(this._extensionUri, 'dist', 'webview')
    ],
  };

    // Construct the webview HTML
    webviewView.webview.html = this.getHtmlForWebview(webviewView.webview);

    // Setup message listener
    webviewView.webview.onDidReceiveMessage(async (message) => {
      try {
        await MessageHandler.handleMessage(message, webviewView.webview, this._context);
      } catch (err: any) {
        logger.error(`Error handling webview message: ${err?.message || err}`);
      }
    });
  }

  /**
   * Refreshes the webview by executing the analysis pipeline.
   */
  public async forceRefresh(): Promise<void> {
    if (this._view) {
      this._view.show(true);
      // Send a message telling it to start analysis
      await MessageHandler.handleMessage({ type: 'REFRESH' }, this._view.webview, this._context);
    }
  }

  /**
   * Helper to fetch local files, generate CSP headers, and build the index page.
   */
  private getHtmlForWebview(webview: vscode.Webview): string {
    // Resolve resource URIs
    const styleResetUri = webview.asWebviewUri(
      vscode.Uri.joinPath(this._extensionUri, 'media', 'reset.css')
    );
    const styleVSCodeUri = webview.asWebviewUri(
      vscode.Uri.joinPath(this._extensionUri, 'media', 'vscode.css')
    );
    // NEW — points to dist/webview/ where CopyPlugin puts them
    const styleMainUri = webview.asWebviewUri(
      vscode.Uri.joinPath(this._extensionUri, 'dist', 'webview', 'style.css')
    );
    const scriptMainUri = webview.asWebviewUri(
      vscode.Uri.joinPath(this._extensionUri, 'dist', 'webview', 'main.js')
    );

    const templatePath = vscode.Uri.joinPath(
      this._extensionUri, 'dist', 'webview', 'index.html'
    );
    let bodyHtml = '';
    try {
      bodyHtml = fs.readFileSync(templatePath.fsPath, 'utf8');
    } catch (err: any) {
      logger.error(`Failed to read index.html template: ${err?.message || err}`);
      bodyHtml = `<div class="error-msg">Failed to load UI template.</div>`;
    }

    // Use a nonce for Content Security Policy scripts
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
  <title>CodeBrief</title>
</head>
<body>
  <!-- Injected body markup -->
  ${bodyHtml}

  <!-- Load script using the nonce -->
  <script nonce="${nonce}" src="${scriptMainUri}"></script>
</body>
</html>`;
  }

  /**
   * Helper to generate a random nonce for CSP validation.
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
