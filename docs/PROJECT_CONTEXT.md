# 博客维护说明

仓库使用 Hugo Extended 0.146.0 构建，PaperMod 位于 `themes/PaperMod` 子模块。GitHub Actions 负责从 `main` 构建并部署到 GitHub Pages。

| 内容 | 路径 |
| --- | --- |
| 站点标题、作者、菜单 | `hugo.yml` |
| 首页与项目条目 | `layouts/home.html`、`data/projects.yaml` |
| 关于页与技术文章 | `content/about.md`、`content/posts/` |
| 自定义样式 | `assets/css/extended/custom.css` |
| 数学公式与 Mermaid | `layouts/partials/math.html`、`hugo.yml` |
| GitHub Pages 部署 | `.github/workflows/hugo.yaml` |

```bash
git submodule update --init --recursive
hugo server
hugo --gc --minify
```

公开作者名统一使用 **Liu Shiyu**。更新公开经历时编辑关于页中的公开简介。需要公式或图表的博文可以在 front matter 中设置 `math` 或 `mermaid`。由 Hugo 生成的 `public/` 和 `resources/_gen/` 已加入 Git 忽略。
