const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");

const root = path.resolve(__dirname, "..");

test("desktop entry files exist", () => {
  for (const file of [
    "src/main.cjs",
    "src/preload.cjs",
    "src/index.html",
    "src/styles.css",
    "src/app.js"
  ]) {
    assert.equal(fs.existsSync(path.join(root, file)), true, `${file} should exist`);
  }
});

test("app shell includes the primary player regions", () => {
  const html = fs.readFileSync(path.join(root, "src/index.html"), "utf8");
  for (const id of ["trackGrid", "searchInput", "mainPlay", "progress", "queuePanel"]) {
    assert.match(html, new RegExp(`id="${id}"`));
  }
});

test("package starts the Electron main process", () => {
  const pkg = JSON.parse(fs.readFileSync(path.join(root, "package.json"), "utf8"));
  assert.equal(pkg.main, "src/main.cjs");
  assert.equal(pkg.scripts.start, "electron .");
});
