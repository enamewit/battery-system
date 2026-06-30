import request from '@/utils/request'
import { mockAlertConfig, mockApiResponse } from './mockData'

// 是否使用模拟数据 - 设置为false以使用真实后端API
const USE_MOCK = false

export const configApi = {
  // 获取配置
  async getConfig() {
    if (USE_MOCK) {
      return mockApiResponse(mockAlertConfig)
    }
    return request.get('/config')
  },

  // 更新配置
  async updateConfig(config) {
    if (USE_MOCK) {
      Object.assign(mockAlertConfig, config)
      return mockApiResponse(mockAlertConfig)
    }
    return request.post('/config', config)
  }
}
