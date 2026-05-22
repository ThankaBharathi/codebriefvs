import * as vscode from 'vscode';
import { SidebarProvider } from '../panel/SidebarProvider';
import { logger } from '../utils/logger';

/**
 * Registers the 'codebrief.analyze' command.
 */
export function registerAnalyzeCommand(
  context: vscode.ExtensionContext,
  sidebarProvider: SidebarProvider
): vscode.Disposable {
  return vscode.commands.registerCommand('codebrief.analyze', async () => {
    logger.info('Executing codebrief.analyze command');
    try {
      // Focus and trigger analysis in the sidebar panel
      await sidebarProvider.forceRefresh();
    } catch (error: any) {
      logger.error(`Error executing analyze command: ${error?.message || error}`);
      vscode.window.showErrorMessage(`CodeBrief Analyze failed: ${error?.message || error}`);
    }
  });
}
