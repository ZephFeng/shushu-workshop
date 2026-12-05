import esbuild from "esbuild";
import process from "node:process";

const watch = process.argv.includes("--watch");

/** @type {import("esbuild").BuildOptions} */
const options = {
  entryPoints: ["src/main.ts"],
  bundle: true,
  outfile: "main.js",
  format: "cjs",
  target: "es2020",
  sourcemap: false,
  minify: false,
  external: ["obsidian", "electron", "@codemirror/*", "@lezer/*"],
  logLevel: "info",
};

if (watch) {
  const context = await esbuild.context(options);
  await context.watch();
  console.log("[shushu-workshop] watching for changes…");
} else {
  await esbuild.build(options);
  console.log("[shushu-workshop] built main.js");
}
