<template>
  <div class="battery-detail">
    <!-- 返回按钮和标题 -->
    <el-page-header @back="goBack" content="返回">
      <template #content>
        <span class="page-title">{{ batteryInfo.packCode || '电池包详情' }}</span>
      </template>
    </el-page-header>

    <!-- 基本信息卡片区域 -->
    <el-row :gutter="20" class="card-row">
      <!-- 卡片1：健康状态 -->
      <el-col :xs="24" :sm="12" :md="6">
        <el-card shadow="hover" class="status-card">
          <div class="card-header">
            <span>健康状态</span>
            <el-tag :type="getHealthTagType(batteryInfo.healthLevel)" size="large">
              {{ batteryInfo.healthLevel || '--' }}
            </el-tag>
          </div>
          <div class="card-value">
            <span class="soh-value">{{ batteryInfo.soh?.toFixed(1) || '--' }}</span>
            <span class="unit">%</span>
          </div>
          <div class="card-sub">SOH (健康状态)</div>
          <el-progress
            :percentage="batteryInfo.soh || 0"
            :color="getSohColor(batteryInfo.soh)"
            :stroke-width="10"
          />
        </el-card>
      </el-col>

      <!-- 卡片2：电量状态 -->
      <el-col :xs="24" :sm="12" :md="6">
        <el-card shadow="hover" class="status-card">
          <div class="card-header">
            <span>电量状态</span>
            <el-icon><Battery /></el-icon>
          </div>
          <div class="card-value">
            <span class="soc-value">{{ batteryInfo.soc?.toFixed(1) || '--' }}</span>
            <span class="unit">%</span>
          </div>
          <div class="card-sub">SOC (荷电状态)</div>
          <el-progress
            :percentage="batteryInfo.soc || 0"
            :color="getSocColor(batteryInfo.soc)"
            :stroke-width="10"
          />
        </el-card>
      </el-col>

      <!-- 卡片3：电气参数 -->
      <el-col :xs="24" :sm="12" :md="6">
        <el-card shadow="hover" class="info-card">
          <div class="card-header">
            <span>电气参数</span>
            <el-icon><Lightning /></el-icon>
          </div>
          <el-descriptions :column="1" size="small">
            <el-descriptions-item label="电压">
              {{ batteryInfo.voltage?.toFixed(1) || '--' }} V
            </el-descriptions-item>
            <el-descriptions-item label="电流">
              {{ batteryInfo.current?.toFixed(1) || '--' }} A
            </el-descriptions-item>
            <el-descriptions-item label="功率">
              {{ batteryInfo.power?.toFixed(2) || '--' }} W
            </el-descriptions-item>
            <el-descriptions-item label="内阻">
              {{ batteryInfo.internalResistance?.toFixed(2) || '--' }} mΩ
            </el-descriptions-item>
          </el-descriptions>
        </el-card>
      </el-col>

      <!-- 卡片4：温度参数 -->
      <el-col :xs="24" :sm="12" :md="6">
        <el-card shadow="hover" class="info-card">
          <div class="card-header">
            <span>温度参数</span>
            <div class="realtime-control">
              <span class="realtime-label">实时更新</span>
              <el-switch v-model="realtimeUpdate" @change="toggleRealtimeUpdate" />
            </div>
          </div>
          <el-descriptions :column="1" size="small">
            <el-descriptions-item label="最高温度">
              <span :style="{ color: getTempColor(batteryInfo.tempMax) }">
                {{ batteryInfo.tempMax?.toFixed(1) || '--' }} ℃
              </span>
            </el-descriptions-item>
            <el-descriptions-item label="最低温度">
              {{ batteryInfo.tempMin?.toFixed(1) || '--' }} ℃
            </el-descriptions-item>
            <el-descriptions-item label="温差">
              {{ getDeltaTemp() }} ℃
            </el-descriptions-item>
            <el-descriptions-item label="告警状态">
              <el-tag :type="getAlarmTagType(batteryInfo.alarmStatus)" size="small">
                {{ batteryInfo.alarmStatus || '正常' }}
              </el-tag>
            </el-descriptions-item>
          </el-descriptions>
        </el-card>
      </el-col>
    </el-row>

    <!-- 单包五维健康雷达 -->
    <el-row :gutter="20" class="chart-row">
      <el-col :xs="24" :md="{ span: 12, offset: 6 }">
        <el-card shadow="hover" class="chart-card radar-card">
          <template #header>
            <div class="radar-card-header">
              <span>五维健康评估</span>
              <el-tag v-if="packRadarScore > 0" :type="packRadarHealthType" size="small">
                综合 {{ packRadarScore.toFixed(1) }} 分
              </el-tag>
            </div>
          </template>
          <div ref="radarChartRef" class="chart-container radar-chart-container"></div>
          <p class="radar-hint">基于本电池包实时监测与历史电压波动计算；第五维为电压稳定性（非车队包间均衡）</p>
        </el-card>
      </el-col>
    </el-row>

    <!-- 图表区域 -->
    <el-row :gutter="20" class="chart-row">
      <!-- SOH 衰减曲线 -->
      <el-col :span="24" :md="12">
        <el-card shadow="hover" class="chart-card">
          <template #header>
            <span>SOH 衰减趋势</span>
          </template>
          <div ref="sohChartRef" class="chart-container"></div>
          <div class="chart-footer">
            <span class="prediction-text">
              预测剩余采样点数：{{ rulPrediction }}
            </span>
            <el-button type="primary" link @click="refreshPrediction">
              重新预测
            </el-button>
          </div>
        </el-card>
      </el-col>

      <!-- SOC 变化曲线 -->
      <el-col :span="24" :md="12">
        <el-card shadow="hover" class="chart-card">
          <template #header>
            <span>SOC 变化趋势</span>
          </template>
          <div ref="socChartRef" class="chart-container"></div>
        </el-card>
      </el-col>
    </el-row>

    <!-- 功率变化曲线 -->
    <el-row class="chart-row">
      <el-col :span="24">
        <el-card shadow="hover" class="chart-card">
          <template #header>
            <span>功率变化趋势</span>
          </template>
          <div ref="powerChartRef" class="chart-container"></div>
        </el-card>
      </el-col>
    </el-row>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import * as echarts from 'echarts'
