import { createBuildService } from "../services/buildService.js";
import { createGitService } from "../services/gitService.js";
import { createDockerService } from "../services/dockerService.js"; // ✅ new service
import { logger } from "../lib/logger.js";

export const createDockerController =   (cfg) => {
  const buildService = createBuildService(cfg);
  const gitService = createGitService(cfg);
  const dockerService = createDockerService(cfg); // ✅ inject docker service

  return {


    // ✅ Build image (already exists)
    async build(req, res, next) {
      try {
        const { repoUrl, repository, branch } = req.body;
        const tag = "latest";

        const cloneResult = await gitService.cloneRepo(repoUrl, repository.toString().toLowerCase(), branch);
        if (!cloneResult.success) {
          return res.status(500).json({ success: false, error: cloneResult.error });
        }

        const contextPath = `${cloneResult.repo.localPath}/auth-service`;
        const buildResult = await buildService.buildAndSave({
          image: repository.toString().toLowerCase(),
          tag,
          contextPath
        });

        await gitService.cleanupRepo(repository.toString().toLowerCase());

        res.json({
          success: true,
          repository: repository.toString().toLowerCase(),
          tag,
          folderPath: buildResult.folderPath,
          tarFile: buildResult.tarFile
        });
      } catch (e) {
        const repository = req.body?.repository?.toString().toLowerCase();
        if (repository) {
          try { await gitService.cleanupRepo(repository); } catch (_) {}
        }
        logger.error({ msg: "Build failed", error: e.message });
        next(e);
      }
    },

    // ✅ Container lifecycle
    async start(req, res, next) {
      try {
        const { name } = req.body;
        res.json(await dockerService.startContainer(name));
      } catch (e) { next(e); }
    },
    async stop(req, res, next) {
      try {
        const { containerName } = req.body;
        res.json(await dockerService.stopContainer(containerName));
      } catch (e) { next(e); }
    },
    async restart(req, res, next) {
      try {
        const { containerName } = req.body;
        console.log("This is container id"+ containerName);
        res.json(await dockerService.restartContainer(containerName));
      } catch (e) { next(e); }
    },
    async remove(req, res, next) {
      try {
        const { containerName } = req.body;
        res.json(await dockerService.removeContainer(containerName));
      } catch (e) { next(e); }
    },

    // ✅ Image ops
    async listImages(req, res, next) {
      try {
        res.json(await dockerService.listImages());
      } catch (e) { next(e); }
    },
    async inspectImage(req, res, next) {
      try {
        const { imageName } = req.body;
        res.json(await dockerService.inspectImage(imageName));
      } catch (e) { next(e); }
    },
    async deleteImage(req, res, next) {
      try {
        // const { repository } = req.body;
            const repository = req.query.imageName; // query parameter se data le rahe hain

        res.json(await dockerService.deleteImage(repository));
      } catch (e) { next(e); }
    },
  // ✅ Container listing
    async listAllContainers(req, res, next) {
      try {
        res.json(await dockerService.listAllContainers());
      } catch (e) { next(e); }
    },
    async listRunningContainers(req, res, next) {
      try {
        res.json(await dockerService.listRunningContainers());
      } catch (e) { next(e); }
    },
    async listStoppedContainers(req, res, next) {
      try {
        res.json(await dockerService.listStoppedContainers());
      } catch (e) { next(e); }
    },
    // ✅ File ops
    async copyTo(req, res, next) {
      try {
        const { containerName, srcPath, destPath } = req.body;
        res.json(await dockerService.copyFileToContainer(containerName, srcPath, destPath));
      } catch (e) { next(e); }
    },
    async copyFrom(req, res, next) {
      try {
        const { containerName, srcPath, destPath } = req.body;
        res.json(await dockerService.copyFileFromContainer(containerName, srcPath, destPath));
      } catch (e) { next(e); }
    },
    async export(req, res, next) {
      try {
        const { containerName, destPath } = req.body;
        res.json(await dockerService.exportContainer(containerName, destPath));
      } catch (e) { next(e); }
    }
  };
};
