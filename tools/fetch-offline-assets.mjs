import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const projectRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const appRoot = path.join(projectRoot, "app");
const siteRoot = "https://www.lofree.tech/keyboard/";

const commonImages = [
  "home_bg.png", "bg.png", "wired.png", "wireless.png",
  "2000.png", "4000.png", "8000.png",
  "devices/keyboard/0101.png", "devices/keyboard/0102.png",
  "devices/keyboard/0101/online.png", "devices/keyboard/0101/offline.png",
  "devices/keyboard/0102/online.png", "devices/keyboard/0102/offline.png",
  "devices/keyboard/global/active/btn.png",
  "devices/keyboard/global/active/check.png",
  "devices/keyboard/global/active/export.png",
  "devices/keyboard/global/active/import.png",
  "devices/keyboard/global/active/radio.png",
  "devices/keyboard/global/active/savaActive.png",
  "devices/keyboard/global/active/slider.png",
  "devices/keyboard/global/active/slider_btn.png",
  "devices/keyboard/global/bg.png",
  "devices/keyboard/global/default/btn.png",
  "devices/keyboard/global/default/check.png",
  "devices/keyboard/global/default/delete.png",
  "devices/keyboard/global/default/edit.png",
  "devices/keyboard/global/default/export.png",
  "devices/keyboard/global/default/import.png",
  "devices/keyboard/global/default/radio.png",
  "devices/keyboard/global/default/savaImg.png",
  "devices/keyboard/global/default/slider.png",
  "devices/keyboard/global/popup.png",
  "devices/keyboard/key/add_config.png",
  "devices/keyboard/key/handle_bg.png",
  "devices/keyboard/key/key_icon.png",
  "devices/keyboard/key/logo.png",
  "devices/keyboard/key/macro_icon.png",
  "devices/keyboard/key/min_Keyboard.png",
  "devices/keyboard/key/reset_icon.png",
  "devices/keyboard/key/rgb_icon.png",
  "devices/keyboard/key/select.png",
  "devices/keyboard/key/setting_icon.png",
  "devices/keyboard/key/mouse/active/back.png",
  "devices/keyboard/key/mouse/active/center.png",
  "devices/keyboard/key/mouse/active/forward.png",
  "devices/keyboard/key/mouse/active/left.png",
  "devices/keyboard/key/mouse/active/right.png",
  "devices/keyboard/key/mouse/default/back.png",
  "devices/keyboard/key/mouse/default/center.png",
  "devices/keyboard/key/mouse/default/forward.png",
  "devices/keyboard/key/mouse/default/left.png",
  "devices/keyboard/key/mouse/default/right.png",
  "devices/keyboard/macro/end.png",
  "devices/keyboard/macro/start.png",
  "devices/keyboard/macro/wrapBg.png",
  "devices/keyboard/light/active/一触即发点击状态.png",
  "devices/keyboard/light/active/呼吸点击状态.png",
  "devices/keyboard/light/active/恒亮点击状态.png",
  "devices/keyboard/light/active/正玄光波点击状态.png",
  "devices/keyboard/light/active/涟漪点点点击状态.png",
  "devices/keyboard/light/active/贪吃蛇点点击状态.png",
  "devices/keyboard/light/active/踏雪无痕点击状态.png",
  "devices/keyboard/light/active/雨滴落下激活.png",
  "devices/keyboard/light/default/一触即发默认状态.png",
  "devices/keyboard/light/default/呼吸默认状态.png",
  "devices/keyboard/light/default/恒亮默认状态.png",
  "devices/keyboard/light/default/正玄光波默认状态.png",
  "devices/keyboard/light/default/涟漪点点默认状态.png",
  "devices/keyboard/light/default/贪吃蛇默认状态.png",
  "devices/keyboard/light/default/踏雪无痕.png",
  "devices/keyboard/light/default/雨滴落下默认.png",
];

const locales = ["zh-CN", "zh-TW", "en", "ja", "de", "fr", "es", "ko", "ru", "it"];
const downloads = [
  ...commonImages.map((name) => ({ url: `${siteRoot}img/${name}`, file: `img/${name}` })),
  ...locales.map((name) => ({ url: `${siteRoot}lang/${name}.json`, file: `lang/${name}.json` })),
  { url: `${siteRoot}logo.ico`, file: "logo.ico" },
  { url: `${siteRoot}assets/iconfont-GAyZ-4Bl.ttf`, file: "assets/iconfont-GAyZ-4Bl.ttf" },
  {
    url: "https://cdnjs.cloudflare.com/ajax/libs/animate.css/4.1.1/animate.min.css",
    file: "assets/animate.min.css",
  },
];

async function download({ url, file }) {
  const response = await fetch(url);
  if (!response.ok) {
    process.stderr.write(`skip ${response.status} ${file}\n`);
    return;
  }
  const destination = path.join(appRoot, file);
  await fs.mkdir(path.dirname(destination), { recursive: true });
  await fs.writeFile(destination, Buffer.from(await response.arrayBuffer()));
  process.stdout.write(`${file}\n`);
}

for (let index = 0; index < downloads.length; index += 8) {
  await Promise.all(downloads.slice(index, index + 8).map(download));
}
