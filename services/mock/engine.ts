import { APP_ENV } from '@/env'
import type { ApiResponse, MockConfig } from '@/types/common'

export class MockRequestError extends Error {
  public readonly code: number

  public constructor(message: string, code = 500) {
    super(message)
    this.name = 'MockRequestError'
    this.code = code
  }
}

const runtimeConfig: MockConfig = {
  ...APP_ENV.mock,
}

export function getMockConfig(): MockConfig {
  return { ...runtimeConfig }
}

export function updateMockConfig(patch: Partial<MockConfig>): MockConfig {
  if (typeof patch.enabled === 'boolean') {
    runtimeConfig.enabled = patch.enabled
  }
  if (typeof patch.delayMs === 'number' && patch.delayMs >= 0) {
    runtimeConfig.delayMs = patch.delayMs
  }
  if (typeof patch.failureRate === 'number') {
    runtimeConfig.failureRate = Math.max(0, Math.min(1, patch.failureRate))
  }
  return getMockConfig()
}

export async function runMockTask<T>(
  producer: () => T | Promise<T>,
  options?: { delayMs?: number; forceError?: string },
): Promise<ApiResponse<T>> {
  const delayMs = options?.delayMs ?? runtimeConfig.delayMs
  if (delayMs > 0) {
    await new Promise<void>((resolve) => {
      setTimeout(resolve, delayMs)
    })
  }

  if (options?.forceError) {
    throw new MockRequestError(options.forceError, 503)
  }

  if (runtimeConfig.failureRate > 0 && Math.random() < runtimeConfig.failureRate) {
    throw new MockRequestError('无人门店网络波动，请重试', 503)
  }

  const data = await producer()
  return {
    code: 0,
    message: 'ok',
    data,
    timestamp: Date.now(),
  }
}
