import simpleGit from "simple-git";
import { createRedis } from "../adapters/redisAdapter.js";
import { createGitHubAdapter } from "../adapters/gitAdapter.js";
import { Repo } from "../models/repoModel.js";
import path from "path";
import { execCmd } from "../lib/exec.js";
import { logger } from "../lib/logger.js";
import fs from "fs/promises";

export const createGitService = (cfg) => {
  const redis = createRedis(cfg);
  const github = createGitHubAdapter(cfg);

  return {
    // ✅ Clone repo and store metadata in Redis
    async cloneRepo(repoUrl, repoName, repoBranch = "main") {
      try {
        this.cleanupRepo(repoName);
        const git = simpleGit();
        const localPath = path.join(cfg.get("paths.tempCloneDir"), repoName);

        // Always pre-clean
        await fs.rm(localPath, { recursive: true, force: true }).catch(() => {});

        // Redis cache check
        const cached = await redis.get(`repo:${repoName}`);
        if (cached) {
          const repo = JSON.parse(cached);
          logger.info({ msg: "Repo reused from cache", repoName, branch: repoBranch });
          return { success: true, repo, cached: true };
        }

        // clone specific branch
        await git.clone(repoUrl, localPath, ["--branch", repoBranch]);

        const repo = new Repo(repoUrl, localPath, new Date().toISOString(), repoBranch);
        await redis.set(`repo:${repoName}`, JSON.stringify(repo), "EX", cfg.get("redis.ttl"));

        logger.info({ msg: "Repo cloned", repoName, branch: repoBranch, localPath });
        return { success: true, repo, cached: false };
      } catch (err) {
        logger.error({ msg: "Clone error", error: err.message, repoName, branch: repoBranch });
        return { success: false, error: err.message };
      }
    },

    // ✅ Cleanup repo after build/failure (repos folder + redis + docker image)
    async cleanupRepo(repoName) {
      const reposDir = cfg.get("paths.tempCloneDir");
      const localPath = path.join(reposDir, repoName);

      try {
        const stat = await fs.stat(localPath).catch(() => null);
        if (stat) {
          await fs.rm(localPath, { recursive: true, force: true });
          logger.info({ msg: "Repo folder deleted", localPath });
        } else {
          logger.info({ msg: "Repo folder not found", repoName });
        }

        // remove redis entry
        const redisKey = `repo:${repoName}`;
        await redis.del(redisKey);
        logger.info({ msg: "Redis entry deleted", redisKey });

        // remove docker image (always latest)
        try {
          await execCmd(`docker rmi ${repoName}:latest --force`);
          logger.info({ msg: "Docker image removed", image: `${repoName}:latest` });
        } catch (err) {
          logger.warn({ msg: "Docker image removal failed", error: err.message, image: `${repoName}:latest` });
        }
      } catch (err) {
        logger.error({ msg: "Cleanup failed", error: err.message, repoName });
        throw err;
      }
    },

    // ✅ Fetch all repos for a user/org using PAT
    async fetchRepositories(username) {
      try {
        const cacheKey = `repos:${username}`;
        const cached = await redis.get(cacheKey);
        if (cached) {
          return { success: true, repos: JSON.parse(cached), cached: true };
        }

        const data = await github.listRepos(username);
        const repos = data.map(r => ({
          name: r.name,
          fullName: r.full_name,
          private: r.private,
          url: r.html_url,
        }));

        await redis.set(cacheKey, JSON.stringify(repos), "EX", cfg.get("redis.ttl") || 600);
        return { success: true, repos, cached: false };
      } catch (err) {
        return { success: false, error: err.message };
      }
    },

    // ✅ Fetch branches for a repo
    async fetchBranches (fullName) {
    try {
      const cacheKey = `branches:${fullName}`;
      const cached = await redis.get(cacheKey);
      if (cached) return { success: true, branches: JSON.parse(cached), cached: true };

      const branches = await github.listBranches(fullName.toLowerCase());

      // Normalize
      const normalized = branches.map(b => ({
        name: b.name,
        protected: b.protected
      }));

      await redis.set(cacheKey, JSON.stringify(normalized), "EX", cfg.redis.ttl);
      return { success: true, branches: normalized };
    } catch (e) {
      if (e.status === 404) {
        return { success: false, error: "Repository not found or inaccessible" };
      }
      return { success: false, error: e.message || "Unexpected error" };
    }
  }
  };
};