import { ElMessage } from 'element-plus'

import { batteryApi } from '@/api/battery'
import { buildRadarChartOption } from '@/utils/radarChart'

const route = useRoute()
const router = useRouter()
const batteryId = route.params.id

// 数据状态
const batteryInfo = ref({})
const historyData = ref({
  times: [],
  soh: [],
  soc: [],
  power: []
})

// 图表实例
let sohChart = null
let socChart = null
let powerChart = null
let radarChart = null

// DOM 引用
const sohChartRef = ref(null)
const socChartRef = ref(null)
const powerChartRef = ref(null)
const radarChartRef = ref(null)

const packRadarData = ref({
  indicators: ['容量保持率', '功率保持率', '内阻增长', '温升特性', '电压稳定性'],
  scores: [0, 0, 0, 0, 0]
})

const packRadarScore = computed(() => {
  const scores = packRadarData.value.scores
  if (!scores?.length) return 0
  return scores.reduce((a, b) => a + b, 0) / scores.length
})

const packRadarHealthType = computed(() => {
  const score = packRadarScore.value
  if (score >= 85) return 'success'
  if (score >= 70) return 'warning'
  return 'danger'
})

// 剩余采样点数预测值
const rulPrediction = ref('--')

// 实时更新配置
const realtimeUpdate = ref(true) // 是否开启实时更新
const updateInterval = ref(5000) // 更新间隔（毫秒）
let updateTimer = null // 定时器引用

// ==================== 辅助函数 ====================

// 获取健康等级标签类型
const getHealthTagType = (level) => {
  if (level === '优') return 'success'
  if (level === '良') return 'warning'
  if (level === '可关注') return 'danger'
  return 'info'
}

// 获取 SOH 进度条颜色
const getSohColor = (soh) => {
  if (soh < 70) return '#f56c6c'
  if (soh < 85) return '#e6a23c'
  return '#67c23a'
}

// 获取 SOC 进度条颜色
const getSocColor = (soc) => {
  if (soc < 20) return '#f56c6c'
  if (soc < 50) return '#e6a23c'
  return '#67c23a'
}

// 获取温度颜色（温度过高变红）
const getTempColor = (temp) => {
  if (!temp) return ''
  if (temp > 50) return '#f56c6c'
  if (temp > 40) return '#e6a23c'
  return '#67c23a'
}

// 获取告警标签类型
const getAlarmTagType = (status) => {
  if (status === '严重退化' || status === '热失衡风险') return 'danger'
  if (status === '健康衰减' || status === '温度异常' || status === '负载偏高') return 'warning'
  return 'success'
}

