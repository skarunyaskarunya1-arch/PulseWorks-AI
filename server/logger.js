import winston from "winston";
import DailyRotateFile from "winston-daily-rotate-file";

const format = winston.format.combine(
  winston.format.timestamp(),
  winston.format.errors({ stack: true }),
  winston.format.json(),
);

const logger = winston.createLogger({
  level: process.env.LOG_LEVEL || "info",
  format,
  transports: [
    new winston.transports.Console({ format: winston.format.combine(winston.format.colorize(), winston.format.simple()) }),
    new DailyRotateFile({ filename: "logs/pulseworks-%DATE%.log", datePattern: "YYYY-MM-DD", maxSize: "5m", maxFiles: "14d" }),
    new DailyRotateFile({ filename: "logs/pulseworks-error-%DATE%.log", datePattern: "YYYY-MM-DD", level: "error", maxSize: "5m", maxFiles: "30d" }),
  ],
});

export default logger;
