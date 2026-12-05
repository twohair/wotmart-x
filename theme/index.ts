import { defineTheme } from '@wot-ui/x'
import type { Theme } from '@wot-ui/x'

export const retailThemeConfig = defineTheme({
  base: {
    shapes: {
      main: '12px',
    },
    components: {
      button: {
        primaryBg: '#0f766e',
      },
    },
  },
  light: {
    colors: {
      brand: '#0f766e',
      brandActive: '#115e59',
      text: '#14201e',
      textSecondary: '#5c6f6b',
      surface: '#ffffff',
    },
  },
  dark: {
    colors: {
      brand: '#2dd4bf',
      brandActive: '#14b8a6',
      text: '#edf2f0',
      textSecondary: '#9caea9',
      surface: '#16201e',
    },
    components: {
      button: {
        primaryBg: '#14b8a6',
      },
    },
  },
})

export function getPageBackgroundColor(theme: Theme): string {
  return theme === 'dark' ? '#0d1412' : '#f5f7f6'
}
