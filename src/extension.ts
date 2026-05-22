import * as vscode from 'vscode';
import { logger } from './utils/logger';
import { SidebarProvider } from './panel/SidebarProvider';
import { registerCommands } from './commands/index';

/**
 * Extension entry activation point.
 */
export function activate(context: vscode.ExtensionContext): void {
  // 1. Initialize Logger
  logger.init(context);
  logger.info('CodeBrief extension is activating...');

  // 2. React to configuration changes dynamically
  context.subscriptions.push(
    vscode.workspace.onDidChangeConfiguration((e) => {
      if (e.affectsConfiguration('codebrief.logLevel')) {
        logger.refreshConfig();
        logger.info('Logger configurations refreshed.');
      }
    })
  );

  // 3. Instantiate Sidebar Provider
  const sidebarProvider = new SidebarProvider(context.extensionUri, context);

  // 4. Register Webview View Provider
  context.subscriptions.push(
    vscode.window.registerWebviewViewProvider(
      SidebarProvider.viewType,
      sidebarProvider
    )
  );

  // 5. Register all custom Commands
  const commandDisposables = registerCommands(context, sidebarProvider);
  context.subscriptions.push(...commandDisposables);

  logger.info('CodeBrief extension successfully activated.');
}

/**
 * Extension entry deactivation point.
 */
export function deactivate(): void {
  logger.info('CodeBrief extension deactivated.');
}
