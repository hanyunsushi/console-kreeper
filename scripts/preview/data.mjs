// 只读演示数据：全部为合成记录，不含真实账号、生产Token、可用节点或生产API地址。
export const previewUser = { id: 1, username: '只读演示管理员', email: 'demo@example.test', role: 'admin', is_admin: true, email_verified: true, status: 'active', balance: 128.5, concurrency: 5, points: 100, created_at: '2026-10-01T00:00:00Z' }
const baseAccount = { platform: 'openai', type: 'apikey', proxy_id: null, credentials: {}, extra: {}, concurrency: 5, priority: 1, error_message: null, expires_at: null, auto_pause_on_expired: true, created_at: '2026-10-01T00:00:00Z', updated_at: '2026-10-18T00:00:00Z', last_used_at: null, rate_multiplier: 1, rate_limited_at: null, rate_limit_reset_at: null, overload_until: null, temp_unschedulable_until: null, temp_unschedulable_reason: null, session_window_start: null, session_window_end: null, session_window_status: null, groups: [], group_ids: [] }
export const accounts = [
  { ...baseAccount, id: 101, name: '【演示】OpenAI / 主要账号', status: 'active', schedulable: true },
  { ...baseAccount, id: 102, name: '【演示】已停用账号', status: 'inactive', schedulable: false },
  { ...baseAccount, id: 103, name: '【演示】错误反馈账号', status: 'error', error_message: '只读演示：上游凭据需要更新，不是真实服务故障。', schedulable: false },
  { ...baseAccount, id: 104, name: '【演示】长名称账号 / ABCDEFGHIJKLMNOPQRSTUVWXYZ / 1234567890', status: 'active', schedulable: true },
]
export const nodes = [
  { id: 1, name: '【演示】香港入口', type: 'external', protocol: 'vless', enabled: true, group_ids: [1], outbound: { type: 'vless', server: 'hk.demo.invalid', server_port: 443, uuid: '00000000-0000-0000-0000-000000000000' } },
  { id: 2, name: '【演示】东京入口', type: 'external', protocol: 'trojan', enabled: true, group_ids: [1], outbound: { type: 'trojan', server: 'jp.demo.invalid', server_port: 443 } },
  { id: 3, name: '【演示】停用入口', type: 'external', protocol: 'shadowsocks', enabled: false, group_ids: [1], outbound: { type: 'shadowsocks', server: 'offline.demo.invalid', server_port: 443 } },
]
const page = items => ({ items, total: items.length, page: 1, page_size: 20, pages: Math.ceil(items.length / 20) })
export const modelStats = [
  { model: 'demo-model-a', requests: 939, total_tokens: 2222221, input_tokens: 1234567, output_tokens: 987654, cost: 166.2, actual_cost: 123.49, account_cost: 98.8 },
  { model: 'demo-model-b', requests: 412, total_tokens: 1200000, input_tokens: 800000, output_tokens: 400000, cost: 57.3, actual_cost: 38.4, account_cost: 30.2 },
  { model: 'demo-model-c', requests: 218, total_tokens: 670000, input_tokens: 450000, output_tokens: 220000, cost: 24.8, actual_cost: 18.2, account_cost: 12.1 },
]
export const dashboardStats = {
  total_users: 24, active_users: 21, today_new_users: 3, total_api_keys: 18, active_api_keys: 16,
  total_accounts: accounts.length, normal_accounts: 2, error_accounts: 1, rate_limited_accounts: 0,
  today_requests: 1569, total_requests: 18742, today_tokens: 4092221, total_tokens: 34719284,
  today_cost: 248.3, today_actual_cost: 180.09, today_account_cost: 141.1,
  total_cost: 1845.4, total_actual_cost: 1208.6, total_account_cost: 950.2,
  average_duration_ms: 1248, average_ttft_ms: 380, requests_per_minute: 12, rpm: 12, tpm: 36000,
}
function trendFor(url) {
  const day = /^\d{4}-\d{2}-\d{2}$/.test(url.searchParams.get('start_date') ?? '') ? url.searchParams.get('start_date') : '2026-10-18'
  const weights = Array.from({ length: 24 }, (_, hour) => 12 + hour * 3)
  const totalWeight = weights.reduce((sum, value) => sum + value, 0)
  const allocate = total => {
    let used = 0
    return weights.map((weight, i) => {
      const value = i === 23 ? total - used : Math.floor(total * weight / totalWeight)
      used += value
      return value
    })
  }
  const requests = allocate(1569), input = allocate(1784567), output = allocate(1607654)
  const creation = allocate(200000), read = allocate(500000)
  const cost = allocate(24830), actual = allocate(18009), account = allocate(14110)
  return weights.map((_, hour) => ({
    date: `${day} ${String(hour).padStart(2, '0')}:00`, requests: requests[hour],
    input_tokens: input[hour], output_tokens: output[hour], cache_creation_tokens: creation[hour], cache_read_tokens: read[hour],
    total_tokens: input[hour] + output[hour] + creation[hour] + read[hour],
    tokens: input[hour] + output[hour] + creation[hour] + read[hour],
    cost: cost[hour] / 100, actual_cost: actual[hour] / 100, account_cost: account[hour] / 100,
  }))
}

