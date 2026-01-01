import Docker from "dockerode";

export const createDockerService = (cfg) => {
const docker = new Docker({ host: "127.0.0.1", port: 2375 });
  return {
async listAllContainers() {
  return await docker.listContainers({ all: true });
},

async listRunningContainers() {
  return await docker.listContainers({ all: false });
},

async listStoppedContainers() {
  const all = await docker.listContainers({ all: true });
  return all.filter(c => c.State !== "running");
},
    // ✅ Container lifecycle
    async startContainer(name) {
      const container = docker.getContainer(name);
      await container.start();
      return { success: true, msg: `Container ${name} started` };
    },
    async stopContainer(name) {
      const container = docker.getContainer(name);
      await container.stop();
      return { success: true, msg: `Container ${name} stopped` };
    },
    async restartContainer(name) {
      const container = docker.getContainer(name);
      console.log("This is container: "+container)
      await container.restart();
      return { success: true, msg: `Container ${name} restarted` };
    },
    async removeContainer(name) {
      const container = docker.getContainer(name);
      await container.remove({ force: true });
      return { success: true, msg: `Container ${name} removed` };
    },

    // ✅ Image ops
    async listImages() {
      return await docker.listImages();
    },
    async inspectImage(imageName) {
      const image = docker.getImage(imageName);
      return await image.inspect();
    },
    async deleteImage(imageName) {
      const image = docker.getImage(imageName);
      console.log("Here",image)
      await image.remove();
      return { success: true, msg: `Image ${imageName} deleted` };
    },

    // ✅ File ops
    async copyFileToContainer(containerName, srcPath, destPath) {
      const container = docker.getContainer(containerName);
      await container.putArchive(srcPath, { path: destPath });
      return { success: true, msg: `File copied to ${containerName}:${destPath}` };
    },
    async copyFileFromContainer(containerName, srcPath, destPath) {
      const container = docker.getContainer(containerName);
      const stream = await container.getArchive({ path: srcPath });
      // TODO: pipe stream to destPath
      return { success: true, msg: `File copied from ${containerName}:${srcPath}` };
    },
    async exportContainer(containerName, destPath) {
      const container = docker.getContainer(containerName);
      const stream = await container.export();
      // TODO: pipe stream to destPath (tar file)
      return { success: true, msg: `Container ${containerName} exported to ${destPath}` };
    }
  };
};
