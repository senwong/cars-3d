# Porsche 911 历代 3D 展厅

基于 Google `<model-viewer>` 构建的手机端适配 Porsche 911 历代三维模型网页，支持单指旋转、双指缩放、预设视角切换、自动旋转、AR 看车与本地 `.glb` 预览，并已配置 GitHub Actions 自动部署到 GitHub Pages。

## 1. 部署到 GitHub Pages

1. 在 GitHub 上创建一个名为 `porsche-911-3d` 的空仓库（不要勾选初始化 README / .gitignore）。
2. 在项目根目录推送代码：
   ```bash
   git remote add origin git@github.com:senwong/porsche-911-3d.git
   git push -u origin main
   ```
3. 打开仓库的 **Settings → Pages**，将 **Build and deployment → Source** 设为 **GitHub Actions**。
4. 等待 Actions 运行完成后，即可通过手机浏览器访问：
   `https://senwong.github.io/porsche-911-3d/`

## 2. 放入历代 Porsche 911 模型

将从 Sketchfab 等平台下载的 `.glb` 模型按代号放入 `models/` 目录（若文件暂未放入，网页会自动降级显示示例车模并给出提示）：

| 代号 | 年代 | 对应文件 |
| --- | --- | --- |
| 901 初代 | 1964–1973 | `models/porsche-901.glb` |
| 930 Turbo | 1974–1989 | `models/porsche-930.glb` |
| 964 | 1989–1994 | `models/porsche-964.glb` |
| 993 | 1994–1998 | `models/porsche-993.glb` |
| 996 | 1998–2004 | `models/porsche-996.glb` |
| 997 | 2004–2012 | `models/porsche-997.glb` |
| 991 | 2011–2019 | `models/porsche-991.glb` |
| 992 现款 | 2019–至今 | `models/porsche-992.glb` |

也可以直接点击页面右上角 **「本地 .glb」** 在手机/电脑端临时选文件预览。

## 3. 压缩模型适配手机端（推荐）

免费下载的高精车模通常在 50MB–150MB 左右，直接放进网页会导致手机加载缓慢。建议先用内置脚本压缩到 3MB–10MB 左右（WebP 贴图 + Draco 几何压缩）：

```bash
./scripts/optimize-model.sh ~/Downloads/porsche_992.glb ./models/porsche-992.glb
```

> 提示：单个 GitHub 仓库建议控制在 1GB 以内，单文件不超过 100MB；压缩后的 8 辆车模总体积通常只有 30MB–60MB，非常适合 GitHub Pages 托管。
