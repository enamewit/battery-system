// 模拟数据，用于后端服务不可用时演示

export const mockBatteryList = [
  { id: 1, packCode: 'BAT001', soc: 85, soh: 92, voltage: 380.5, current: 12.3, temperature: 25.5, alarmStatus: '正常' },
  { id: 2, packCode: 'BAT002', soc: 72, soh: 88, voltage: 375.2, current: -8.5, temperature: 28.0, alarmStatus: '正常' },
  { id: 3, packCode: 'BAT003', soc: 45, soh: 75, voltage: 360.1, current: 25.6, temperature: 32.5, alarmStatus: '健康衰减' },
  { id: 4, packCode: 'BAT004', soc: 91, soh: 95, voltage: 385.0, current: 5.2, temperature: 24.0, alarmStatus: '正常' },
  { id: 5, packCode: 'BAT005', soc: 23, soh: 65, voltage: 340.8, current: 45.3, temperature: 38.2, alarmStatus: '严重退化' }
]

export const mockAlarms = [
  { id: 1, packId: 3, packCode: 'BAT003', type: 'SOH_LOW', message: 'SOH低于阈值', severity: 'warning', status: 'active', createdAt: '2024-01-15 10:30:00' },
  { id: 2, packId: 5, packCode: 'BAT005', type: 'TEMP_HIGH', message: '温度过高', severity: 'critical', status: 'active', createdAt: '2024-01-15 09:15:00' },
  { id: 3, packId: 5, packCode: 'BAT005', type: 'SOH_CRITICAL', message: 'SOH严重退化', severity: 'critical', status: 'active', createdAt: '2024-01-15 08:45:00' }
]

export const mockAlertConfig = {
  sohThreshold: 70,
  tempThreshold: 35,
  voltageMin: 300,
  voltageMax: 420
}

export const mockSOHDistribution = {
  ranges: ['70-75', '75-80', '80-85', '85-90', '90-95', '95-100'],
  counts: [1, 0, 1, 0, 2, 1],
  minSOH: 65,
  maxSOH: 95,
  avgSOH: 83
}

export const mockHealthRadar = {
  indicators: ['容量保持率', '功率保持率', '内阻增长', '温升特性', '均衡度'],
  scores: [83, 79, 76, 81, 85]
}

// 模拟API响应
export const mockApiResponse = (data, delay = 500) => {
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve({ code: 200, data })
    }, delay)
  })
}
