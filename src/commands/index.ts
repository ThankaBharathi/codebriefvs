import * as vscode from 'vscode';
import { SidebarProvider } from '../panel/SidebarProvider';
import { registerAnalyzeCommand } from './analyzeCommand';
import { registerExportCommand } from './exportCommand';
import { registerCopyCommand } from './copyCommand';
import { registerRefreshCommand } from './refreshCommand';

/**
 * Registers all VS Code commands exposed by the extension.
 */
export function registerCommands(
  context: vscode.ExtensionContext,
  sidebarProvider: SidebarProvider
): vscode.Disposable[] {
  return [
    registerAnalyzeCommand(context, sidebarProvider),
    registerExportCommand(context),
    registerCopyCommand(context),
    registerRefreshCommand(context, sidebarProvider)
  ];
}

export * from './analyzeCommand';
export * from './exportCommand';
export * from './copyCommand';
export * from './refreshCommand';
