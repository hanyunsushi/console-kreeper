export function publishedVersion(value: unknown): string | undefined {
  return typeof value === 'string' && value.trim() ? value.trim() : undefined
}

// 品牌标识 / 数字展示：项目版本只来自当前挂载；Console 发布号只属于根首页。
export function brandVersion(projectLabel: string | undefined, version: unknown, releaseId: unknown) {
  return {
    label: projectLabel ?? 'Console',
    version: publishedVersion(projectLabel ? version : releaseId),
  }
}