// 计算温差
const getDeltaTemp = () => {
  if (batteryInfo.value.tempMax && batteryInfo.value.tempMin) {
    return (batteryInfo.value.tempMax - batteryInfo.value.tempMin).toFixed(1)
  }
  return '--'
}

// 返回上一页
const goBack = () => {
  router.push('/')
}

// 切换实时更新
const toggleRealtimeUpdate = () => {
  if (realtimeUpdate.value) {
    startRealtimeUpdate()
  } else {
    stopRealtimeUpdate()
  }
}

// 开始实时更新
const startRealtimeUpdate = () => {
  if (updateTimer) {
    clearInterval(updateTimer)
  }

  updateTimer = setInterval(() => {
    loadBatteryDetail()
    loadHistoryData()
    loadPackRadar()
  }, updateInterval.value)
}

// 停止实时更新
const stopRealtimeUpdate = () => {
  if (updateTimer) {
    clearInterval(updateTimer)
    updateTimer = null
  }
}

// ==================== 线性回归预测 ====================

// 简单线性回归：计算斜率和截距
const linearRegression = (x, y) => {
  const n = x.length
  const xMean = x.reduce((a, b) => a + b, 0) / n
  const yMean = y.reduce((a, b) => a + b, 0) / n

  let numerator = 0
  let denominator = 0
  for (let i = 0; i < n; i++) {
    numerator += (x[i] - xMean) * (y[i] - yMean)
    denominator += Math.pow(x[i] - xMean, 2)
  }

  const slope = numerator / denominator
  const intercept = yMean - slope * xMean

  return { slope, intercept }
}

// 预测剩余采样点数（SOH 线性外推至 70% 时，相对当前序号的剩余点数）
const predictRUL = (sohData) => {
  if (!sohData || sohData.length < 3) return '数据不足'

  // x 轴：历史 SOH 的采样点序号 0, 1, 2, ...
  const x = sohData.map((_, i) => i)
  const y = sohData

  const { slope, intercept } = linearRegression(x, y)

  // 如果斜率为正（SOH 在上升），说明数据异常
  if (slope >= 0) return '趋势异常'

  // 计算 SOH 降到 70% 时的 x 值
  // y = slope * x + intercept
  // x = (70 - intercept) / slope
  const targetX = (70 - intercept) / slope

  // 当前已有的采样点数
  const currentSampleCount = sohData.length

  // 剩余采样点数
  const remaining = Math.max(0, Math.floor(targetX - currentSampleCount))

  return remaining > 0 ? `${remaining} 点` : '已低于阈值'
}

// 刷新预测
const refreshPrediction = () => {
  if (historyData.value.soh && historyData.value.soh.length > 0) {
    rulPrediction.value = predictRUL(historyData.value.soh)
  }
}

// ==================== ECharts 图表 ====================

const drawPackRadarChart = () => {
  if (!radarChartRef.value) return

  if (radarChart) {
    radarChart.dispose()
  }

  radarChart = echarts.init(radarChartRef.value)
  radarChart.setOption(
    buildRadarChartOption({
      indicators: packRadarData.value.indicators,
      series: [{
        name: batteryInfo.value.packCode || '本电池包',
        values: packRadarData.value.scores
      }]
    })
  )
}

// 根据时间范围截取数据（单位：小时）
// 30天 = 720小时，60天 = 1440小时，90天 = 2160小时
const getRangeDataByTime = (times, data, rangeDays) => {
  if (!data || data.length === 0 || !times || times.length === 0) {
    return { data: [], times: [] }
  }
  const maxHours = rangeDays * 24  // 转换为小时
  const resultData = []
  const resultTimes = []

  // 找到最后一个时间点作为基准
  const lastTime = times[times.length - 1]

  for (let i = times.length - 1; i >= 0; i--) {
    const timeDiff = lastTime - times[i]
    if (timeDiff <= maxHours) {
      resultData.unshift(data[i])
      resultTimes.unshift(times[i])
    } else {
      break
    }
  }

  return { data: resultData, times: resultTimes }
}

// 格式化时间标签
const formatTimeLabel = (hours, isPrediction = false) => {
  if (isPrediction) {
    // 预测标签显示相对于最后一个实际点的时间差
    if (hours < 24) return `+${hours}h`
    if (hours < 720) return `+${Math.floor(hours / 24)}d`
    return `+${Math.floor(hours / 24)}d`
  }
  if (hours === 0) return '0h'
  if (hours < 24) return `${hours}h`
  if (hours < 720) return `${Math.floor(hours / 24)}d`
  return `${Math.floor(hours / 24)}d`
}

