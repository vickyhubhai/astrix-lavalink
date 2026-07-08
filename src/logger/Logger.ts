export enum LogLevel {
  Debug = 0,
  Info = 1,
  Warn = 2,
  Error = 3,
  Success = 4,
}

export interface LoggerOptions {
  level?: LogLevel;
  customLogger?: (level: LogLevel, message: string, ...args: unknown[]) => void;
}

export class Logger {
  public level: LogLevel;
  private customLogger?: (level: LogLevel, message: string, ...args: unknown[]) => void;

  constructor(options: LoggerOptions = {}) {
    this.level = options.level ?? LogLevel.Info;
    this.customLogger = options.customLogger;
  }

  private log(level: LogLevel, prefix: string, message: string, ...args: unknown[]) {
    if (level < this.level) return;

    if (this.customLogger) {
      this.customLogger(level, `[${prefix}] ${message}`, ...args);
      return;
    }

    const timestamp = new Date().toISOString();
    const formattedMessage = `[${timestamp}] [TITANIUM] [${prefix}] ${message}`;

    switch (level) {
      case LogLevel.Debug:
        console.debug(formattedMessage, ...args);
        break;
      case LogLevel.Info:
      case LogLevel.Success:
        console.log(formattedMessage, ...args);
        break;
      case LogLevel.Warn:
        console.warn(formattedMessage, ...args);
        break;
      case LogLevel.Error:
        console.error(formattedMessage, ...args);
        break;
    }
  }

  public debug(message: string, ...args: unknown[]) {
    this.log(LogLevel.Debug, 'DEBUG', message, ...args);
  }

  public info(message: string, ...args: unknown[]) {
    this.log(LogLevel.Info, 'INFO', message, ...args);
  }

  public warn(message: string, ...args: unknown[]) {
    this.log(LogLevel.Warn, 'WARN', message, ...args);
  }

  public error(message: string, ...args: unknown[]) {
    this.log(LogLevel.Error, 'ERROR', message, ...args);
  }

  public success(message: string, ...args: unknown[]) {
    this.log(LogLevel.Success, 'SUCCESS', message, ...args);
  }
}
