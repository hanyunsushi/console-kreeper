import type { GlobalThemeOverrides } from 'naive-ui'
import appleColors from '../reference/apple-system-colors.json'

// 区分-状态牌：Host采用设计系统同一官方色表，不引入图表运行时或修改子应用主题。
const STATUS_COLORS = { info: appleColors.colors.blue.light, success: appleColors.colors.green.light, warning: appleColors.colors.orange.light, error: appleColors.colors.red.light }

const feedbackColors = Object.fromEntries(['Info','Success','Warning','Error'].flatMap(type => {
  const role = ({ Info:'info', Success:'success', Warning:'warn', Error:'danger' } as const)[type as 'Info'|'Success'|'Warning'|'Error']
  return [[`color${type}`, `var(--${role}-soft)`], [`iconColor${type}`, `var(--${role})`], [`titleTextColor${type}`, 'var(--text)'], [`contentTextColor${type}`, 'var(--text-2)']]
}))
export const themeOverrides: GlobalThemeOverrides = {
  common: {
    primaryColor: STATUS_COLORS.info,
    primaryColorHover: '#299bff',
    primaryColorPressed: '#299bff',
    primaryColorSuppl: STATUS_COLORS.info,
    infoColor: STATUS_COLORS.info,
    successColor: STATUS_COLORS.success,
    warningColor: STATUS_COLORS.warning,
    errorColor: STATUS_COLORS.error,
    borderRadius: '18px',
    borderColor: '#d5dbdb',
    textColorBase: '#16191f',
    fontFamily: 'var(--ff-body)',
  },
  // 区分-状态牌：Naive类型通过theme传递，不依赖调用处额外拼接类型class。
  Tag: {
    color: 'var(--inactive-soft)', colorBordered: 'var(--inactive-soft)', textColor: 'var(--inactive-text)', border: '1px solid transparent',
    colorSuccess: 'var(--success-soft)', colorBorderedSuccess: 'var(--success-soft)', textColorSuccess: 'var(--success-text)', borderSuccess: '1px solid transparent',
    colorWarning: 'var(--warn-soft)', colorBorderedWarning: 'var(--warn-soft)', textColorWarning: 'var(--warn-text)', borderWarning: '1px solid transparent',
    colorError: 'var(--danger-soft)', colorBorderedError: 'var(--danger-soft)', textColorError: 'var(--danger-text)', borderError: '1px solid transparent',
    colorInfo: 'var(--info-soft)', colorBorderedInfo: 'var(--info-soft)', textColorInfo: 'var(--info-text)', borderInfo: '1px solid transparent',
    colorPrimary: 'var(--info-soft)', colorBorderedPrimary: 'var(--info-soft)', textColorPrimary: 'var(--info-text)', borderPrimary: '1px solid transparent',
  },
  // 提示信息 / 警告信息：各类反馈保留语义浅底和图标，不附加边框线。
  Alert: {
    ...feedbackColors,
    border: 'none',
    borderInfo: 'none',
    borderSuccess: 'none',
    borderWarning: 'none',
    borderError: 'none',
  },
}
