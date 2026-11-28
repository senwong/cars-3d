# 汽车 3D 展厅（cars-3d）

基于 Google `<model-viewer>` 构建的手机端适配多品牌汽车三维模型网页，支持品牌/车系与历代车型切换、单指旋转、双指缩放、预设视角、自动旋转、AR 看车与本地 `.glb` 预览，并已配置 GitHub Actions 自动部署到 GitHub Pages。

## 1. 部署到 GitHub Pages

1. 在 GitHub 上创建一个名为 `cars-3d` 的空仓库（不要勾选初始化 README / .gitignore）。
2. 在项目根目录推送代码：
   ```bash
   git remote add origin git@github.com:senwong/cars-3d.git
   git push -u origin main
   ```
3. 打开仓库的 **Settings → Pages**，将 **Build and deployment → Source** 设为 **GitHub Actions**。
4. 等待 Actions 运行完成后，即可通过手机浏览器访问：
   `https://senwong.github.io/cars-3d/`

## 2. 目录结构与内置模型

所有车型均已内置经过 Draco + WebP 压缩的真实 `.glb` 模型（总计约 17.35 MB），按 `models/<车系>/<车型>.glb` 分类存放：

- **Porsche 911** (`models/porsche-911/`)：`901.glb`、`930.glb`、`993.glb`、`996.glb`、`turbo.glb`、`991.glb`、`gt2rs.glb`、`992.glb`、`992-gt3rs.glb`（`964` 与 `997` 暂以相近世代 911 展示）
- **Ferrari** (`models/ferrari/`)：`458.glb`
- **Nissan GT-R** (`models/nissan-gtr/`)：`r35.glb`
- **Lamborghini** (`models/lamborghini/`)：`aventador.glb`
- **BMW M** (`models/bmw/`)：`m4.glb`

如需新增其他品牌或车型，只需在 `data/models.json` 中按相同结构追加车系或车型条目，并把对应的 `.glb` 放到 `models/` 下即可。也可以直接点击页面右上角 **「本地 .glb」** 在手机/电脑端临时选文件预览。

## 3. 压缩模型适配手机端（推荐）

免费下载的高精车模通常在 50MB–150MB 左右，直接放进网页会导致手机加载缓慢。建议先用内置脚本压缩到 3MB–10MB 左右（WebP 贴图 + Draco 几何压缩）：

```bash
./scripts/optimize-model.sh ~/Downloads/porsche_992.glb ./models/porsche-911/992.glb
```

> 提示：单个 GitHub 仓库建议控制在 1GB 以内，单文件不超过 100MB；压缩后的单辆车模通常只有 3MB–10MB，非常适合 GitHub Pages 托管。

## 4. 模型版权致谢

- Porsche 911 Carrera 4S (`models/porsche-911/992.glb`)：Lionsharp Studios on Sketchfab（[CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/)）
- Porsche 996 GT300 (`models/porsche-911/996.glb`)：Tyler_Dave on Sketchfab（[CC-BY 4.0](https://creativecommons.org/licenses/by/4.0/)）
- Ferrari 458 Italia (`models/ferrari/458.glb`)：Three.js Examples（MIT）
