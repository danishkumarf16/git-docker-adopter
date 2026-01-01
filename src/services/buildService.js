import path from "path";
import fs from "fs/promises";
import { execCmd } from "../lib/exec.js";
import { logger } from "../lib/logger.js";
import { createDockerAdapter } from "../adapters/dockerAdapter.js";
import fsSync from "fs";
import zlib from "zlib";

export const createBuildService = (cfg) => {
  const docker = createDockerAdapter(cfg);

  const compressTar = (inputPath, outputPath) =>
    new Promise((resolve, reject) => {
      const inp = fsSync.createReadStream(inputPath);
      const out = fsSync.createWriteStream(outputPath);
      const gzip = zlib.createGzip();
      inp.pipe(gzip).pipe(out)
        .on("finish", resolve)
        .on("error", reject);
    });

  return {
    async buildAndSave({ image, tag = "latest", contextPath }) {
      // ensure builds dir exists
      const buildsDir = cfg.get("paths.tempBuildDir");
      await fs.mkdir(buildsDir, { recursive: true });

      const tarFile = `${image}.tar.gz`;
      const savePath = path.join(buildsDir, tarFile);
      const rawTarPath = savePath.replace(".gz", "");

      // build image
      await docker.buildImage({ contextPath, image, tag });

      // save raw tar
      await docker.saveImage({ image, tag, outTar: rawTarPath });

      // compress
      await compressTar(rawTarPath, savePath);

      // delete raw tar
      await fs.rm(rawTarPath, { force: true }).catch(() => {});
      logger.info({ msg: "Build saved", image, tag, folderPath: buildsDir, tarFile });

      return { folderPath: buildsDir, tarFile };
    }
  };
};
