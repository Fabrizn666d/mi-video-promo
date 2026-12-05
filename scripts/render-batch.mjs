import { spawnSync } from "node:child_process";
import { createRequire } from "node:module";
import { mkdir, mkdtemp, readFile, rename, rm } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const project = fileURLToPath(new URL("../", import.meta.url));
const manifest = JSON.parse(
  await readFile(new URL("../src/data/videos.json", import.meta.url), "utf8"),
);
const requested = new Set(process.argv.slice(2));
const unknown = [...requested].filter(
  (id) => !manifest.some((video) => video.composition === id),
);
if (unknown.length)
  throw new Error("Composición desconocida: " + unknown.join(", "));
const videos = manifest.filter(
  (video) => !requested.size || requested.has(video.composition),
);
const require = createRequire(import.meta.url);
const cli = path.resolve(
  path.dirname(require.resolve("@remotion/cli/package.json")),
  "remotion-cli.js",
);
const output = path.join(project, "out");
await mkdir(output, { recursive: true });
const staging = await mkdtemp(path.join(output, ".batch-"));
try {
  for (const { composition, filename } of videos) {
    if (path.basename(filename) !== filename || !filename.endsWith(".mp4"))
      throw new Error("Nombre de salida inválido");
    const target = path.join(staging, filename);
    const render = spawnSync(
      process.execPath,
      [cli, "render", composition, target, "--crf=19", "--audio-bitrate=192k"],
      {
        cwd: project,
        stdio: "inherit",
      },
    );
    if (render.error) throw render.error;
    if (render.status !== 0)
      throw new Error("Falló el render de " + composition);
    await rename(target, path.join(output, filename));
  }
} finally {
  await rm(staging, { recursive: true, force: true });
}
