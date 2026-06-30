import request from '@/utils/request'
import { mockBatteryList, mockSOHDistribution, mockHealthRadar, mockApiResponse } from './mockData'

// 是否使用模拟数据 - 设置为false以使用真实后端API
const USE_MOCK = false

export const batteryApi = {
  // 获取电池包列表
  async getList() {
    if (USE_MOCK) {
      return mockApiResponse(mockBatteryList)
    }
    return request.get('/batteries')
  },

  // 获取电池包详情
  async getDetail(id) {
    if (USE_MOCK) {
      const battery = mockBatteryList.find(b => b.id === id)
      return mockApiResponse(battery || mockBatteryList[0])
    }
    return request.get(`/batteries/${id}`)
  },

  // 获取实时数据
  async getRealtime(id) {
    if (USE_MOCK) {
      const battery = mockBatteryList.find(b => b.id === id)
      return mockApiResponse(battery || mockBatteryList[0])
    }
    return request.get(`/batteries/${id}/realtime`)
  },

  // 获取历史曲线
  async getHistory(id, points = 60) {
    if (USE_MOCK) {
      // 生成模拟历史数据
      const times = []
      const socList = []
      const sohList = []
      const powerList = []

      for (let i = points - 1; i >= 0; i--) {
        times.push(i * 15)
        socList.push(30 + Math.random() * 60)
        sohList.push(80 + Math.random() * 15)
        powerList.push(-20 + Math.random() * 80)
      }

      return mockApiResponse({ times, soc: socList, soh: sohList, power: powerList })
    }
    return request.get(`/batteries/${id}/history`, {
      params: { points }
    })
  },

  // 获取 SOH 分布统计
  async getSOHDistribution() {
    if (USE_MOCK) {
      return mockApiResponse(mockSOHDistribution)
    }
    return request.get('/batteries/statistics/soh')
  },

  // 获取车队健康雷达数据
  async getHealthRadar() {
    if (USE_MOCK) {
      return mockApiResponse(mockHealthRadar)
    }
    return request.get('/batteries/statistics/health')
  },

  // 获取单包五维健康雷达数据
  async getPackHealthRadar(id) {
    if (USE_MOCK) {
      return mockApiResponse(mockHealthRadar)
    }
    return request.get(`/batteries/${id}/health-radar`)
  },

  // 创建电池包
  async create(data) {
    if (USE_MOCK) {
      const newBattery = {
        id: mockBatteryList.length + 1,
        ...data,
        voltage: data.voltage || 380.0,
        current: data.current || 0.0,
        temperature: data.temperature || 25.0
      }
      mockBatteryList.push(newBattery)
      return mockApiResponse(newBattery)
    }
    return request.post('/batteries', data)
  },

  // 更新电池包
  async update(id, data) {
    if (USE_MOCK) {
      const index = mockBatteryList.findIndex(b => b.id === id)
      if (index !== -1) {
        mockBatteryList[index] = { ...mockBatteryList[index], ...data }
        return mockApiResponse(mockBatteryList[index])
      }
      return mockApiResponse(data)
    }
    return request.put(`/batteries/${id}`, data)
  },

  // 删除电池包
  async delete(id) {
    if (USE_MOCK) {
      const index = mockBatteryList.findIndex(b => b.id === id)
      if (index !== -1) {
        mockBatteryList.splice(index, 1)
      }
      return mockApiResponse(true)
    }
    return request.delete(`/batteries/${id}`)
  }
}
