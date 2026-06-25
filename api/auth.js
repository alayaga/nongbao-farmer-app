/**
 * 认证相关API
 */

import { get, post } from '@/utils/request'

/**
 * 农户登录（支持手机号作为用户名）
 * @param {Object} data - { phone, password } 或 { username, password }
 */
export function login(data) {
  const payload = {
    username: data.username || data.phone,
    password: data.password
  }
  return post('/farmer/login', payload)
}

/**
 * 农户注册
 * @param {Object} data - { phone, password, realName }
 */
export function register(data) {
  const payload = {
    username: data.phone,
    phone: data.phone,
    password: data.password,
    realName: data.realName
  }
  return post('/farmer/register', payload)
}

/**
 * 获取当前用户信息
 * @returns {Promise}
 */
export function getInfo() {
  return get('/farmer/info')
}
