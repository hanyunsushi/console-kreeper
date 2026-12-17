export default {
  plugins: [{
    postcssPlugin: 'console-shell-style-boundary',
    Once(root, { postcss }) {
      const file = root.source?.input.file?.replaceAll('\\', '/')
      if (!file?.match(/\/src\/styles\/[^/]+\.css$/)) return
      // 顶栏：唯一的业务样式桥仅以顶栏挂载点为边界，不放宽普通 Host 样式。
      if (file.endsWith('/application-topbar.css')) {
        const scope = postcss.atRule({ name: 'scope', params: '(#console-application-topbar)' })
        scope.append([...root.nodes])
        root.append(scope)
        return
      }
      // 顶栏 / 侧边栏：@scope 内的根变量和原生html滚动条显式匹配 :scope，避免隐式后代规则漏掉 html 本身。
      root.walkRules(rule => {
        if (rule.selectors) rule.selectors = rule.selectors.map(selector => selector.replace(/:root\b/g, ':scope').replace(/(^|[\s>+~,(])html(?=[\s.#:[>+~),]|$)/g, '$1:scope'))
      })
      // 侧边栏 / 顶栏：设计系统数值保持；选择器不进入独立业务应用或其浮层。
      const scope = postcss.atRule({
        name: 'scope',
        params: '(:root) to (.console-kreeproxy-surface, .console-kreepai-surface, .console-marketing-surface, .console-openstock-surface, .console-authentik-surface)',
      })
      for (const node of [...root.nodes]) {
        if (node.type === 'atrule' && /^(font-face|charset|import)$/i.test(node.name)) continue
        scope.append(node)
      }
      root.append(scope)
    },
  }],
}
