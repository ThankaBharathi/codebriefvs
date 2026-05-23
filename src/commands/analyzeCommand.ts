import * as vscode from 'vscode';
import { SidebarProvider } from '../panel/SidebarProvider';
import { logger } from '../utils/logger';

/**
 * Registers the 'devbrief.analyze' command.
 */
export function registerAnalyzeCommand(
  context: vscode.ExtensionContext,
  sidebarProvider: SidebarProvider
): vscode.Disposable {
  return vscode.commands.registerCommand('devbrief.analyze', async () => {
    logger.info('Executing devbrief.analyze command');
    try {
      // Focus and trigger analysis in the sidebar panel
      await sidebarProvider.forceRefresh();
    } catch (error: any) {
      logger.error(`Error executing analyze command: ${error?.message || error}`);
      vscode.window.showErrorMessage(`DevBrief Analyze failed: ${error?.message || error}`);
    }
  });
}
