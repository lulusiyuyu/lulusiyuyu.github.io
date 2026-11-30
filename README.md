# Liu Shiyu 的个人技术博客

记录推荐系统研究、AI Agent 开发和模型工程实践，在首页汇总近期项目、论文和文章。

[访问博客首页](https://lulusiyuyu.github.io/) · [浏览技术文章](https://lulusiyuyu.github.io/posts/) · [关于我](https://lulusiyuyu.github.io/about/)

[![Deploy Hugo site to Pages](https://github.com/lulusiyuyu/lulusiyuyu.github.io/actions/workflows/hugo.yaml/badge.svg)](https://github.com/lulusiyuyu/lulusiyuyu.github.io/actions/workflows/hugo.yaml)

## 本地维护

站点使用 Hugo Extended 0.146.0 和 PaperMod。克隆时初始化主题子模块。

```bash
git clone --recurse-submodules https://github.com/lulusiyuyu/lulusiyuyu.github.io.git
cd lulusiyuyu.github.io
hugo server
```

- 首页模板在 `layouts/home.html`，项目条目在 `data/projects.yaml`。
- 关于页和文章在 `content/`，站点菜单与公开作者名在 `hugo.yml`。
- 推送到 `main` 后，GitHub Actions 构建并发布到 GitHub Pages。日常维护见 [项目说明](docs/PROJECT_CONTEXT.md)。
