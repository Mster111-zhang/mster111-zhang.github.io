# 张艺豪的个人作品集

作品集由 GitHub Pages 发布。首页展示项目与技术笔记的重点，每张卡片直达相应的详情页。

- 首页直接编辑 `index.html`。安心保和心脏 MRI 的详情分别位于 `projects/agent/insurance/` 和 `research/cardiac-mri/`。
- 首页用 `assets/home.5acfc98ee5.css`，安心保与心脏 MRI 的详情共用 `assets/portfolio.ba07276947.css`。更新样式时使用新的内容版本文件名，并更新对应页面的引用。旧的样式地址仍供已缓存的页面使用。
- 五篇学习笔记的详情位于 `notes/`，各页提供回到对应首页卡片的入口。
- 案例中的流程节点和研究详情里的 MRI 时相切换共用 `case-switcher.js`。
- MRI 病例图和候选网络图保存在 `assets/cardiac/`。病例来源和许可列在研究详情页。
- 安心保商城截图保存在 `assets/insurance-store*.webp`。发布归因的演示和案例拆解位于 `projects/release-triage/`。
- `python build.py` 重新生成项目目录、旧项目详情和博客等页面。首页和两篇案例保持手工编辑。

- 首页动态演示由 `assets/heartbeat.js` 同步插补同一病例的两期原图与模型分割图。
