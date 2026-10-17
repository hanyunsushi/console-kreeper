# Kreeper Console 项目规则

- 本项目是 `console.kreeper.cc` 的独立统一外壳，负责项目级路由、第一设计系统 Shell、上下文顶栏动作和子应用生命周期。
- 采用 `kreeper-first-design-system`。新增或修改 UI 前读取其 `SKILL.md`、`references/foundations.md`、`references/semantics.md`、`references/maintenance.md` 以及受影响专页。
- Kreeproxy 保留现有视觉，只做微前端接入适配；Kreepai 才进行页面内容的第一设计系统视觉迁移。
- 业务权限、认证、API 和数据仍归各自子应用与后端负责；外壳菜单可见性不是安全边界。
- 开始任务前读取 `agent.md`；有意义的代码、配置、验证、部署或发布变化后同步权威文档和 `.llm-wiki/`。
- 不提交 token、Cookie、OAuth 材料、JWT、生产配置或真实用户数据。
