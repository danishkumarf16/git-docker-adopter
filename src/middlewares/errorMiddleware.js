import { logger } from "../lib/logger.js";

export const errorMiddleware = (_cfg) => (err, _req, res, _next) => {
  const status = err.status || 500;
  logger.error({ msg: "Unhandled error", status, error: err.message, stack: err.stack });
  res.status(status).json({ success: false, error: err.message });
};
