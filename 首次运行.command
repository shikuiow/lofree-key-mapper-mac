#!/bin/zsh

set -e

SCRIPT_DIR="${0:A:h}"
MACHINE_ARCH="$(uname -m)"

if [[ "$MACHINE_ARCH" == "arm64" ]]; then
  TARGET_APP="$SCRIPT_DIR/Lofree Key Mapper Mac Apple Silicon.app"
else
  TARGET_APP="$SCRIPT_DIR/Lofree Key Mapper Mac Intel.app"
fi

if [[ ! -d "$TARGET_APP" ]]; then
  echo "没有找到适合当前 Mac 的应用。请确认应用和本脚本位于同一文件夹。"
  read "?按回车键退出。"
  exit 1
fi

echo "正在解除 macOS 隔离标记……"
xattr -cr "$TARGET_APP"

echo "正在进行本机临时签名……"
codesign --force --deep --sign - "$TARGET_APP"

echo "正在启动 Lofree Key Mapper Mac……"
open "$TARGET_APP"

echo "完成。这个版本完全离线运行，请不要使用固件升级功能。"
read "?按回车键关闭窗口。"
