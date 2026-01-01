import { z } from "zod";

const cloneRepoBody = z.object({
  repoUrl: z.string().url(),
  repoName: z.string().min(1),
  branch: z.string().min(1).optional()
});

const getReposQuery = z.object({
  username: z.string().min(1)
});

const getBranchesQuery = z.object({
  fullName: z.string().min(3) // owner/repo
});

const buildImageBody = z.object({
  repoUrl: z.string().url(),
  repository: z.string().min(1),
  branch: z.string().min(1)
});

// ✅ Docker schemas
const containerNameBody = z.object({
  containerName: z.string().min(1)
});

const imageNameBody = z.object({
  imageName: z.string().min(1)
});


const copyFileBody = z.object({
  containerName: z.string().min(1),
  srcPath: z.string().min(1),
  destPath: z.string().min(1)
});

const exportBody = z.object({
  containerName: z.string().min(1),
  // destPath: z.string().min(1)
});

export const schemas = {
  cloneRepoBody,
  getReposQuery,
  getBranchesQuery,
  buildImageBody,
  containerNameBody,
  imageNameBody,
  copyFileBody,
  exportBody
};
