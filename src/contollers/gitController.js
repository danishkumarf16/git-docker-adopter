import { createGitService } from "../services/gitService.js";
import { logger } from "../lib/logger.js";

export const createGitController = (cfg) => {
  const gitService = createGitService(cfg);

  return {
    async clone(req, res, next) {
      try {
        const { repoUrl, repoName, branch = "main" } = req.body;
        const result = await gitService.cloneRepo(repoUrl, repoName, branch);
        if (!result.success) return res.status(500).json({ success: false, error: result.error });
        res.json(result.repo);
      } catch (e) {
        logger.error({ msg: "Clone failed", error: e.message });
        next(e);
      }
    },

    async repos(req, res, next) {
      try {
        const username = cfg.github.username;
        const result = await gitService.fetchRepositories(username);
        if (!result.success) return res.status(500).json({ success: false, error: result.error });
        res.json(result.repos);
      } catch (e) {
        logger.error({ msg: "Fetch repos failed", error: e.message });
        next(e);
      }
    },

    async branches(req, res, next) {
      try {
        const { fullName } = req.query;
        const result = await gitService.fetchBranches(fullName);
        if (!result.success) return res.status(500).json({ success: false, error: result.error });
        res.json(result.branches);
      } catch (e) {
        logger.error({ msg: "Fetch branches failed", error: e.message });
        next(e);
      }
    }
  };
};
