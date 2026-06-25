/**
 * 农户端全局配置
 * API 地址可在「我的 → 设置」中修改，会持久化到本地存储
 */

export const STORAGE_KEY = 'farmer_api_base_url'
export const DEFAULT_API_ROOT = 'http://localhost:8085'
export const FALLBACK_API_ROOT = 'http://192.168.1.12:8085'
export const API_PATH_SUFFIX = '/dev-api/api'

let resolvedBaseUrl = null
let resolvingPromise = null

/**
 * 将用户输入规范化为完整 API baseUrl
 */
export function normalizeBaseUrl(input) {
  let url = (input || '').trim()
  if (!url) {
    return `${DEFAULT_API_ROOT}${API_PATH_SUFFIX}`
  }
  if (!/^https?:\/\//i.test(url)) {
    url = `http://${url}`
  }
  url = url.replace(/\/+$/, '')
  if (url.endsWith('/dev-api/api')) {
    return url
  }
  if (url.endsWith('/dev-api')) {
    return `${url}/api`
  }
  if (url.includes('/dev-api')) {
    return url
  }
  return `${url}${API_PATH_SUFFIX}`
}

export function hasUserSavedBaseUrl() {
  return !!uni.getStorageSync(STORAGE_KEY)
}

export function clearResolvedBaseUrl() {
  resolvedBaseUrl = null
  resolvingPromise = null
}

/**
 * 同步获取当前 baseUrl（优先：用户保存 > 自动探测结果 > localhost 默认）
 */
export function getBaseUrl() {
  if (hasUserSavedBaseUrl()) {
    return normalizeBaseUrl(uni.getStorageSync(STORAGE_KEY))
  }
  if (resolvedBaseUrl) {
    return resolvedBaseUrl
  }
  return `${DEFAULT_API_ROOT}${API_PATH_SUFFIX}`
}

function probeRoot(root) {
  const url = `${normalizeBaseUrl(root)}/expert/list?pageNum=1&pageSize=1`
  return new Promise((resolve) => {
    uni.request({
      url,
      method: 'GET',
      timeout: 3000,
      success: (res) => resolve(res.statusCode === 200),
      fail: () => resolve(false)
    })
  })
}

/**
 * 解析可用后端地址：
 * 1. 用户曾在设置中保存 → 直接用保存的
 * 2. 否则先试 localhost，不通再试 192.168.1.12
 */
export async function resolveBaseUrl() {
  if (hasUserSavedBaseUrl()) {
    resolvedBaseUrl = normalizeBaseUrl(uni.getStorageSync(STORAGE_KEY))
    return resolvedBaseUrl
  }
  if (resolvedBaseUrl) {
    return resolvedBaseUrl
  }
  if (resolvingPromise) {
    return resolvingPromise
  }

  resolvingPromise = (async () => {
    const localhostOk = await probeRoot(DEFAULT_API_ROOT)
    if (localhostOk) {
      resolvedBaseUrl = normalizeBaseUrl(DEFAULT_API_ROOT)
      return resolvedBaseUrl
    }

    const fallbackOk = await probeRoot(FALLBACK_API_ROOT)
    if (fallbackOk) {
      resolvedBaseUrl = normalizeBaseUrl(FALLBACK_API_ROOT)
      return resolvedBaseUrl
    }

    resolvedBaseUrl = normalizeBaseUrl(DEFAULT_API_ROOT)
    return resolvedBaseUrl
  })()

  try {
    return await resolvingPromise
  } finally {
    resolvingPromise = null
  }
}

export function setBaseUrl(input) {
  const normalized = normalizeBaseUrl(input)
  uni.setStorageSync(STORAGE_KEY, normalized)
  resolvedBaseUrl = normalized
  resolvingPromise = null
  return normalized
}

export function resetBaseUrl() {
  uni.removeStorageSync(STORAGE_KEY)
  clearResolvedBaseUrl()
}

/** 用于设置页展示的服务器根地址（不含 /dev-api/api） */
export function getServerRootForEdit() {
  const base = getBaseUrl()
  return base.replace(/\/dev-api\/api$/, '')
}

export default {
  STORAGE_KEY,
  DEFAULT_API_ROOT,
  FALLBACK_API_ROOT,
  API_PATH_SUFFIX,
  getBaseUrl,
  resolveBaseUrl,
  hasUserSavedBaseUrl,
  setBaseUrl,
  resetBaseUrl,
  normalizeBaseUrl,
  getServerRootForEdit,
  clearResolvedBaseUrl
}
