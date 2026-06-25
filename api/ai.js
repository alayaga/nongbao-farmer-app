/**
 * AI问答相关API
 */

import { get, post } from '@/utils/request'

/**
 * 发送AI问答请求
 * @param {string} question - 用户提问内容
 * @returns {Promise}
 */
export function chat(question) {
  return post('/ai/chat', { question })
}

/**
 * 获取对话记录列表
 * @param {Object} params - 查询参数
 * @param {number} params.pageNum - 页码，默认1
 * @param {number} params.pageSize - 每页数量，默认20
 * @returns {Promise}
 */
export function getRecords(params) {
  return get('/farmer/chat-records', params)
}
