const { app, BrowserWindow, shell } = require("electron");
const path = require("path");

const APP_URL = "https://pd-anyfilm-vercel.vercel.app";

app.commandLine.appendSwitch("autoplay-policy", "no-user-gesture-required");

function createWindow() {
  const win = new BrowserWindow({
    width: 1320,
    height: 840,
    minWidth: 960,
    minHeight: 620,
    title: "Pd AnyFilm",
    backgroundColor: "#0D0D11",
    icon: path.join(__dirname, "build", "icon.png"),
    autoHideMenuBar: true,
    webPreferences: {
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true
    }
  });

  win.setMenuBarVisibility(false);
  win.loadURL(APP_URL);

  win.webContents.on("did-fail-load", (_event, errorCode, _desc, validatedURL, isMainFrame) => {
    if (isMainFrame && errorCode !== -3 && validatedURL.startsWith("http")) {
      win.loadFile(path.join(__dirname, "app", "index.html"));
    }
  });

  // Open external Telegram / GitHub links in OS browser; block ad popups cleanly
  win.webContents.setWindowOpenHandler(({ url }) => {
    if (url.startsWith("https://t.me/") || url.startsWith("https://github.com/")) {
      shell.openExternal(url);
    }
    return { action: "deny" };
  });
}

app.whenReady().then(() => {
  createWindow();
  app.on("activate", () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

app.on("window-all-closed", () => {
  if (process.platform !== "darwin") app.quit();
});
