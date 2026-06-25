/**
 * 政策相关API
 */

import { get } from '@/utils/request'

/**
 * 获取政策列表
 * @param {Object} params - 查询参数
 * @param {number} params.pageNum - 页码，默认1
 * @param {number} params.pageSize - 每页数量，默认10
 * @param {string} params.type - 政策类型筛选（可选）：补贴、信贷
 * @param {string} params.keyword - 搜索关键词（可选）
 * @returns {Promise}
 */
export function getList(params) {
  const query = { ...params }
  if (query.type !== undefined) {
    query.policyType = query.type
    delete query.type
  }
  return get('/policy/list', query)
}

/**
 * 获取政策详情
 * @param {number|string} id - 政策ID
 * @returns {Promise}
 */
export function getById(id) {
  return get(`/policy/${id}`)
}
