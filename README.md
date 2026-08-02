# Lofree Key Mapper Mac v1.0.2（完全离线版）

这是为洛斐 Flow Lite（小顺青春版）制作的离线 macOS 客户端，封装了官方网页端的键位、灯光、宏和基础设置界面。

> **非官方项目：** 本项目与洛斐没有隶属、授权或支持关系，仅用于设备兼容性研究与个人使用。品牌、商标及厂商来源的网页代码、图片、字体、翻译和配置资源归各自权利人所有，详见 [NOTICE.md](NOTICE.md)。

## 使用方法

1. 双击压缩包中的“首次运行.command”，它会自动选择 Apple Silicon 或 Intel 版本、清除隔离标记、临时签名并启动应用。
2. 使用支持数据传输的 USB-C 线连接键盘，并切换到有线模式。
3. 点击应用中的连接按钮，应用会自动选择 Flow Lite。

如果脚本不能运行，也可以根据芯片选择应用后，将它拖入“应用程序”文件夹，再在终端执行：

```bash
xattr -cr "/Applications/Lofree Key Mapper Mac.app"
codesign --force --deep --sign - "/Applications/Lofree Key Mapper Mac.app"
open "/Applications/Lofree Key Mapper Mac.app"
```

## 安全说明

- 本版本的界面、配置和键盘通信代码都保存在应用内部，不访问洛斐网页。
- 应用只允许访问自身的本地服务器，外部网络请求已被阻止。
- 固件升级未经过真机验证，请不要尝试升级固件。
- 键位、灯光、宏和回报率等设置会通过键盘的 WebHID 接口写入设备。
- v1.0.1 修复了启动时 `nn is not defined` 导致的黑屏。
- v1.0.2 启用本地直连模式，移除官网主页跳转造成的无限刷新。

## 从源码构建

需要 Node.js 和 npm：

```bash
npm ci
npm run package:arm64
npm run package:x64
```

构建结果位于 `dist/`。当前应用未使用 Apple Developer ID 签名或公证，首次运行需执行 README 上方的 `xattr` 与临时签名命令。

## 开源与第三方资源

仓库没有为厂商来源的资源授予新的开源许可。使用、修改或再分发前，请自行确认相应权利和当地法律要求。
