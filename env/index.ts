import type { MockConfig } from '@/types/common'

export interface AppEnvConfig {
  appName: string
  brandCode: string
  version: string
  apiBaseUrl: string
  mock: MockConfig
}

export const APP_ENV: AppEnvConfig = {
  appName: '无人驿站 · WotMart 24H',
  brandCode: 'WOTMART-24H',
  version: '1.0.0',
  apiBaseUrl: 'https://mock.wotmart.local/api',
  mock: {
    enabled: true,
    delayMs: 120,
    failureRate: 0,
  },
}
