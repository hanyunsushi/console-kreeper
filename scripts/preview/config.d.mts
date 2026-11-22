export function previewConfiguration(backends: boolean, env?: Record<string, string | undefined>): {
  port: number
  fixture: boolean
  proxyAPI: string
  aiAPI: string
}
