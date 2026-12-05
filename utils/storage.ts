export function getStorageItem<T>(key: string, fallback: T): T {
  try {
    if (typeof uni === 'undefined' || typeof uni.getStorageSync !== 'function') {
      return fallback
    }
    const raw = uni.getStorageSync(key)
    if (raw === '' || raw === null || raw === undefined) {
      return fallback
    }
    if (typeof raw === 'string') {
      return JSON.parse(raw) as T
    }
    return raw as T
  } catch {
    return fallback
  }
}

export function setStorageItem<T>(key: string, value: T): void {
  try {
    if (typeof uni === 'undefined' || typeof uni.setStorageSync !== 'function') {
      return
    }
    uni.setStorageSync(key, JSON.stringify(value))
  } catch {
    // 忽略测试环境或存储受限异常
  }
}