// 刷新 SOH 图表
const refreshSOHChart = () => {
  if (!sohChart) return

  const times = historyData.value.times || []
  const sohData = historyData.value.soh || []

  // 计算预测线
  let predictionData = []
  let predictionLabels = []
  if (sohData.length >= 3 && times.length >= 3) {
    const x = sohData.map((_, i) => i)
    const { slope, intercept } = linearRegression(x, sohData)
    // 计算实际数据点之间的平均时间间隔（小时）
    let avgInterval = 24 * 7  // 默认间隔7天（168小时）
    if (times.length >= 2) {
      const totalDuration = times[times.length - 1] - times[0]
      avgInterval = totalDuration / (times.length - 1)
    }
    // 预测未来 20 个点
    const lastX = x.length - 1
    const lastTime = times[times.length - 1]
    for (let i = 1; i <= 20; i++) {
      const predX = lastX + i
      const predY = slope * predX + intercept
      predictionData.push(predY > 0 ? Math.min(100, predY) : 0)
      // 计算预测点相对于最后一个实际点的时间差
      const predTimeFromLast = avgInterval * i
      predictionLabels.push(formatTimeLabel(predTimeFromLast, true))
    }
  }

  // 合并实际数据和预测数据的x轴标签
  const allLabels = times.map((t, i) => {
    if (times.length > 0) {
      const relativeTime = t - times[0]
      return formatTimeLabel(relativeTime)
    }
    return `${i + 1}`
  }).concat(predictionLabels)

  const option = {
    tooltip: { trigger: 'axis', backgroundColor: 'rgba(0, 20, 40, 0.9)', borderColor: 'rgba(0, 212, 255, 0.3)', textStyle: { color: '#ffffff' } },
    legend: { data: ['实际 SOH', '预测趋势'], textStyle: { color: '#ffffff' } },
    grid: { left: '8%', right: '8%', containLabel: true },
    xAxis: {
      type: 'category',
      name: '时间',
      data: allLabels,
      axisLine: { lineStyle: { color: 'rgba(0, 212, 255, 0.3)' } },
      axisLabel: { color: 'rgba(160, 196, 232, 0.8)' },
      splitLine: { lineStyle: { color: 'rgba(0, 212, 255, 0.1)' } }
    },
    yAxis: {
      type: 'value',
      name: 'SOH (%)',
      min: 60,
      max: 100,
      axisLine: { lineStyle: { color: 'rgba(0, 212, 255, 0.3)' } },
      axisLabel: { color: 'rgba(160, 196, 232, 0.8)' },
      splitLine: { lineStyle: { color: 'rgba(0, 212, 255, 0.1)' } }
    },
    series: [
      {
        name: '实际 SOH',
        type: 'line',
        data: sohData,
        smooth: true,
        lineStyle: { color: '#00d4ff', width: 2 },
        areaStyle: { opacity: 0.1, color: '#00d4ff' },
        symbol: 'circle',
        symbolSize: 6,
        itemStyle: { color: '#00d4ff' }
      },
      {
        name: '预测趋势',
        type: 'line',
        // 前面填充null值，使预测数据与实际数据在x轴上对齐
        data: Array(sohData.length).fill(null).concat(predictionData),
        lineStyle: { color: '#ffaa00', width: 2, type: 'dashed' },
        symbol: 'none',
        smooth: false,
        itemStyle: { color: '#ffaa00' }
      }
    ]
  }

  sohChart.setOption(option)
}

