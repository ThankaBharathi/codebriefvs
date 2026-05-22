import * as vscode from 'vscode';

export type LogLevel = 'DEBUG' | 'INFO' | 'WARN' | 'ERROR';

class Logger {
  private outputChannel: vscode.OutputChannel | null = null;
  private minLevel: LogLevel = 'INFO';

  constructor() {
    this.refreshConfig();
  }

  /**
   * Initializes the logger output channel. Must be called in extension activation.
   */
  public init(context: vscode.ExtensionContext): void {
    this.outputChannel = vscode.window.createOutputChannel('CodeBrief');
    context.subscriptions.push(this.outputChannel);
    this.refreshConfig();
  }

  /**
   * Refreshes the log level setting from workspace configuration
   */
  public refreshConfig(): void {
    const config = vscode.workspace.getConfiguration('codebrief');
    this.minLevel = (config.get<LogLevel>('logLevel') || 'INFO').toUpperCase() as LogLevel;
  }

  private shouldLog(level: LogLevel): boolean {
    const levels: Record<LogLevel, number> = {
      'DEBUG': 0,
      'INFO': 1,
      'WARN': 2,
      'ERROR': 3
    };
    return levels[level] >= levels[this.minLevel];
  }

  private formatMessage(level: LogLevel, message: string): string {
    const timestamp = new Date().toISOString().replace('T', ' ').substring(0, 19);
    return `[CodeBrief][${level}][${timestamp}] ${message}`;
  }

  private log(level: LogLevel, message: string): void {
    if (!this.shouldLog(level)) {
      return;
    }
    const formatted = this.formatMessage(level, message);
    if (this.outputChannel) {
      this.outputChannel.appendLine(formatted);
    } else {
      console.log(formatted);
    }
  }

  /**
   * Log details useful for developers debugging the extension.
   */
  public debug(message: string): void {
    this.log('DEBUG', message);
  }

  /**
   * Log standard operational events.
   */
  public info(message: string): void {
    this.log('INFO', message);
  }

  /**
   * Log warning events, and optionally show a toast notification.
   */
  public warn(message: string, showToast = false): void {
    this.log('WARN', message);
    if (showToast) {
      vscode.window.showWarningMessage(message);
    }
  }

  /**
   * Log critical errors and prompt an error message box to the user.
   */
  public error(message: string, error?: unknown): void {
    const errorDetails = error instanceof Error ? `: ${error.message}` : '';
    const fullMessage = `${message}${errorDetails}`;
    this.log('ERROR', fullMessage);
    if (error instanceof Error && error.stack) {
      this.debug(error.stack);
    }
    vscode.window.showErrorMessage(fullMessage);
  }
}

export const logger = new Logger();
