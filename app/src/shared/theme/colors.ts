/** 앱 색. 값의 원본은 docs/design/DESIGN_SYSTEM.md의 "둥지뻐꾹 MVP 앱"이다. */
export const colors = {
  page: '#ffffff',
  band: '#f7f6f4',
  action: '#b75e00',
  actionHover: '#9c5000',
  onAction: '#ffffff',
  ink: '#241408',
  sub: '#6b5c52',
  line: '#ebe7e3',
  edge: '#cfc6be',
  error: '#b91c1c',
  success: '#2e7d4f',
  successInk: '#1f5e3a',
  successBand: '#eef8f1',
  off: '#b3261e',
  offInk: '#8c1d17',
  offBand: '#fdf0ef',
  scrim: 'rgba(36, 20, 8, 0.48)',
} as const

export type ColorName = keyof typeof colors
