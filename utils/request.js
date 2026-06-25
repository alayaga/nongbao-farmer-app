import { getBaseUrl, resolveBaseUrl } from '@/config/index.js'

const LOGIN_PATH = '/pages/login/index'

function redirectToLogin(message) {
  uni.removeStorageSync('token')
  uni.removeStorageSync('userInfo')
  uni.showToast({
    title: message || '登录已过期，请重新登录',
    icon: 'none',
    duration: 2000
  })
  setTimeout(() => {
    const pages = getCurrentPages()
    const current = pages[pages.length - 1]
    const route = current?.route ? `/${current.route}` : ''
    if (route === LOGIN_PATH) return
    uni.redirectTo({ url: LOGIN_PATH })
  }, 1500)
}

function handleAuthFailure(body, statusCode) {
  const message = body?.msg || (statusCode === 403 ? '无权访问该资源' : '登录已过期，请重新登录')
  redirectToLogin(message)
  return Promise.reject(body || { code: statusCode, msg: message })
}

export const request = (options) => {
  return resolveBaseUrl().then(() => new Promise((resolve, reject) => {
    const token = uni.getStorageSync('token')
    const url = getBaseUrl() + options.url
    const header = {
      'Content-Type': 'application/json',
      ...options.header
    }

    if (token) {
      header['Authorization'] = `Bearer ${token}`
    }

    uni.request({
      url: url,
      method: options.method || 'GET',
      data: options.data,
      header: header,
      timeout: 30000,
      success: (res) => {
        const body = res.data || {}

        if (res.statusCode === 401) {
          handleAuthFailure(body, 401).catch(reject)
          return
        }
        if (res.statusCode === 403) {
          uni.showToast({
            title: body.msg || '无权访问该资源',
            icon: 'none',
            duration: 2000
          })
          reject(body)
          return
        }

        if (res.statusCode === 200) {
          if (body.code === 200) {
            resolve(body)
          } else if (body.code === 401) {
            handleAuthFailure(body, 401).catch(reject)
          } else {
            uni.showToast({
              title: body.msg || '请求失败',
              icon: 'none',
              duration: 2000
            })
            reject(body)
          }
        } else {
          uni.showToast({
            title: `请求错误(${res.statusCode})`,
            icon: 'none',
            duration: 2000
          })
          reject(body)
        }
      },
      fail: (err) => {
        console.error('请求失败:', err)
        uni.showToast({
          title: '网络连接失败，请检查网络',
          icon: 'none',
          duration: 2000
        })
        reject(err)
      }
    })
  }))
}

export const get = (url, data) => {
  return request({ url, method: 'GET', data })
}

export const post = (url, data) => {
  return request({ url, method: 'POST', data })
}

export const put = (url, data) => {
  return request({ url, method: 'PUT', data })
}

export const del = (url, data) => {
  return request({ url, method: 'DELETE', data })
}
