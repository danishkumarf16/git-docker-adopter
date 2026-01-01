export class Repo {
  constructor(repoUrl, localPath, clonedAt, branch) {
    this.repoUrl = repoUrl;
    this.localPath = localPath;
    this.clonedAt = clonedAt;
    this.branch = branch;
  }
}
