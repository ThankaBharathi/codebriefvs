import * as vscode from 'vscode';

export type LogLevel = 'DEBUG' | 'INFO' | 'WARN' | 'ERROR';

/**
 * Centrally managed logging utility for the extension.
 * Provides console fallback, levels configuration, and outputs to VS Code Output Channel.
 */
class Logger {
  private outputChannel: vscode.OutputChannel | null = null;
  private minLevel: LogLevel = 'INFO';

  constructor() {
    this.refreshConfig();
  }

  /**
   * Initializes the logging service with the extension context.
   *
   * @param context - Extension context for registering the output channel disposable
   */
  public init(context: vscode.ExtensionContext): void {
    this.outputChannel = vscode.window.createOutputChannel('DevBrief');
    context.subscriptions.push(this.outputChannel);
    this.refreshConfig();
  }

  /**
   * Reloads logger settings from current workspace settings.
   */
  public refreshConfig(): void {
    const config = vscode.workspace.getConfiguration('devbrief');
    this.minLevel = (config.get<LogLevel>('logLevel') || 'INFO').toUpperCase() as LogLevel;
  }

  /**
   * Evaluates if a given message level satisfies the active threshold configuration.
   *
   * @param level - Log level to verify
   * @returns Boolean indicating if logging should occur
   */
  private shouldLog(level: LogLevel): boolean {
    const levels: Record<LogLevel, number> = {
      'DEBUG': 0,
      'INFO': 1,
      'WARN': 2,
      'ERROR': 3
    };
    return levels[level] >= levels[this.minLevel];
  }

  /**
   * Generates a timestamped and formatted log message string.
   *
   * @param level - Active log level header
   * @param message - Payload content
   * @returns Prepared output string
   */
  private formatMessage(level: LogLevel, message: string): string {
    const timestamp = new Date().toISOString().replace('T', ' ').substring(0, 19);
    return `[DevBrief][${level}][${timestamp}] ${message}`;
  }

  /**
   * Dispatches log entry to output target.
   *
   * @param level - Entry log level
   * @param message - String output payload
   */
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
   * Outputs debug traces helpful during troubleshooting phases.
   *
   * @param message - Diagnostic log details
   */
  public debug(message: string): void {
    this.log('DEBUG', message);
  }

  /**
   * Records operational milestones and general state updates.
   *
   * @param message - Standard log statement
   */
  public info(message: string): void {
    this.log('INFO', message);
  }

  /**
   * Logs warnings and optionally displays a VS Code warning toast notification.
   *
   * @param message - Warning description
   * @param showToast - Flag to elevate warning display to user toast notification
   */
  public warn(message: string, showToast = false): void {
    this.log('WARN', message);
    if (showToast) {
      vscode.window.showWarningMessage(message);
    }
  }

  /**
   * Tracks errors, logs stack details if available, and displays error toast alerts.
   *
   * @param message - Context explanation of failure
   * @param error - Caught error object details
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
