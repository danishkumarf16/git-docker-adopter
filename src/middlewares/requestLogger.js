import { logger } from "../lib/logger.js";
import { makeTraceId } from "../lib/trace.js";

export const requestLogger = (_cfg) => (req, res, next) => {
  const traceId = req.headers["x-trace-id"] || makeTraceId();
  req.traceId = traceId;
  res.setHeader("x-trace-id", traceId);

  logger.info({ msg: "Request start", method: req.method, url: req.originalUrl, traceId });
  res.on("finish", () => {
    logger.info({ msg: "Request end", method: req.method, url: req.originalUrl, status: res.statusCode, traceId });
  });
  next();
};
