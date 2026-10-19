# Kreeper Console

`console.kreeper.cc` 的独立统一外壳。它使用第一设计系统的单一 Shell 管理 Kreeproxy 和 Kreepai 的项目级路由；业务应用保持独立。

## 项目结构

- `/`：Console 首页。
- `/kreeproxy/*`：青舟页面，保留原项目视觉、权限和后端。
- `/kreepai/*`：AI 页面，复用 AI 项目本身的第一设计系统实现和后端。
- Host 统一管理浏览器路由、项目侧栏和顶栏；各应用通过独立 ESM 产物接入。
- 网关分别转发 `/api/kreeproxy/*` 和 `/api/kreepai/*`，两个项目各自管理认证与数据。

本地目录为 `/Users/hinaw/console-kreeper`；GitHub 仓库为 [hanyunsushi/console-kreeper](https://github.com/hanyunsushi/console-kreeper)。

## 开发

```bash
git clone https://github.com/hanyunsushi/console-kreeper.git
cd console-kreeper
pnpm install
pnpm run dev
```

使用 Node 22.18+ 与 pnpm。默认开发地址为 `http://127.0.0.1:4310/`；子应用产物和后端须独立启动。只读演示、真实本地后端及环境变量见[开发指南](.llm-wiki/guides/setup.md)。

## 验证

```bash
pnpm run typecheck
pnpm run build
pnpm test
pnpm run index:build
```

## 路由样例

```text
/kreeproxy/dashboard
/kreeproxy/admin/nodes
/kreepai/dashboard
/kreepai/admin/accounts
```

## 部署与维护

版本化构建、完整性校验、原子切换和回滚见[发布指南](.llm-wiki/guides/releases.md)。Authentik 回调注册与后端/网关配套要求见[OIDC 指南](.llm-wiki/guides/console-oidc.md)。

项目知识入口为 [Wiki](.llm-wiki/_index.md)。`agent.md` 是本机 Obsidian 权威文档的软链接，其他机器按项目规则配置自己的维护入口。构建输出、依赖、浏览器记录、数据库和凭据不提交。

来源与许可见 [ATTRIBUTION.md](ATTRIBUTION.md) 和 [QINGZHOU-LICENSE.txt](QINGZHOU-LICENSE.txt)。
