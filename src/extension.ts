import * as vscode from 'vscode';

import { logger } from './utils/logger';

import { registerCommands } from './commands/index';
import { SidebarProvider } from './panel/SidebarProvider';

/**
 * Activates the DevBrief extension.
 * Initializes services, configuration listeners, view providers, and command registrations.
 *
 * @param context - The extension context provided by VS Code
 */
export function activate(context: vscode.ExtensionContext): void {
  logger.init(context);
  logger.info('[Extension] Activating DevBrief extension');

  context.subscriptions.push(
    vscode.workspace.onDidChangeConfiguration((event) => {
      if (event.affectsConfiguration('devbrief.logLevel')) {
        logger.refreshConfig();
        logger.info('[Extension] Logger configuration refreshed');
      }
    })
  );

  const sidebarProvider = new SidebarProvider(context.extensionUri, context);

  context.subscriptions.push(
    vscode.window.registerWebviewViewProvider(
      SidebarProvider.viewType,
      sidebarProvider
    )
  );

  const commandDisposables = registerCommands(context, sidebarProvider);
  context.subscriptions.push(...commandDisposables);

  logger.info('[Extension] Extension activated successfully');
}

/**
 * Deactivates the DevBrief extension.
 * Performs cleanup of any active extension resources.
 */
export function deactivate(): void {
  logger.info('[Extension] Extension deactivated');
}
