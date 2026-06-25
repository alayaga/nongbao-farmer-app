/**
 * 专家相关API
 */

import { get } from '@/utils/request'

/**
 * 获取专家列表
 * @param {Object} params - 查询参数
 * @param {number} params.pageNum - 页码，默认1
 * @param {number} params.pageSize - 每页数量，默认10
 * @param {string} params.specialty - 专业方向筛选（可选）
 * @param {string} params.keyword - 搜索关键词（可选）
 * @returns {Promise}
 */
export function getList(params) {
  return get('/expert/list', params)
}

/**
 * 获取专家详情
 * @param {number|string} id
 */
export function getById(id) {
  return get(`/expert/${id}`)
}
