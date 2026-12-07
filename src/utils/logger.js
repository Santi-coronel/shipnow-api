import winston from 'winston';
import config from '../config/index.js';
import { ENVIRONMENTS } from '../constants/index.js';

// Winston usa "warn"; el enunciado pide "warning" y "fatal"
const customLevels = {
  levels: {
    fatal: 0,
    error: 1,
    warning: 2,
    info: 3,
    http: 4,
    debug: 5,
  },
  colors: {
    fatal: 'bold red',
    error: 'red',
    warning: 'yellow',
    info: 'green',
    http: 'magenta',
    debug: 'blue',
  },
};

winston.addColors(customLevels.colors);

const consoleFormat = winston.format.combine(
  winston.format.colorize({ all: true }),
  winston.format.timestamp({ format: 'YYYY-MM-DD HH:mm:ss' }),
  winston.format.printf(({ timestamp, level, message }) => `${timestamp} [${level}] ${message}`)
);

const fileFormat = winston.format.combine(
  winston.format.timestamp({ format: 'YYYY-MM-DD HH:mm:ss' }),
  winston.format.printf(({ timestamp, level, message }) => `${timestamp} [${level}] ${message}`)
);

const fileOptions = { dirname: 'logs', format: fileFormat, maxsize: 5 * 1024 * 1024, maxFiles: 5, tailable: true };

const transports =
  config.nodeEnv === ENVIRONMENTS.TEST
    ? [new winston.transports.Console({ silent: true })]
    : [
        new winston.transports.File({ ...fileOptions, filename: 'error.log', level: 'error' }),
        new winston.transports.File({ ...fileOptions, filename: 'combined.log' }),
      ];

if (config.nodeEnv === ENVIRONMENTS.DEVELOPMENT) {
  transports.push(new winston.transports.Console({ format: consoleFormat }));
}

const logger = winston.createLogger({
  levels: customLevels.levels,
  level: config.logLevel,
  silent: config.nodeEnv === 'test',
  transports,
});

export default logger;
