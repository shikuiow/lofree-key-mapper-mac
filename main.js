const { app, BrowserWindow, dialog, session, shell } = require("electron");
const http = require("node:http");
const fs = require("node:fs");
const path = require("node:path");

const APP_ROOT = path.join(__dirname, "app");
const HOST = "127.0.0.1";
const VENDOR_IDS = new Set([0x05ac, 0x3554, 0x388d]);
const PRODUCT_IDS = new Set([
  0x024f, 0xfa0a, 0xf811, 0x0008, 0x0009, 0x0012, 0x0011, 0x0014, 0x0015,
]);

const mimeTypes = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".svg": "image/svg+xml",
  ".ico": "image/x-icon",
  ".ttf": "font/ttf",
  ".woff": "font/woff",
  ".woff2": "font/woff2",
};

function isLofreeDevice(device) {
  return VENDOR_IDS.has(device.vendorId) && PRODUCT_IDS.has(device.productId);
}

function createStaticServer() {
  return http.createServer((request, response) => {
    const requestUrl = new URL(request.url, `http://${HOST}`);
    let relativePath = decodeURIComponent(requestUrl.pathname);
    if (relativePath === "/") relativePath = "/index.html";

    const resolvedPath = path.resolve(APP_ROOT, `.${relativePath}`);
    if (!resolvedPath.startsWith(`${APP_ROOT}${path.sep}`)) {
      response.writeHead(403);
      response.end("Forbidden");
      return;
    }

    fs.stat(resolvedPath, (statError, stat) => {
      if (statError || !stat.isFile()) {
        response.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
        response.end("Not found");
        return;
      }

      response.writeHead(200, {
        "Content-Type": mimeTypes[path.extname(resolvedPath).toLowerCase()] || "application/octet-stream",
        "Cache-Control": "no-store",
        "X-Content-Type-Options": "nosniff",
        "Content-Security-Policy": "default-src 'self' data: blob:; connect-src 'self'; img-src 'self' data: blob:; style-src 'self' 'unsafe-inline' data:; script-src 'self'; font-src 'self' data:; object-src 'none'; frame-src 'none'",
      });
      fs.createReadStream(resolvedPath).pipe(response);
    });
  });
}

function configureHidPermissions(appOrigin) {
  const currentSession = session.defaultSession;
  const originBase = appOrigin.replace(/\/$/, "");

  currentSession.setPermissionCheckHandler((_webContents, permission, requestingOrigin) => {
    return permission === "hid" && (requestingOrigin || "").startsWith(originBase);
  });

  currentSession.setDevicePermissionHandler((details) => {
    return (details.origin || "").startsWith(originBase) && isLofreeDevice(details.device);
  });

  currentSession.on("select-hid-device", (event, details, callback) => {
    event.preventDefault();
    const candidates = details.deviceList.filter(isLofreeDevice);
    if (candidates.length === 0) {
      callback("");
      dialog.showMessageBox({
        type: "warning",
        title: "未发现洛斐键盘",
        message: "没有检测到受支持的洛斐 Flow Lite 键盘。",
        detail: "请使用可传输数据的 USB-C 线连接键盘，并把键盘切换到有线模式后重试。",
      });
      return;
    }
    const preferred = candidates.find((device) => device.productId === 0x024f) || candidates[0];
    callback(preferred.deviceId);
  });
}

function createWindow(appOrigin) {
  const mainWindow = new BrowserWindow({
    width: 1440,
    height: 900,
    minWidth: 1100,
    minHeight: 700,
    backgroundColor: "#111111",
    title: "Lofree Key Mapper Mac",
    webPreferences: {
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
    },
  });

  mainWindow.webContents.setWindowOpenHandler(({ url }) => {
    if (url.startsWith("https://") || url.startsWith("http://")) shell.openExternal(url);
    return { action: "deny" };
  });

  mainWindow.webContents.on("did-fail-load", (_event, errorCode, errorDescription, validatedURL) => {
    console.error("Page load failed:", errorCode, errorDescription, validatedURL);
  });

  mainWindow.webContents.on("console-message", (_event, detailsOrLevel, message, lineNumber, sourceId) => {
    if (typeof detailsOrLevel === "object") {
      const details = detailsOrLevel;
      if (details.level === "error") console.error("Renderer:", details.message, details.sourceId, details.lineNumber);
      return;
    }
    if (detailsOrLevel >= 2) console.error("Renderer:", message, sourceId, lineNumber);
  });

  mainWindow.webContents.on("will-navigate", (event, url) => {
    if (!url.startsWith(appOrigin)) {
      event.preventDefault();
      if (url.startsWith("https://") || url.startsWith("http://")) shell.openExternal(url);
    }
  });

  mainWindow.loadURL(appOrigin);
}

let localServer;

app.whenReady().then(() => {
  localServer = createStaticServer();
  localServer.listen(0, HOST, () => {
    const { port } = localServer.address();
    const appOrigin = `http://${HOST}:${port}/`;
    console.log(`Lofree Key Mapper local UI: ${appOrigin}`);
    configureHidPermissions(appOrigin);
    createWindow(appOrigin);
  });
});

app.on("window-all-closed", () => {
  if (localServer) localServer.close();
  if (process.platform !== "darwin") app.quit();
  else app.quit();
});
