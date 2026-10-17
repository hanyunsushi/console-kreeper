# Kreeper Console

`console.kreeper.cc` 的独立统一外壳。它使用第一设计系统的单一 Shell 管理 Kreeproxy 和 Kreepai 的项目级路由；业务应用保持独立。

## 当前阶段

第一阶段已建立 Host 骨架：

- `/kreeproxy/*` 和 `/kreepai/*` 两个项目命名空间；
- 第一设计系统的最高层项目侧栏；
- 固定顶栏视觉合同与按页面变化的动作按钮；
- Kreeproxy/Kreepai 的导航清单和页面占位适配器。

真实子应用接入仍在后续阶段，当前占位页不会访问生产 API。

## 开发

```bash
pnpm install
pnpm run dev
```

默认开发地址：`http://127.0.0.1:4310/`。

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
/kreepai/accounts
```

真实子应用接入后，外壳仍负责浏览器地址和一级项目切换，子应用负责自己的内部路由、权限和业务 API。