export function previewApiData(url) {
  const p = url.pathname
  if (p === '/setup/status') return { needs_setup: false, step: 'completed' }
  if (p === '/api/auth/me' || p === '/api/v1/auth/me') return previewUser
  if (p === '/api/config') return { site_name: 'Kreeproxy · 只读演示', registration_enabled: false, brand_icon_data_uri: '/apps/kreeproxy/microfrontend/qingzhou-mark.svg' }
  if (p === '/api/admin/nodes') return nodes
  if (p === '/api/admin/node-groups') return [{ id: 1, name: '只读演示节点', description: '这些地址均为 .invalid 保留域名，不可连接，也不会下发配置。', is_ai: false }]
  if (p === '/api/admin/users') return [previewUser]
  if (p.startsWith('/api/') && !p.startsWith('/api/v1/')) return []
  if (p === '/api/v1/settings/public') return { site_name: 'Kreepai · 只读演示', registration_enabled: false, subscription_enabled: false, payment_enabled: false, backend_mode_enabled: false, channel_monitor_enabled: false, risk_control_enabled: false, affiliate_enabled: false, plugin_management_enabled: false, batch_image_enabled: false }
  if (p === '/api/v1/admin/settings') return { ops_monitoring_enabled: false, payment_enabled: false, custom_menu_items: [] }
  if (p.startsWith('/api/v1/admin/compliance')) return { required: false, acknowledged: true }
  if (p === '/api/v1/admin/accounts') return page(accounts.filter(a =>
    (!url.searchParams.get('search') || a.name.toLowerCase().includes(url.searchParams.get('search').toLowerCase())) &&
    (!url.searchParams.get('status') || a.status === url.searchParams.get('status')) &&
    (!url.searchParams.get('platform') || a.platform === url.searchParams.get('platform'))))
  if (p.endsWith('/today-stats/batch')) return { stats: {
    101: { requests: 939, tokens: 2222221, cost: 123.49, user_cost: 150.25 },
    102: { requests: 0, tokens: 0, cost: 0, user_cost: 0 },
    103: { requests: 0, tokens: 0, cost: 0, user_cost: 0 },
    104: { requests: 630, tokens: 1870000, cost: 56.6, user_cost: 98.05 },
  } }
  if (p.endsWith('/accounts/upstream-billing-rates')) return page([])
  if (p.includes('/accounts/') && p.endsWith('/usage')) return {}
  if (p.includes('/accounts/') && p.endsWith('/settings')) return { enabled: false }
  if (p.endsWith('/admin/dashboard/stats')) return dashboardStats
  if (p.endsWith('/admin/dashboard/snapshot-v2')) return { generated_at: '2026-10-18T00:00:00Z', stats: dashboardStats, trend: trendFor(url), models: modelStats, groups: [] }
  if (p.endsWith('/dashboard/trend')) return { trend: trendFor(url) }
  if (p.endsWith('/dashboard/models')) return { models: modelStats }
  if (p.endsWith('/dashboard/users-trend')) return { trend: trendFor(url).map(d => ({ ...d, user_id: 1, email: 'demo@example.test', username: '只读演示用户' })) }
  if (p.endsWith('/dashboard/users-ranking')) return { ranking: [{ user_id: 1, email: 'demo@example.test', username: '只读演示用户', requests: 1569, tokens: 4092221, actual_cost: 180.09 }], total_requests: 1569, total_tokens: 4092221, total_actual_cost: 180.09 }
  if (p.endsWith('/dashboard/user-breakdown')) return { users: [] }
  if (/\/(?:announcements|user-attributes|all|active|display-statuses|providers)$/.test(p)) return []
  if (/\/(?:users|groups|proxies|channels|keys|orders|usage)$/.test(p)) return page([])
  if (/subscription|external-subscription/.test(p)) return []
  if (/stats|settings|config|realtime/.test(p)) return {}
  return []
}
