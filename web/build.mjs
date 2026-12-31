import { build } from "esbuild";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";

const { outputFiles } = await build({
  entryPoints: ["game.js"],
  bundle: true,
  write: false,
  charset: "utf8",
});

const script = outputFiles[0].text.replace(/[\w-]+\.webp\b/g, (name) =>
  "data:image/webp;base64," + readFileSync(name, "base64")
);
const html = readFileSync("index.html", "utf8")
  .replace('<link rel="stylesheet" href="style.css" />', () =>
    "<style>" + readFileSync("style.css", "utf8") + "</style>")
  .replace('<script type="module" src="game.js"></script>', () =>
    "<script>" + script + "</script>");

mkdirSync("dist", { recursive: true });
writeFileSync("dist/index.html", html);
