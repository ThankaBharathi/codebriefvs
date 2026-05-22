import * as vscode from 'vscode';
import { Scanner } from '../scanner/index';
import { Analyzer } from '../analyzers/index';
import { Generator } from '../generators/index';
import { logger } from '../utils/logger';

interface QuickPickCollateralItem extends vscode.QuickPickItem {
  key: 'summary' | 'readme' | 'shortResume' | 'longResume' | 'atsResume' | 'impactResume' | 'linkedin' | 'interview';
}

/**
 * Registers the 'codebrief.copyCollateral' command.
 */
export function registerCopyCommand(context: vscode.ExtensionContext): vscode.Disposable {
  return vscode.commands.registerCommand('codebrief.copyCollateral', async () => {
    logger.info('Executing codebrief.copyCollateral command');

    const workspaceFolders = vscode.workspace.workspaceFolders;
    if (!workspaceFolders || workspaceFolders.length === 0) {
      vscode.window.showErrorMessage('CodeBrief: Please open a workspace folder to copy collateral.');
      return;
    }

    const workspacePath = workspaceFolders[0].uri.fsPath;

    // Show QuickPick menu for collateral types
    const options: QuickPickCollateralItem[] = [
      { key: 'summary', label: '📊 Project Summary', description: 'Technical overview and statistics' },
      { key: 'readme', label: '📝 README.md', description: 'Professional documentation' },
      { key: 'impactResume', label: '✨ Resume: Impact-Focused', description: 'Action-oriented bullet points' },
      { key: 'atsResume', label: '🤖 Resume: ATS-Optimized', description: 'Keyword-dense and scanner friendly' },
      { key: 'longResume', label: '📄 Resume: Detailed (Long)', description: 'Full description of accomplishments' },
      { key: 'shortResume', label: '✏️ Resume: Concise (Short)', description: 'Brief description for compact layouts' },
      { key: 'linkedin', label: '🚀 LinkedIn Post', description: 'Draft post with hashtags' },
      { key: 'interview', label: '💬 Interview STAR Guide', description: 'Talking points with Situation/Task/Action/Result answers' },
    ];

    const selected = await vscode.window.showQuickPick(options, {
      placeHolder: 'Select the CodeBrief collateral to copy to clipboard',
    });

    if (!selected) {
      return; // Canceled
    }

    await vscode.window.withProgress(
      {
        location: vscode.ProgressLocation.Notification,
        title: `CodeBrief: Compiling "${selected.label}"...`,
        cancellable: false,
      },
      async (progress) => {
        try {
          progress.report({ message: 'Analyzing codebase...' });
          const scan = await Scanner.scanWorkspace(workspacePath);
          const analysis = Analyzer.analyze(scan);
          const content = Generator.generateAll(analysis);

          let textToCopy = '';
          switch (selected.key) {
            case 'summary':
              textToCopy = content.projectSummary;
              break;
            case 'readme':
              textToCopy = content.readme;
              break;
            case 'shortResume':
              textToCopy = content.resume.short;
              break;
            case 'longResume':
              textToCopy = content.resume.long;
              break;
            case 'atsResume':
              textToCopy = content.resume.atsOptimized;
              break;
            case 'impactResume':
              textToCopy = content.resume.impactFocused;
              break;
            case 'linkedin':
              textToCopy = content.linkedin.fullText;
              break;
            case 'interview':
              textToCopy = content.interviewPoints
                .map(
                  (pt) => `## Topic: ${pt.topic}
Explanation: ${pt.explanation}
Follow-up: ${pt.likelyFollowUp}
Suggested Answer (STAR):
${pt.suggestedAnswer}`
                )
                .join('\n\n---\n\n');
              break;
          }

          // Write to clipboard
          await vscode.env.clipboard.writeText(textToCopy);
          vscode.window.showInformationMessage(`CodeBrief: Copied "${selected.label}" to clipboard successfully!`);
          logger.info(`Copied selected "${selected.key}" collateral`);
        } catch (error: any) {
          logger.error(`Failed to copy collateral: ${error?.message || error}`);
          vscode.window.showErrorMessage(`CodeBrief Copy Failed: ${error?.message || error}`);
        }
      }
    );
  });
}
