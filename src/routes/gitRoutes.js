import express from "express";
import { createGitController } from "../contollers/gitController.js";
import { createDockerController } from "../contollers/dockerController.js";
import { validate } from "../middlewares/validate.js";
import { schemas } from "../models/schema.js";

export default function gitRoutes(cfg) {
  const router = express.Router();
  const gitController = createGitController(cfg);
  const dockerController = createDockerController(cfg);

  // ✅ POST /api/git/clone
  router.post("/clone", validate(schemas.cloneRepoBody), gitController.clone);

  // ✅ GET /api/git/repos?username=...
  router.get("/repos",  gitController.repos);

  // ✅ GET /api/git/branches?fullName=owner/repo
  router.get("/branches", validate(schemas.getBranchesQuery), gitController.branches);

  // ✅ POST /api/git/docker/build
  router.post("/docker/build", validate(schemas.buildImageBody), dockerController.build);
  // ✅ Docker build
  // router.post("/docker/build", validate(schemas.buildImageBody), dockerController.build);

  // ✅ Docker container lifecycle
  router.post("/docker/start", validate(schemas.containerNameBody), dockerController.start);
  router.post("/docker/stop", validate(schemas.containerNameBody), dockerController.stop);
  router.post("/docker/restart", validate(schemas.containerNameBody), dockerController.restart);
  router.post("/docker/remove", validate(schemas.containerNameBody), dockerController.remove);

  // ✅ Docker image ops
  router.get("/docker/images", dockerController.listImages);
  router.post("/docker/images/inspect", validate(schemas.imageNameBody), dockerController.inspectImage);
  router.delete("/docker/images/delete", validate(schemas.imageNameBody), dockerController.deleteImage);

  // ✅ Docker file ops
  router.post("/docker/copy-to", validate(schemas.copyFileBody), dockerController.copyTo);
  router.post("/docker/copy-from", validate(schemas.copyFileBody), dockerController.copyFrom);
  router.post("/docker/export", validate(schemas.exportBody), dockerController.export);
// GET all containers
router.get("/docker/containers/all", dockerController.listAllContainers);

// GET running containers
router.get("/docker/containers/running", dockerController.listRunningContainers);

// GET stopped containers
router.get("/docker/containers/stopped", dockerController.listStoppedContainers);
  return router;
}
