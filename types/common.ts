export type AsyncStatus = 'idle' | 'loading' | 'success' | 'empty' | 'error'

export type SupportedLocale = 'zh-CN' | 'en-US'

export interface ApiResponse<T> {
  code: number
  message: string
  data: T
  timestamp: number
}

export interface RequestOptions {
  url: string
  method?: 'GET' | 'POST' | 'PUT' | 'DELETE'
  timeout?: number
}

export interface MockConfig {
  enabled: boolean
  delayMs: number
  failureRate: number
}
