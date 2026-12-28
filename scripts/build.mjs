import { cp, mkdir, rm } from "node:fs/promises";

await rm("dist", { recursive: true, force: true });
await mkdir("dist/ereader", { recursive: true });

for (const file of ["index.html", "styles.css", "app.js"]) {
  await cp(file, `dist/ereader/${file}`);
}

await cp("screenshots", "dist/ereader/screenshots", { recursive: true });
