import { execCmd } from "../lib/exec.js";

export const createDockerAdapter = (_cfg) => {
  return {
    async buildImage({ contextPath, image, tag = "latest" }) {
      await execCmd(`docker build -t ${image}:${tag} ${contextPath}`);
      return { image, tag };
    },
    async saveImage({ image, tag = "latest", outTar }) {
      await execCmd(`docker save ${image}:${tag} -o ${outTar}`);
      return { outTar };
    },
    async removeImage({ image, tag = "latest", force = true }) {
      await execCmd(`docker rmi ${image}:${tag} ${force ? "--force" : ""}`);
    }
  };
};
