import express from "express";
import gitRoutes from "./gitRoutes.js";

export default function routes(cfg) {
  const router = express.Router();
  router.use("/git", gitRoutes(cfg));
  return router;
}
