import { http } from "../lib/http.js";


export const createGitHubAdapter = (cfg) => {
  const base = cfg.get("github.apiBase");
  const token = cfg.get("github.patToken");


  const headers = {
    Authorization: `token ${token}`,
    Accept: "application/vnd.github.v3+json"
  };

  return {
    async listRepos(username) {
      const url = `${base}/users/${encodeURIComponent(username)}/repos`;
      return http.get(url, { headers });
    },
    async listBranches (fullName) {
      const url = `${process.env.GITHUB_API_BASE || "https://api.github.com"}/repos/${cfg.github.username}/${fullName}/branches`;
        console.log(cfg.get("github.patToken"));

      const headers = {
       Authorization: `token ${process.env.GITHUB_PAT_TOKEN}`,
       Accept: "application/vnd.github.v3+json"
     };

  const res = await http.get(url, { headers, timeoutMs: 10000 });
  return res; // should be array of branches
  }
  };
};
