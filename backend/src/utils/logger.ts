import pino from "pino";
import pinoHttp from "pino-http";
import { Request } from "express";
import config from "./config";

const productionTransport = pino.transport({
  targets: [
    {
      target: "pino/file",
      options: {
        destination: 1, // stdout
      },
    },
    {
      target: "pino-loki",
      options: {
        host: config.LOKI_HOST,
        basicAuth: {
          username: config.LOKI_USERNAME,
          password: config.LOKI_TOKEN,
        },
        labels: {
          service: "cinema-treasures-backend",
          env: process.env.NODE_ENV || "production",
        },
        batching: {
          interval: 5,
          maxBufferSize: 1000,
        },
      },
    },
  ],
});

const developmentTransport = pino.transport({
  targets: [
    {
      target: "pino-pretty",
      options: {
        colorize: true,
        translateTime: "SYS:standard",
        ignore: "pid,hostname",
      },
    },
    // {
    //   target: "pino-loki",
    //   level: "info",
    //   options: {
    //     host: config.LOKI_HOST,
    //     basicAuth: {
    //       username: config.LOKI_USERNAME,
    //       password: config.LOKI_TOKEN,
    //     },
    //     labels: {
    //       service: "cinema-treasures-backend",
    //       env: "development",
    //     },
    //     batching: {
    //       interval: 5,
    //       maxBufferSize: 1000,
    //     },
    //   },
    // },
  ],
});

export const logger = pino(
  {
    level: process.env.LOG_LEVEL || "info",
    base: {
      service: "cinema-treasures-backend",
      env: process.env.NODE_ENV,
    },
    timestamp: pino.stdTimeFunctions.epochTime,
  },
  process.env.NODE_ENV === "production"
    ? productionTransport
    : developmentTransport,
);

export const httpLogger = pinoHttp({
  logger,
  serializers: {
    req(req) {
      return {
        method: req.method,
        query: req.query,
      };
    },
    res(res) {
      return {
        statusCode: res.statusCode,
      };
    },
  },
  customProps: (req: Request) => {
    if (req.route?.path) {
      return {
        route: trimTrailingSlash(`${req.baseUrl}${req.route?.path}`),
      };
    }
    return {};
  },
});

function trimTrailingSlash(path: string): string {
  return path.endsWith("/") && path.length > 1 ? path.slice(0, -1) : path;
}
