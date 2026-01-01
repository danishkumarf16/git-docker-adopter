import express from "express";
import cors from "cors";
import routes from "./routes/index.js";
import { errorMiddleware } from "./middlewares/errorMiddleware.js";
import { requestLogger } from "./middlewares/requestLogger.js";

export const createApp = (cfg) => {
  const app = express();

  if (cfg.get("server.cors")) {
    app.use(cors());
  }

  app.use(express.json({ limit: cfg.get("server.jsonLimit") || "5mb" }));
  app.use(requestLogger(cfg));      // adds traceId + structured logging
  app.use("/api", routes(cfg));     // mount all routes
  app.use(errorMiddleware(cfg));    // centralized errors

  return app;
};
