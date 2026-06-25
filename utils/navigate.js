/**
 * 页面跳转：tabBar 页用 switchTab，其余用 navigateTo
 */

const TAB_PAGES = new Set([
  '/pages/index/index',
  '/pages/knowledge/index',
  '/pages/ai/index',
  '/pages/mine/index'
])

export function openPage(url) {
  if (TAB_PAGES.has(url)) {
    uni.switchTab({ url })
    return
  }
  uni.navigateTo({ url })
}

export function openDetail(basePath, id) {
  if (!id) return
  uni.navigateTo({ url: `${basePath}?id=${id}` })
}
