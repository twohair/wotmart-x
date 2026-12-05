import { APP_ENV } from '@/env'
import type { ApiResponse, RequestOptions } from '@/types/common'
import { getMockConfig, MockRequestError } from '@/services/mock/engine'

export async function requestData<T>(
  options: RequestOptions,
  mockHandler?: () => Promise<ApiResponse<T>>,
): Promise<T> {
  const mockConfig = getMockConfig()
  if (mockConfig.enabled && mockHandler) {
    const res = await mockHandler()
    if (res.code !== 0) {
      throw new MockRequestError(res.message || '请求失败', res.code)
    }
    return res.data
  }

  return await new Promise<T>((resolve, reject) => {
    uni.request({
      url: `${APP_ENV.apiBaseUrl}${options.url}`,
      method: options.method ?? 'GET',
      timeout: options.timeout ?? 10000,
      success: (response) => {
        const body = response.data as ApiResponse<T> | undefined
        if (response.statusCode >= 200 && response.statusCode < 300 && body && body.code === 0) {
          resolve(body.data)
          return
        }
        reject(new MockRequestError(body?.message || '服务响应异常', response.statusCode))
      },
      fail: (err) => {
        reject(new MockRequestError(err.errMsg || '网络请求失败', 500))
      },
    })
  })
}
