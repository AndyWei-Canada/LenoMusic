const { app, BrowserWindow, dialog, ipcMain } = require("electron");
const path = require("node:path");
const fs = require("node:fs");

function createWindow() {
  const win = new BrowserWindow({
    width: 1280,
    height: 820,
    minWidth: 980,
    minHeight: 700,
    title: "LenoMusic",
    backgroundColor: "#0b0b0d",
    autoHideMenuBar: true,
    webPreferences: {
      preload: path.join(__dirname, "preload.cjs"),
      contextIsolation: true,
      nodeIntegration: false
    }
  });

  win.loadFile(path.join(__dirname, "index.html"));
}

ipcMain.handle("download-track", async (_event, track) => {
  const safeTitle = track.title.replace(/[<>:"/\\|?*]/g, "-");
  const result = await dialog.showSaveDialog({
    title: "Save download manifest",
    defaultPath: `${safeTitle} - ${track.artist}.txt`,
    filters: [{ name: "Text Files", extensions: ["txt"] }]
  });

  if (result.canceled || !result.filePath) return { saved: false };

  const manifest = [
    "LenoMusic Download",
    `Title: ${track.title}`,
    `Artist: ${track.artist}`,
    `Genre: ${track.genre}`,
    `Duration: ${track.duration}`,
    "",
    "This demo manifest represents a legal local download placeholder.",
    "Add licensed audio sources before distributing or using for file downloads."
  ].join("\n");

  fs.writeFileSync(result.filePath, manifest, "utf8");
  return { saved: true, filePath: result.filePath };
});

app.whenReady().then(() => {
  createWindow();
  app.on("activate", () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

app.on("window-all-closed", () => {
  if (process.platform !== "darwin") app.quit();
});
