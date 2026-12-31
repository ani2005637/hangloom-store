import { readdirSync, mkdirSync } from "node:fs";
import { execFileSync } from "node:child_process";

mkdirSync("public/models", { recursive: true });
for (const f of readdirSync("assets/glb").filter((n) => n.endsWith(".glb"))) {
  execFileSync(process.execPath, [
    "node_modules/@gltf-transform/cli/bin/cli.js", "optimize",
    `assets/glb/${f}`, `public/models/${f}`,
    "--compress", "meshopt", "--texture-compress", "webp", "--texture-size", "1024",
  ], { stdio: "inherit" });
}
