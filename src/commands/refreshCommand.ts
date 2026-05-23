import * as vscode from 'vscode';
import { SidebarProvider } from '../panel/SidebarProvider';
import { logger } from '../utils/logger';

/**
 * Registers the 'devbrief.refresh' command.
 */
export function registerRefreshCommand(
  context: vscode.ExtensionContext,
  sidebarProvider: SidebarProvider
): vscode.Disposable {
  return vscode.commands.registerCommand('devbrief.refresh', async () => {
    logger.info('Executing devbrief.refresh command');
    try {
      await sidebarProvider.forceRefresh();
    } catch (error: any) {
      logger.error(`Error executing refresh command: ${error?.message || error}`);
      vscode.window.showErrorMessage(`DevBrief Refresh failed: ${error?.message || error}`);
    }
  });
}
