import request from '@/utils/request'
import { mockAlarms, mockApiResponse } from './mockData'

// 是否使用模拟数据 - 设置为false以使用真实后端API
const USE_MOCK = false

export const alarmApi = {
  // 获取告警列表
  async getList(level = null, limit = 100) {
    if (USE_MOCK) {
      let alarms = mockAlarms
      if (level) {
        alarms = alarms.filter(a => a.severity === level)
      }
      return mockApiResponse(alarms.slice(0, limit))
    }
    return request.get('/alarms', {
      params: { level, limit }
    })
  },

  // 清空告警
  async clear() {
    if (USE_MOCK) {
      mockAlarms.length = 0
      return mockApiResponse(true)
    }
    return request.delete('/alarms')
  }
}
