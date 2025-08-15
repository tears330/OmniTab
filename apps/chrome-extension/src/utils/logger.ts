/* eslint-disable no-console */
/**
 * Simple logger utility for OmniTab extension
 * Provides structured logging with different levels and context
 */

export enum LogLevel {
  ERROR = 0,
  WARN = 1,
  INFO = 2,
  DEBUG = 3,
}

interface LoggerConfig {
  level: LogLevel
  prefix: string
  enabled: boolean
}

const DEFAULT_CONFIG: LoggerConfig = {
  level: process.env.NODE_ENV === 'development' ? LogLevel.DEBUG : LogLevel.WARN,
  prefix: '[OmniTab]',
  enabled: true,
}

class Logger {
  private config: LoggerConfig

  constructor(config: Partial<LoggerConfig> = {}) {
    this.config = { ...DEFAULT_CONFIG, ...config }
  }

  private shouldLog(level: LogLevel): boolean {
    return this.config.enabled && level <= this.config.level
  }

  private formatMessage(level: string, context: string, message: string, ...args: any[]): [string, ...any[]] {
    const formattedMessage = `[${level}] [${context}] ${message}`
    return [formattedMessage, ...args]
  }

  error(context: string, message: string, ...args: any[]): void {
    if (this.shouldLog(LogLevel.ERROR)) {
      console.error(...this.formatMessage('ERROR', context, message, ...args))
    }
  }

  warn(context: string, message: string, ...args: any[]): void {
    if (this.shouldLog(LogLevel.WARN)) {
      console.warn(...this.formatMessage('WARN', context, message, ...args))
    }
  }

  info(context: string, message: string, ...args: any[]): void {
    if (this.shouldLog(LogLevel.INFO)) {
      console.log(...this.formatMessage('INFO', context, message, ...args))
    }
  }

  debug(context: string, message: string, ...args: any[]): void {
    if (this.shouldLog(LogLevel.DEBUG)) {
      console.log(...this.formatMessage('DEBUG', context, message, ...args))
    }
  }

  /**
   * Create a context-specific logger
   */
  createContextLogger(context: string) {
    return {
      error: (message: string, ...args: any[]) => this.error(context, message, ...args),
      warn: (message: string, ...args: any[]) => this.warn(context, message, ...args),
      info: (message: string, ...args: any[]) => this.info(context, message, ...args),
      debug: (message: string, ...args: any[]) => this.debug(context, message, ...args),
    }
  }

  /**
   * Configure the logger
   */
  configure(config: Partial<LoggerConfig>): void {
    this.config = { ...this.config, ...config }
  }
}

// Global logger instance
export const logger = new Logger()

// Helper function to create context loggers
export function createLogger(context: string) {
  return logger.createContextLogger(context)
}

// Helper to create performance tracking logs
export function createPerformanceLogger(context: string) {
  const contextLogger = logger.createContextLogger(context)

  return {
    ...contextLogger,
    time: (label: string) => {
      const startTime = performance.now()
      contextLogger.debug(`⏱️ ${label} - START`)

      return {
        end: () => {
          const duration = performance.now() - startTime
          contextLogger.debug(`⏱️ ${label} - END (${duration.toFixed(2)}ms)`)
          return duration
        },
      }
    },
    trace: (operation: string, data?: any) => {
      contextLogger.debug(`🔍 ${operation}`, data ? { data } : '')
    },
  }
}

// Export types for external usage
export type ContextLogger = ReturnType<typeof createLogger>
export type PerformanceLogger = ReturnType<typeof createPerformanceLogger>
