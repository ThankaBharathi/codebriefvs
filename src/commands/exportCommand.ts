import * as vscode from 'vscode';
import { Scanner } from '../scanner/index';
import { Analyzer } from '../analyzers/index';
import { Generator } from '../generators/index';
import { logger } from '../utils/logger';

/**
 * Registers the 'codebrief.exportReadme' command.
 */
export function registerExportCommand(context: vscode.ExtensionContext): vscode.Disposable {
  return vscode.commands.registerCommand('codebrief.exportReadme', async () => {
    logger.info('Executing codebrief.exportReadme command');

    const workspaceFolders = vscode.workspace.workspaceFolders;
    if (!workspaceFolders || workspaceFolders.length === 0) {
      vscode.window.showErrorMessage('CodeBrief: Please open a workspace folder to export README.');
      return;
    }

    const workspacePath = workspaceFolders[0].uri.fsPath;

    // Show a progress indicator while executing
    await vscode.window.withProgress(
      {
        location: vscode.ProgressLocation.Notification,
        title: 'CodeBrief: Exporting README.md...',
        cancellable: false,
      },
      async (progress) => {
        try {
          progress.report({ message: 'Scanning workspace...' });
          const scan = await Scanner.scanWorkspace(workspacePath);

          progress.report({ message: 'Analyzing project metadata...' });
          const analysis = Analyzer.analyze(scan);

          progress.report({ message: 'Generating professional README...' });
          const content = Generator.generateAll(analysis);

          // Write file to workspace root
          const readmeUri = vscode.Uri.file(`${workspacePath}/README.md`);
          const encoder = new TextEncoder();
          await vscode.workspace.fs.writeFile(readmeUri, encoder.encode(content.readme));

          logger.info(`Export complete to: ${readmeUri.fsPath}`);
          vscode.window.showInformationMessage('CodeBrief: README.md successfully created/updated in workspace root!');
        } catch (error: any) {
          logger.error(`Failed to export README: ${error?.message || error}`);
          vscode.window.showErrorMessage(`CodeBrief Export Failed: ${error?.message || error}`);
        }
      }
    );
  });
}
