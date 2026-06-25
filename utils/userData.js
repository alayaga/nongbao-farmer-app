/**
 * 收藏与浏览历史（按用户本地持久化）
 */

const FAVORITES_KEY_PREFIX = 'farmer_favorites'
const HISTORY_KEY_PREFIX = 'farmer_browse_history'
const MAX_HISTORY = 50

function getUserSuffix() {
  try {
    const info = JSON.parse(uni.getStorageSync('userInfo') || 'null')
    if (info?.id) return String(info.id)
    if (info?.phone) return String(info.phone)
  } catch (e) {
    // ignore
  }
  return 'guest'
}

function storageKey(prefix) {
  return `${prefix}_${getUserSuffix()}`
}

function readList(prefix) {
  try {
    const raw = uni.getStorageSync(storageKey(prefix))
    return raw ? JSON.parse(raw) : []
  } catch (e) {
    return []
  }
}

function writeList(prefix, list) {
  uni.setStorageSync(storageKey(prefix), JSON.stringify(list))
}

function buildItem(type, payload) {
  return {
    type,
    id: String(payload.id),
    title: payload.title || '',
    subtitle: payload.subtitle || '',
    extra: payload.extra || '',
    timestamp: Date.now()
  }
}

function sameItem(a, type, id) {
  return a.type === type && String(a.id) === String(id)
}

export function getFavorites(type) {
  const list = readList(FAVORITES_KEY_PREFIX)
  return type ? list.filter((item) => item.type === type) : list
}

export function isFavorite(type, id) {
  return getFavorites().some((item) => sameItem(item, type, id))
}

export function toggleFavorite(type, payload) {
  const list = getFavorites()
  const index = list.findIndex((item) => sameItem(item, type, payload.id))
  if (index >= 0) {
    list.splice(index, 1)
    writeList(FAVORITES_KEY_PREFIX, list)
    return false
  }
  list.unshift(buildItem(type, payload))
  writeList(FAVORITES_KEY_PREFIX, list)
  return true
}

export function removeFavorite(type, id) {
  const list = getFavorites().filter((item) => !sameItem(item, type, id))
  writeList(FAVORITES_KEY_PREFIX, list)
}

export function addBrowseHistory(type, payload) {
  if (!payload?.id) return
  const item = buildItem(type, payload)
  let list = readList(HISTORY_KEY_PREFIX).filter((row) => !sameItem(row, type, payload.id))
  list.unshift(item)
  if (list.length > MAX_HISTORY) {
    list = list.slice(0, MAX_HISTORY)
  }
  writeList(HISTORY_KEY_PREFIX, list)
}

export function getBrowseHistory(type) {
  const list = readList(HISTORY_KEY_PREFIX)
  return type ? list.filter((item) => item.type === type) : list
}

export function clearBrowseHistory() {
  writeList(HISTORY_KEY_PREFIX, [])
}

export function removeBrowseHistory(type, id) {
  const list = getBrowseHistory().filter((item) => !sameItem(item, type, id))
  writeList(HISTORY_KEY_PREFIX, list)
}

export function formatRelativeTime(timestamp) {
  if (!timestamp) return ''
  const diff = Date.now() - timestamp
  const minute = 60 * 1000
  const hour = 60 * minute
  const day = 24 * hour
  if (diff < minute) return '刚刚'
  if (diff < hour) return `${Math.floor(diff / minute)}分钟前`
  if (diff < day) return `${Math.floor(diff / hour)}小时前`
  if (diff < day * 7) return `${Math.floor(diff / day)}天前`
  const date = new Date(timestamp)
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`
}
