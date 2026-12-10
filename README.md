# 张艺豪的个人作品集

作品集由 GitHub Pages 发布。首页介绍代表项目，项目详情有各自的地址。

- 首页直接编辑 `index.html`。安心保和心脏 MRI 的详情分别位于 `projects/agent/insurance/` 和 `research/cardiac-mri/`。
- 首页和这两篇案例共用 `assets/portfolio.ba07276947.css`。修改样式后给 CSS 文件换一个内容版本名，并同步更新这三页的引用，避免浏览器把新页面和旧样式拼在一起。旧的 `portfolio.css` 仍供已缓存的页面使用。
- 案例中的流程节点和 MRI 时相切换共用 `case-switcher.js`。
- MRI 病例图和候选网络图保存在 `assets/cardiac/`。病例来源和许可列在研究详情页。
- 安心保商城截图保存在 `assets/insurance-store*.webp`。发布归因的演示和案例拆解位于 `projects/release-triage/`。
- `python build.py` 重新生成项目目录、旧项目详情和博客等页面。首页和两篇案例保持手工编辑。
