import { createBuildService } from "../services/buildService.js";
import { createGitService } from "../services/gitService.js";
import { logger } from "../lib/logger.js";

export const createDockerController = (cfg) => {
  const buildService = createBuildService(cfg);
  const gitService = createGitService(cfg);

  return {
    async build(req, res, next) {
      try {
        const { repoUrl, imageName, branch } = req.body;
        const tag = "latest"; // fixed as requested

        // clone/reuse
        const cloneResult = await gitService.cloneRepo(repoUrl, imageName.toLowerCase(), branch);
        if (!cloneResult.success) return res.status(500).json({ success: false, error: cloneResult.error });

        const contextPath = `${cloneResult.repo.localPath}/auth-service`;
        const buildResult = await buildService.buildAndSave({
          image: imageName.toLowerCase(),
          tag,
          contextPath
        });

        // cleanup repo + redis + image
        await gitService.cleanupRepo(imageName.toLowerCase());

        res.json({
          success: true,
          imageName: imageName.toLowerCase(),
          tag,
          folderPath: buildResult.folderPath,
          tarFile: buildResult.tarFile
        });
      } catch (e) {
        // best-effort cleanup if repoName was provided
        const imageName = req.body?.imageName?.toLowerCase();
        if (imageName) {
          try { await gitService.cleanupRepo(imageName); } catch (_) {}
        }
        logger.error({ msg: "Build failed", error: e.message });
        next(e);
      }
    }
  };
};