// 刷新 SOC 图表
const refreshSOCChart = () => {
  if (!socChart) return

  const times = historyData.value.times || []
  const socData = historyData.value.soc || []

  const option = {
    tooltip: { trigger: 'axis', backgroundColor: 'rgba(0, 20, 40, 0.9)', borderColor: 'rgba(0, 212, 255, 0.3)', textStyle: { color: '#ffffff' } },
    grid: { left: '8%', right: '8%', containLabel: true },
    xAxis: {
      type: 'category',
      name: '时间',
      data: times.map((t, i) => {
        if (times.length > 0) {
          const relativeTime = t - times[0]
          return formatTimeLabel(relativeTime)
        }
        return `${i + 1}`
      }),
      axisLine: { lineStyle: { color: 'rgba(0, 212, 255, 0.3)' } },
      axisLabel: { color: 'rgba(160, 196, 232, 0.8)' },
      splitLine: { lineStyle: { color: 'rgba(0, 212, 255, 0.1)' } }
    },
    yAxis: {
      type: 'value',
      name: 'SOC (%)',
      min: 0,
      max: 100,
      axisLine: { lineStyle: { color: 'rgba(0, 212, 255, 0.3)' } },
      axisLabel: { color: 'rgba(160, 196, 232, 0.8)' },
      splitLine: { lineStyle: { color: 'rgba(0, 212, 255, 0.1)' } }
    },
    series: [
      {
        name: 'SOC',
        type: 'line',
        data: socData,
        smooth: true,
        lineStyle: { color: '#00ff88', width: 2 },
        areaStyle: { opacity: 0.1, color: '#00ff88' },
        symbol: 'circle',
        symbolSize: 6,
        itemStyle: { color: '#00ff88' }
      }
    ]
  }

  socChart.setOption(option)
}

// 刷新功率图表
const refreshPowerChart = () => {
  if (!powerChart) return

  const rangeResult = getRangeDataByTime(historyData.value.times, historyData.value.power, 30)  // 默认30天
  const times = rangeResult.times
  const powerData = rangeResult.data

  const option = {
    tooltip: { trigger: 'axis', backgroundColor: 'rgba(0, 20, 40, 0.9)', borderColor: 'rgba(0, 212, 255, 0.3)', textStyle: { color: '#ffffff' } },
    grid: { left: '8%', right: '8%', containLabel: true },
    xAxis: {
      type: 'category',
      name: '时间',
      data: times.map((t, i) => {
        if (times.length > 0) {
          const relativeTime = t - times[0]
          return formatTimeLabel(relativeTime)
        }
        return `${i + 1}`
      }),
      axisLine: { lineStyle: { color: 'rgba(0, 212, 255, 0.3)' } },
      axisLabel: { color: 'rgba(160, 196, 232, 0.8)' },
      splitLine: { lineStyle: { color: 'rgba(0, 212, 255, 0.1)' } }
    },
    yAxis: {
      type: 'value',
      name: '功率 (W)',
      axisLine: { lineStyle: { color: 'rgba(0, 212, 255, 0.3)' } },
      axisLabel: { color: 'rgba(160, 196, 232, 0.8)' },
      splitLine: { lineStyle: { color: 'rgba(0, 212, 255, 0.1)' } }
    },
    series: [
      {
        name: '功率',
        type: 'line',
        data: powerData,
        smooth: true,
        lineStyle: { color: '#ffaa00', width: 2 },
        areaStyle: { opacity: 0.1, color: '#ffaa00' },
        symbol: 'circle',
        symbolSize: 6,
        itemStyle: { color: '#ffaa00' }
      }
    ]
  }

  powerChart.setOption(option)
}

// 初始化所有图表
const initCharts = () => {
  if (radarChartRef.value) {
    drawPackRadarChart()
  }
  if (sohChartRef.value) {
    sohChart = echarts.init(sohChartRef.value)
    refreshSOHChart()
  }
  if (socChartRef.value) {
    socChart = echarts.init(socChartRef.value)
    refreshSOCChart()
  }
  if (powerChartRef.value) {
    powerChart = echarts.init(powerChartRef.value)
    refreshPowerChart()
  }
}

// 窗口大小改变时重新调整图表
const handleResize = () => {
  radarChart?.resize()
  sohChart?.resize()
  socChart?.resize()
  powerChart?.resize()
}

const loadPackRadar = async () => {
  try {
    const res = await batteryApi.getPackHealthRadar(batteryId)
    if (res.code === 200 && res.data) {
      packRadarData.value = res.data
      drawPackRadarChart()
    }
  } catch (error) {
    console.error('加载单包雷达数据失败:', error)
  }
}

// ==================== 数据加载 ====================

// 加载电池详情
const loadBatteryDetail = async () => {
  try {
    const res = await batteryApi.getDetail(batteryId)
    if (res.code === 200) {
      batteryInfo.value = res.data
    } else {
      ElMessage.error(res.message || '获取电池详情失败')
    }
  } catch (error) {
    console.error('加载电池详情失败:', error)
    ElMessage.error('加载电池详情失败，请检查网络连接')
  }
}

