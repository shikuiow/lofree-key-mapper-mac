import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const projectRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const appRoot = path.join(projectRoot, "app");
const configPath = path.join(appRoot, "cfg.json");
const bundlePath = path.join(appRoot, "assets", "index-C3SCpSMc.js");

const config = JSON.parse(await fs.readFile(configPath, "utf8"));
config.title = "Lofree Key Mapper Mac（离线）";
config.homePage = "/";
config.refresh = false;

for (const family of config.keyboard || []) {
  for (const keyboard of family.cfg || []) {
    if (!keyboard.upgrade) continue;
    keyboard.upgrade.compel = [];
    if (keyboard.upgrade.device) {
      keyboard.upgrade.device.link = "/firmware-upgrade-disabled.bin";
      if (family.cid === 1 && keyboard.mid === 1) keyboard.upgrade.device.version = "v1.61";
      if (family.cid === 1 && keyboard.mid === 2) keyboard.upgrade.device.version = "v1.63";
    }
  }
}

await fs.writeFile(configPath, `${JSON.stringify(config, null, 2)}\n`);

let bundle = await fs.readFile(bundlePath, "utf8");
const start = bundle.indexOf("function kz(e,t){");
const end = bundle.indexOf("function T8", start);
if (start < 0 || end < 0) throw new Error("Unable to locate upgrade notification function");
bundle = `${bundle.slice(0, start)}function kz(e,t){return!1}${bundle.slice(end)}`;
await fs.writeFile(bundlePath, bundle);

await fs.copyFile(path.join(appRoot, "img", "2000.png"), path.join(appRoot, "img", "1000.png"));
await fs.copyFile(
  path.join(appRoot, "img", "devices", "keyboard", "global", "active", "btn.png"),
  path.join(appRoot, "img", "devices", "keyboard", "global", "active", "savaActive.png"),
);
await fs.copyFile(
  path.join(appRoot, "img", "devices", "keyboard", "global", "default", "btn.png"),
  path.join(appRoot, "img", "devices", "keyboard", "global", "default", "savaImg.png"),
);
