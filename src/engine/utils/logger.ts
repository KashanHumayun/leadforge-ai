export type LogLevel = "info" | "success" | "warn" | "error";

const colors = {
  reset: "\x1b[0m",
  info: "\x1b[36m",
  success: "\x1b[32m",
  warn: "\x1b[33m",
  error: "\x1b[31m",
  bold: "\x1b[1m",
};

export class Logger {
  private prefix: string;

  constructor(module: string) {
    this.prefix = `[${module}]`;
  }

  private log(level: LogLevel, message: string, data?: unknown) {
    const color = colors[level];
    const timestamp = new Date().toISOString().split("T")[1].split("Z")[0];
    const prefix = `${color}${this.prefix}${colors.reset} ${timestamp}`;

    if (data) {
      console.log(`${prefix} ${color}${level.toUpperCase()}${colors.reset}: ${message}`);
      console.log(data);
    } else {
      console.log(`${prefix} ${color}${level.toUpperCase()}${colors.reset}: ${message}`);
    }
  }

  info(message: string, data?: unknown) {
    this.log("info", message, data);
  }

  success(message: string, data?: unknown) {
    this.log("success", message, data);
  }

  warn(message: string, data?: unknown) {
    this.log("warn", message, data);
  }

  error(message: string, data?: unknown) {
    this.log("error", message, data);
  }
}

export function createLogger(module: string): Logger {
  return new Logger(module);
}
