import config from "config";
import { createApp } from "./app.js";
import { logger } from "./lib/logger.js";
import dotenv from "dotenv";


dotenv.config();
const PORT = config.get("server.port") || 5006;
const app = createApp(config);

app.listen(PORT, () =>
  logger.info({ msg: "Server started", port: PORT, service: config.get("serviceName") })
);
