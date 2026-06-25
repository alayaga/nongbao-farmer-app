/**
 * 用户状态管理
 * 使用Pinia管理用户登录状态、用户信息等
 */

import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { login as loginApi, register as registerApi, getInfo } from '@/api/auth'

export const useUserStore = defineStore('user', () => {
  const token = ref(uni.getStorageSync('token') || '')
  const userInfo = ref(JSON.parse(uni.getStorageSync('userInfo') || 'null'))

  const isLoggedIn = computed(() => !!token.value)

  const userName = computed(() => {
    return userInfo.value?.realName || userInfo.value?.phone || '未登录'
  })

  const userPhone = computed(() => {
    return userInfo.value?.phone || ''
  })

  /**
   * 登录
   * @param {Object} loginData - { phone, password }
   * @returns {Promise}
   */
  async function login(loginData) {
    try {
    const res = await loginApi(loginData)
    const data = res.data || {}
    token.value = data.token || res.token
    uni.setStorageSync('token', token.value)
    if (data.user) {
      userInfo.value = data.user
      uni.setStorageSync('userInfo', JSON.stringify(userInfo.value))
    } else {
      await fetchUserInfo()
    }
      return res
    } catch (error) {
      throw error
    }
  }

  /**
   * 注册
   * @param {Object} registerData - { phone, password, realName }
   * @returns {Promise}
   */
  async function register(registerData) {
    try {
      const res = await registerApi(registerData)
      return res
    } catch (error) {
      throw error
    }
  }

  /**
   * 获取用户信息
   * @returns {Promise}
   */
  async function fetchUserInfo() {
    try {
      const res = await getInfo()
      userInfo.value = res.data || res
      uni.setStorageSync('userInfo', JSON.stringify(userInfo.value))
      return res
    } catch (error) {
      console.error('获取用户信息失败:', error)
      throw error
    }
  }

  /**
   * 退出登录
   */
  function logout() {
    token.value = ''
    userInfo.value = null
    uni.removeStorageSync('token')
    uni.removeStorageSync('userInfo')
    uni.showToast({
      title: '已退出登录',
      icon: 'success',
      duration: 1500
    })
  }

  /**
   * 检查登录状态
   * @returns {boolean}
   */
  function checkLogin() {
    if (!isLoggedIn.value) {
      uni.showModal({
        title: '提示',
        content: '请先登录后再操作',
        confirmText: '去登录',
        success: (res) => {
          if (res.confirm) {
            uni.navigateTo({
              url: '/pages/login/index'
            })
          }
        }
      })
      return false
    }
    return true
  }

  return {
    token,
    userInfo,
    isLoggedIn,
    userName,
    userPhone,
    login,
    register,
    fetchUserInfo,
    logout,
    checkLogin
  }
})
