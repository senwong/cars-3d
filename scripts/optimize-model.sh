#!/usr/bin/env bash
set -euo pipefail

if [[ $# -lt 2 ]]; then
  echo "用法: $0 <输入模型.glb> <输出模型.glb>"
  echo "示例: $0 ~/Downloads/porsche_992_gt3.glb ./models/porsche-911/992.glb"
  exit 1
fi

INPUT_FILE="$1"
OUTPUT_FILE="$2"

mkdir -p "$(dirname "$OUTPUT_FILE")"

npx -y @gltf-transform/cli optimize "$INPUT_FILE" "$OUTPUT_FILE" \
  --compress draco \
  --texture-compress webp \
  --texture-size 1024

ls -lh "$OUTPUT_FILE"
