import * as vscode from 'vscode';
import { SidebarProvider } from '../panel/SidebarProvider';
import { logger } from '../utils/logger';

/**
 * Registers the 'codebrief.refresh' command.
 */
export function registerRefreshCommand(
  context: vscode.ExtensionContext,
  sidebarProvider: SidebarProvider
): vscode.Disposable {
  return vscode.commands.registerCommand('codebrief.refresh', async () => {
    logger.info('Executing codebrief.refresh command');
    try {
      await sidebarProvider.forceRefresh();
    } catch (error: any) {
      logger.error(`Error executing refresh command: ${error?.message || error}`);
      vscode.window.showErrorMessage(`CodeBrief Refresh failed: ${error?.message || error}`);
    }
  });
}