// 加载历史曲线数据
const loadHistoryData = async () => {
  try {
    const res = await batteryApi.getHistory(batteryId, 90)
    if (res.code === 200) {
      historyData.value = res.data
      // 刷新所有图表
      refreshSOHChart()
      refreshSOCChart()
      refreshPowerChart()
      // 计算预测值
      refreshPrediction()
    } else {
      ElMessage.error(res.message || '获取历史数据失败')
    }
  } catch (error) {
    console.error('加载历史数据失败:', error)
    ElMessage.error('加载历史数据失败，请检查网络连接')
  }
}

// ==================== 生命周期 ====================

onMounted(() => {
  loadBatteryDetail()
  loadHistoryData()
  loadPackRadar()
  setTimeout(() => {
    initCharts()
  }, 100)
  window.addEventListener('resize', handleResize)

  // 启动实时更新
  if (realtimeUpdate.value) {
    startRealtimeUpdate()
  }
})

onUnmounted(() => {
  window.removeEventListener('resize', handleResize)
  radarChart?.dispose()
  sohChart?.dispose()
  socChart?.dispose()
  powerChart?.dispose()

  // 停止实时更新
  stopRealtimeUpdate()
})

</script>

<style scoped>
.battery-detail {
  padding: 20px;
  background: transparent;
  min-height: 100vh;
}

.page-title {
  font-size: 18px;
  font-weight: bold;
  margin-left: 12px;
  color: var(--text-color);
}

.card-row {
  margin-top: 20px;
}

.chart-row {
  margin-top: 20px;
}

.radar-card-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}

.radar-chart-container {
  height: 320px;
}

.radar-hint {
  margin: 8px 0 0;
  font-size: 12px;
  color: rgba(160, 196, 232, 0.75);
  line-height: 1.6;
  text-align: center;
}

.status-card,
.info-card,
.chart-card {
  height: 100%;
  background: var(--card-bg);
  border: 1px solid rgba(0, 212, 255, 0.2);
  transition: transform 0.3s;
}

.status-card:hover,
.info-card:hover,
.chart-card:hover {
  transform: translateY(-2px);
  border-color: rgba(0, 212, 255, 0.4);
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
  font-size: 14px;
  color: rgba(255, 255, 255, 0.85);
}

.realtime-control {
  display: flex;
  align-items: center;
  gap: 8px;
}

.realtime-label {
  font-size: 12px;
  color: rgba(160, 196, 232, 0.7);
}

.card-value {
  text-align: center;
  margin: 16px 0 8px;
}

.soh-value,
.soc-value {
  font-size: 36px;
  font-weight: bold;
}

.soh-value {
  color: #00d4ff;
}

.soc-value {
  color: #00ff88;
}

.unit {
  font-size: 16px;
  color: rgba(160, 196, 232, 0.7);
  margin-left: 4px;
}

.card-sub {
  text-align: center;
  font-size: 12px;
  color: rgba(160, 196, 232, 0.7);
  margin-bottom: 12px;
}

.chart-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.chart-container {
  height: 320px;
  width: 100%;
}

.chart-footer {
  margin-top: 12px;
  padding-top: 12px;
  border-top: 1px solid rgba(0, 212, 255, 0.2);
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.prediction-text {
  font-size: 14px;
  color: #ffaa00;
}

:deep(.el-descriptions__label) {
  width: 70px;
  color: #00d4ff !important;
  background-color: transparent !important;
}

:deep(.el-descriptions__content) {
  color: #ffffff !important;
  background-color: transparent !important;
}

:deep(.el-descriptions__cell) {
  border-color: rgba(0, 212, 255, 0.1) !important;
  background-color: transparent !important;
}

:deep(.el-descriptions) {
  color: #ffffff !important;
}

:deep(.el-descriptions__body) {
  background-color: transparent !important;
}

:deep(.el-descriptions-table) {
  background-color: transparent !important;
}

:deep(.el-descriptions-table tbody tr) {
  background-color: transparent !important;
}

:deep(.el-descriptions-table tbody tr td) {
  background-color: transparent !important;
}

:deep(.el-progress__text) {
  font-size: 12px !important;
  color: #ffffff !important;
}

:deep(.el-page-header__content) {
  color: #00d4ff !important;
}

:deep(.el-page-header__title) {
  color: rgba(160, 196, 232, 0.8) !important;
}

:deep(.el-page-header__left) {
  color: rgba(160, 196, 232, 0.8) !important;
}

:deep(.el-page-header__left:hover) {
  color: #00d4ff !important;
}
</style>
