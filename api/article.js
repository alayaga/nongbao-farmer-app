import { get } from '@/utils/request'

export function getList(params) {
  return get('/article/list', params)
}

export function getById(id) {
  return get(`/article/${id}`)
}
