<template>
  <div class="dashboard">
    <!-- 实时更新控制 -->
    <div class="realtime-control-bar">
      <div class="realtime-control">
        <span class="realtime-label">实时更新</span>
        <el-switch v-model="realtimeUpdate" @change="toggleRealtimeUpdate" />
      </div>
      <div class="update-interval">
        <span class="interval-label">更新间隔</span>
        <el-select v-model="updateInterval" size="small" @change="restartRealtimeUpdate">
          <el-option label="5秒" :value="5000" />
          <el-option label="10秒" :value="10000" />
          <el-option label="30秒" :value="30000" />
          <el-option label="1分钟" :value="60000" />
        </el-select>
      </div>
    </div>

    <!-- 概览卡片 -->
    <el-row :gutter="20">
      <el-col :xs="12" :sm="12" :md="6" v-for="(card, index) in cards" :key="card.title">
        <el-card shadow="hover" class="card" :class="`card-${index}`">
          <el-icon class="card-icon">
  <component :is="getCardIcon(index)" />
</el-icon>
          <div class="card-title">{{ card.title }}</div>
          <div class="card-value">{{ card.value }}</div>
          <div class="card-trend">{{ card.trend }}</div>
        </el-card>
      </el-col>
    </el-row>

    <!-- SOH 分布图 + 雷达图 两列布局 -->
    <el-row :gutter="20" style="margin-top: 20px">
      <!-- 左侧：SOH 分布柱状图 -->
      <el-col :xs="24" :md="12">
        <el-card shadow="hover" class="chart-card">
          <template #header>
            <div class="chart-header">
              <div class="chart-title">
                <el-icon class="chart-icon"><Histogram /></el-icon>
                <span>车队 SOH 分布</span>
              </div>
              <el-tag type="info" size="small" effect="plain">
                最小值: {{ sohDistribution.minSOH?.toFixed(1) || '--' }}% /
                最大值: {{ sohDistribution.maxSOH?.toFixed(1) || '--' }}% /
                平均值: {{ sohDistribution.avgSOH?.toFixed(1) || '--' }}%
              </el-tag>
            </div>
          </template>
          <div ref="sohChartRef" class="chart-container"></div>
          <div class="chart-footer">
            <div class="legend-item">
              <span class="legend-color healthy-color"></span>
              <span>健康区间 (≥85%)</span>
            </div>
            <div class="legend-item">
              <span class="legend-color warning-color"></span>
              <span>预警区间 (70%-85%)</span>
            </div>
            <div class="legend-item">
              <span class="legend-color danger-color"></span>
              <span>危险区间 (&lt;70%)</span>
            </div>
          </div>
        </el-card>
      </el-col>

      <!-- 右侧：健康雷达图 -->
      <el-col :xs="24" :md="12">
        <el-card shadow="hover" class="chart-card">
          <template #header>
            <div class="chart-header">
              <div class="chart-title">
                <el-icon class="chart-icon"><Monitor /></el-icon>
                <span>多维健康评估雷达图</span>
              </div>
              <el-tag :type="overallHealthType" size="small" effect="plain">
                综合评分: {{ overallScore?.toFixed(1) || '--' }}
              </el-tag>
            </div>
          </template>
          <div ref="radarChartRef" class="chart-container"></div>
          <div class="chart-footer">
            <div class="radar-legend">
              <span v-for="(indicator, index) in radarData.indicators" :key="index" class="radar-legend-item">
                {{ indicator }}
              </span>
            </div>
          </div>
        </el-card>
      </el-col>
    </el-row>

    <!-- 电池包列表 -->
    <el-row :gutter="20" style="margin-top: 20px">
      <el-col :span="24">
        <el-card class="table-card">
          <template #header>
            <div class="table-header">
              <el-icon class="table-icon"><Grid /></el-icon>
              <span>电池包列表</span>
              <el-badge :value="batteryList.length" :max="999" class="table-badge" />
            </div>
          </template>
          <el-table
            :data="batteryList"
            style="width: 100%"
            :row-class-name="tableRowClassName"
            stripe
            border
          >
            <el-table-column prop="packCode" label="电池包编号" width="180" />
            <el-table-column prop="soc" label="SOC (%)" width="200">
              <template #default="{ row }">
                <el-progress
                  :percentage="row.soc"
                  :color="getSocColor(row.soc)"
                  :stroke-width="8"
                  :show-text="false"
                  class="progress-bar"
                />
                <span class="progress-text">{{ row.soc }}%</span>
              </template>
            </el-table-column>
            <el-table-column prop="soh" label="SOH (%)" width="200">
              <template #default="{ row }">
                <el-progress
                  :percentage="row.soh"
                  :color="getSohColor(row.soh)"
                  :stroke-width="8"
                  :show-text="false"
                  class="progress-bar"
                />
                <span class="progress-text">{{ row.soh }}%</span>
              </template>
            </el-table-column>
            <el-table-column prop="alarmStatus" label="状态" width="150">
              <template #default="{ row }">
                <el-tag :type="getStatusType(row.alarmStatus)" effect="light" class="status-tag">
                  {{ row.alarmStatus }}
                </el-tag>
              </template>
            </el-table-column>
            <el-table-column label="操作">
              <template #default="{ row }">
                <el-button
                  type="primary"
                  link
                  @click="viewDetail(row.id)"
                  class="detail-button"
                >
                  <el-icon><View /></el-icon>
                  查看详情
                </el-button>
              </template>
            </el-table-column>
          </el-table>
        </el-card>
      </el-col>
    </el-row>
  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted, computed } from 'vue'
import { useRouter } from 'vue-router'
import * as echarts from 'echarts'
import { batteryApi } from '@/api/battery'
import { alarmApi } from '@/api/alarm'
import { Histogram, Monitor, Grid, View, Warning, CircleCheck, TrendCharts, Collection } from '@element-plus/icons-vue'

const router = useRouter()
const batteryList = ref([])
const sohDistribution = ref({ ranges: [], counts: [], minSOH: 0, maxSOH: 0, avgSOH: 0 })
const radarData = ref({ indicators: [], scores: [] })

// 实时更新配置
const realtimeUpdate = ref(false) // 是否开启实时更新
const updateInterval = ref(10000) // 更新间隔（毫秒）
let updateTimer = null // 定时器引用

// 图表实例
let sohChart = null
let radarChart = null
const sohChartRef = ref(null)
const radarChartRef = ref(null)

// 计算综合评分（雷达图各维度得分的平均值）
const overallScore = computed(() => {
  if (!radarData.value.scores || radarData.value.scores.length === 0) return 0
  const sum = radarData.value.scores.reduce((a, b) => a + b, 0)
  return sum / radarData.value.scores.length
})

// 综合评分标签类型
const overallHealthType = computed(() => {
  const score = overallScore.value
  if (score >= 85) return 'success'
  if (score >= 70) return 'warning'
  return 'danger'
})

// 概览卡片数据
const cards = ref([
  { title: '在线电池包', value: '0', trend: '健康占比 --%' },
  { title: '平均 SOH', value: '0%', trend: '低于标称 --%' },
  { title: '告警数量', value: '0', trend: '24 小时内 -- 条' },
  { title: '健康电池包', value: '0', trend: '占比 --%' }
])

// 获取卡片图标
const getCardIcon = (index) => {
  const iconNames = ['Collection', 'TrendCharts', 'Warning', 'CircleCheck']
  return iconNames[index] || 'Collection'
}

// 表格行样式
const tableRowClassName = ({ row, rowIndex }) => {
  if (row.alarmStatus === '严重退化') return 'row-danger'
  if (row.alarmStatus === '健康衰减' || row.alarmStatus === '温度异常') return 'row-warning'
  return 'row-normal'
}

// 获取 SOC 进度条颜色
const getSocColor = (soc) => {
  if (soc < 20) return '#f56c6c'
  if (soc < 50) return '#e6a23c'
  return '#67c23a'
}

// 获取 SOH 进度条颜色
const getSohColor = (soh) => {
  if (soh < 70) return '#f56c6c'
  if (soh < 85) return '#e6a23c'
  return '#67c23a'
}

// 获取状态标签类型
const getStatusType = (status) => {
  if (status === '严重退化') return 'danger'
  if (status === '健康衰减' || status === '温度异常') return 'warning'
  return 'success'
}

// 查看详情跳转
const viewDetail = (id) => {
  router.push(`/battery/${id}`)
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
    loadBatteryList()
    loadRecentAlarmCount()
    loadSOHDistribution()
    loadRadarData()
  }, updateInterval.value)
}

// 停止实时更新
const stopRealtimeUpdate = () => {
  if (updateTimer) {
    clearInterval(updateTimer)
    updateTimer = null
  }
}

// 重启实时更新（用于更新间隔改变时）
const restartRealtimeUpdate = () => {
  if (realtimeUpdate.value) {
    startRealtimeUpdate()
  }
}

const getSohRangeBarColor = (range) => {
  if (!range) return '#00d4ff'
  if (range.startsWith('<')) return '#ff4444'
  const start = parseInt(range.split('-')[0], 10)
  if (Number.isNaN(start) || start < 70) return '#ff4444'
  if (start < 85) return '#ffaa00'
  return '#00ff88'
}

// 绘制 SOH 分布柱状图
const drawSOHChart = () => {
  if (!sohChartRef.value) return

  if (sohChart) {
    sohChart.dispose()
  }

  sohChart = echarts.init(sohChartRef.value)

  const option = {
    tooltip: {
      trigger: 'axis',
      axisPointer: { type: 'shadow' },
      formatter: function(params) {
        return `${params[0].axisValue}<br/>电池数量: ${params[0].value} 个`
      },
      backgroundColor: 'rgba(0, 20, 40, 0.9)',
      borderColor: '#00d4ff',
      borderWidth: 1,
      textStyle: {
        color: '#ffffff'
      },
      extraCssText: 'box-shadow: 0 0 20px rgba(0, 212, 255, 0.3);'
    },
    grid: {
      left: '8%',
      right: '5%',
      bottom: '8%',
      containLabel: true
    },
    xAxis: {
      type: 'category',
      data: sohDistribution.value.ranges || [],
      name: 'SOH 区间 (%)',
      axisLabel: {
        rotate: 0,
        fontSize: 11,
        color: '#a0c4e8'
      },
      axisLine: {
        lineStyle: {
          color: 'rgba(0, 212, 255, 0.3)'
        }
      },
      nameTextStyle: {
        color: '#a0c4e8'
      }
    },
    yAxis: {
      type: 'value',
      name: '电池数量 (个)',
      minInterval: 1,
      axisLabel: {
        color: '#a0c4e8'
      },
      axisLine: {
        lineStyle: {
          color: 'rgba(0, 212, 255, 0.3)'
        }
      },
      splitLine: {
        lineStyle: {
          color: 'rgba(0, 212, 255, 0.1)'
        }
      },
      nameTextStyle: {
        color: '#a0c4e8'
      }
    },
    series: [
      {
        name: '电池数量',
        type: 'bar',
        data: sohDistribution.value.counts || [],
        itemStyle: {
          borderRadius: [4, 4, 0, 0],
          color: function(params) {
            const color = getSohRangeBarColor(sohDistribution.value.ranges[params.dataIndex])
            return {
              type: 'linear',
              x: 0,
              y: 0,
              x2: 0,
              y2: 1,
              colorStops: [
                { offset: 0, color: color },
                { offset: 1, color: color + '40' }
              ]
            }
          },
          shadowColor: function(params) {
            return getSohRangeBarColor(sohDistribution.value.ranges[params.dataIndex])
          },
          shadowBlur: 10
        },
        barWidth: '60%',
        label: {
          show: true,
          position: 'top',
          formatter: '{c} 个',
          color: '#00d4ff',
          fontSize: 11,
          textShadowBlur: 10,
          textShadowColor: '#00d4ff'
        },
        animationDelay: function(idx) {
          return idx * 100
        }
      }
    ],
    animationEasing: 'elasticOut',
    animationDelayUpdate: function(idx) {
      return idx * 5
    }
  }

  sohChart.setOption(option)
}

// 绘制雷达图
const drawRadarChart = () => {
  if (!radarChartRef.value) return

  if (radarChart) {
    radarChart.dispose()
  }

  radarChart = echarts.init(radarChartRef.value)

  const option = {
    tooltip: {
      trigger: 'item',
      formatter: function(params) {
        let result = `${params.name}<br/>`
        const indicators = radarData.value.indicators
        const values = params.value
        for (let i = 0; i < indicators.length && i < values.length; i++) {
          result += `${indicators[i]}: ${values[i].toFixed(1)} 分<br/>`
        }
        return result
      },
      backgroundColor: 'rgba(0, 20, 40, 0.9)',
      borderColor: '#00d4ff',
      borderWidth: 1,
      textStyle: {
        color: '#ffffff'
      },
      extraCssText: 'box-shadow: 0 0 20px rgba(0, 212, 255, 0.3);'
    },
    radar: {
      indicator: radarData.value.indicators.map(name => ({
        name: name,
        max: 100,
        min: 0
      })),
      shape: 'circle',
      center: ['50%', '50%'],
      radius: '65%',
      name: {
        textStyle: {
          color: '#a0c4e8',
          fontSize: 11,
          borderRadius: 3,
          padding: [3, 5]
        }
      },
      splitArea: {
        areaStyle: {
          color: ['rgba(0, 212, 255, 0.08)', 'rgba(0, 212, 255, 0.03)']
        }
      },
      axisLine: {
        lineStyle: {
          color: 'rgba(0, 212, 255, 0.3)'
        }
      },
      splitLine: {
        lineStyle: {
          color: 'rgba(0, 212, 255, 0.2)'
        }
      }
    },
    series: [
      {
        name: '健康评估',
        type: 'radar',
        data: [
          {
            value: radarData.value.scores,
            name: '当前车队',
            areaStyle: {
              color: {
                type: 'radial',
                x: 0.5,
                y: 0.5,
                r: 0.5,
                colorStops: [
                  { offset: 0, color: 'rgba(0, 255, 136, 0.4)' },
                  { offset: 1, color: 'rgba(0, 212, 255, 0.2)' }
                ]
              }
            },
            lineStyle: {
              color: '#00d4ff',
              width: 2,
              shadowColor: '#00d4ff',
              shadowBlur: 10
            },
            itemStyle: {
              color: '#00d4ff',
              shadowColor: '#00d4ff',
              shadowBlur: 8
            }
          }
        ]
      }
    ],
    animationEasing: 'elasticOut'
  }

  radarChart.setOption(option)
}

// 标称 SOH（100% 为出厂标称容量保持率）
const NOMINAL_SOH = 100

// 统计近 24 小时内的告警条数
const countAlarmsInLast24Hours = (alarms) => {
  const cutoff = Date.now() - 24 * 60 * 60 * 1000
  return (alarms || []).filter((alarm) => {
    if (!alarm.createdAt) return false
    return new Date(alarm.createdAt).getTime() >= cutoff
  }).length
}

// 更新概览卡片副标题（除 24 小时告警外）
const updateCardTrends = (total, avgSOH, healthyCount) => {
  if (total > 0) {
    const healthyRatio = ((healthyCount / total) * 100).toFixed(0)
    const belowNominal = Math.max(0, NOMINAL_SOH - avgSOH).toFixed(1)
    cards.value[0].trend = `健康占比 ${healthyRatio}%`
    cards.value[1].trend = `低于标称 ${belowNominal}%`
    cards.value[3].trend = `占比 ${healthyRatio}%`
  } else {
    cards.value[0].trend = '健康占比 0%'
    cards.value[1].trend = '低于标称 0%'
    cards.value[3].trend = '占比 0%'
  }
}

// 加载近 24 小时告警条数
const loadRecentAlarmCount = async () => {
  try {
    const res = await alarmApi.getList(null, 500)
    if (res.code === 200) {
      const count = countAlarmsInLast24Hours(res.data)
      cards.value[2].trend = `24 小时内 ${count} 条`
    }
  } catch (error) {
    console.error('加载告警统计失败:', error)
  }
}

// 加载 SOH 分布数据
const loadSOHDistribution = async () => {
  try {
    const res = await batteryApi.getSOHDistribution()
    if (res.code === 200) {
      sohDistribution.value = res.data
      drawSOHChart()
    }
  } catch (error) {
    console.error('加载 SOH 分布失败:', error)
  }
}

// 加载雷达图数据
const loadRadarData = async () => {
  try {
    const res = await batteryApi.getHealthRadar()
    if (res.code === 200) {
      radarData.value = res.data
      console.log('雷达图数据:', radarData.value)
      console.log('指标数量:', radarData.value.indicators?.length)
      console.log('分数数量:', radarData.value.scores?.length)
      console.log('分数值:', radarData.value.scores)
      drawRadarChart()
    }
  } catch (error) {
    console.error('加载雷达图数据失败:', error)
    // 出错时使用空数据
    radarData.value = {
      indicators: ['容量保持率', '功率保持率', '内阻增长', '温升特性', '均衡度'],
      scores: [0.0, 0.0, 0.0, 0.0, 0.0]
    }
    drawRadarChart()
  }
}

// 加载电池列表
const loadBatteryList = async () => {
  try {
    const res = await batteryApi.getList()
    if (res.code === 200) {
      batteryList.value = res.data

      const total = batteryList.value.length
      if (total > 0) {
        const avgSOH = batteryList.value.reduce((sum, item) => sum + item.soh, 0) / total
        const alarmCount = batteryList.value.filter(item => item.alarmStatus !== '正常').length
        const healthyCount = batteryList.value.filter(item => item.soh >= 85).length

        cards.value[0].value = total
        cards.value[1].value = avgSOH.toFixed(1) + '%'
        cards.value[2].value = alarmCount
        cards.value[3].value = healthyCount
        updateCardTrends(total, avgSOH, healthyCount)
      } else {
        // 没有数据时设置默认值
        cards.value[0].value = 0
        cards.value[1].value = '0%'
        cards.value[2].value = 0
        cards.value[3].value = 0
        updateCardTrends(0, 0, 0)
      }
    }
  } catch (error) {
    console.error('加载电池列表失败:', error)
  }
}

// 窗口大小改变时重新调整图表
const handleResize = () => {
  sohChart?.resize()
  radarChart?.resize()
}

onMounted(() => {
  loadBatteryList()
  loadRecentAlarmCount()
  loadSOHDistribution()
  loadRadarData()
  window.addEventListener('resize', handleResize)

  // 启动实时更新
  if (realtimeUpdate.value) {
    startRealtimeUpdate()
  }
})

onUnmounted(() => {
  window.removeEventListener('resize', handleResize)
  sohChart?.dispose()
  radarChart?.dispose()

  // 停止实时更新
  stopRealtimeUpdate()
})
</script>

<style scoped>
.dashboard {
  padding: 20px;
  background: transparent;
  min-height: 100vh;
}

.realtime-control-bar {
  display: flex;
  justify-content: flex-end;
  align-items: center;
  gap: 20px;
  margin-bottom: 20px;
  padding: 10px 15px;
  background: rgba(0, 20, 40, 0.5);
  border: 1px solid rgba(0, 212, 255, 0.2);
  border-radius: 8px;
  backdrop-filter: blur(10px);
}

.realtime-control {
  display: flex;
  align-items: center;
  gap: 8px;
}

.update-interval {
  display: flex;
  align-items: center;
  gap: 8px;
}

.realtime-label,
.interval-label {
  font-size: 12px;
  color: rgba(160, 196, 232, 0.7);
  white-space: nowrap;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .realtime-control-bar {
    flex-direction: column;
    align-items: flex-start;
    gap: 10px;
  }
}

.card {
  text-align: center;
  transition: var(--transition);
  border-radius: 12px;
  overflow: hidden;
  position: relative;
  background: var(--card-bg);
  border: 1px solid rgba(0, 212, 255, 0.2);
  box-shadow: var(--card-shadow);
  backdrop-filter: blur(10px);
}

.card::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 2px;
  background: linear-gradient(90deg, transparent, var(--primary-color), transparent);
}

.card:hover {
  transform: translateY(-4px);
  box-shadow: var(--card-shadow-hover);
  border-color: rgba(0, 212, 255, 0.5);
}

.card-icon {
  font-size: 32px;
  margin-bottom: 12px;
  opacity: 0.9;
  transition: var(--transition);
  filter: drop-shadow(0 0 10px currentColor);
}

.card:hover .card-icon {
  transform: scale(1.1);
  opacity: 1;
}

.card-0 .card-icon {
  color: var(--primary-color);
}

.card-1 .card-icon {
  color: var(--secondary-color);
}

.card-2 .card-icon {
  color: var(--warning-color);
}

.card-3 .card-icon {
  color: var(--secondary-color);
}

.card-title {
  font-size: 14px;
  color: var(--text-color-secondary);
  margin-bottom: 10px;
  font-weight: 500;
  text-transform: uppercase;
  letter-spacing: 1px;
}

.card-value {
  font-size: 32px;
  font-weight: bold;
  margin-bottom: 8px;
  color: var(--primary-color);
  line-height: 1.2;
  text-shadow: 0 0 20px rgba(0, 212, 255, 0.5);
  font-family: 'Courier New', monospace;
}

.card-trend {
  font-size: 12px;
  color: var(--text-color-secondary);
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 4px;
}

.chart-card {
  height: 100%;
  border-radius: 12px;
  overflow: hidden;
  box-shadow: var(--card-shadow);
  transition: var(--transition);
  background: var(--card-bg);
  border: 1px solid rgba(0, 212, 255, 0.2);
  backdrop-filter: blur(10px);
  position: relative;
}

.chart-card::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 2px;
  background: linear-gradient(90deg, transparent, var(--primary-color), transparent);
  z-index: 1;
}

.chart-card:hover {
  box-shadow: var(--card-shadow-hover);
  border-color: rgba(0, 212, 255, 0.5);
}

.chart-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap;
  gap: 10px;
  padding: 16px 20px;
  background: rgba(0, 20, 40, 0.5);
  border-bottom: 1px solid rgba(0, 212, 255, 0.2);
  position: relative;
  z-index: 2;
}

.chart-title {
  display: flex;
  align-items: center;
  gap: 8px;
  font-weight: 600;
  color: var(--text-color);
  letter-spacing: 1px;
}

.chart-icon {
  font-size: 18px;
  color: var(--primary-color);
  filter: drop-shadow(0 0 5px var(--primary-color));
}

.chart-container {
  height: 350px;
  width: 100%;
  padding: 20px;
  position: relative;
  z-index: 1;
}

.chart-footer {
  margin-top: 0;
  padding: 16px 20px;
  border-top: 1px solid rgba(0, 212, 255, 0.2);
  display: flex;
  justify-content: center;
  gap: 20px;
  flex-wrap: wrap;
  font-size: 12px;
  color: var(--text-color-secondary);
  background: rgba(0, 20, 40, 0.3);
}

.legend-item {
  display: flex;
  align-items: center;
  gap: 6px;
}

.legend-color {
  width: 12px;
  height: 12px;
  border-radius: 50%;
  box-shadow: 0 0 8px currentColor;
}

.healthy-color {
  background-color: var(--secondary-color);
}

.warning-color {
  background-color: var(--warning-color);
}

.danger-color {
  background-color: var(--danger-color);
}

.radar-legend {
  display: flex;
  gap: 16px;
  flex-wrap: wrap;
  justify-content: center;
}

.radar-legend-item {
  padding: 4px 12px;
  background: rgba(0, 212, 255, 0.15);
  border: 1px solid rgba(0, 212, 255, 0.3);
  border-radius: 12px;
  color: var(--primary-color);
  font-size: 11px;
  box-shadow: 0 0 10px rgba(0, 212, 255, 0.2);
}

.table-card {
  border-radius: 12px;
  overflow: hidden;
  box-shadow: var(--card-shadow);
  transition: var(--transition);
  background: var(--card-bg);
  border: 1px solid rgba(0, 212, 255, 0.2);
  backdrop-filter: blur(10px);
  position: relative;
}

.table-card::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 2px;
  background: linear-gradient(90deg, transparent, var(--primary-color), transparent);
  z-index: 1;
}

.table-card:hover {
  box-shadow: var(--card-shadow-hover);
  border-color: rgba(0, 212, 255, 0.5);
}

.table-header {
  display: flex;
  align-items: center;
  gap: 8px;
  font-weight: 600;
  color: var(--text-color);
  padding: 16px 20px;
  background: rgba(0, 20, 40, 0.5);
  border-bottom: 1px solid rgba(0, 212, 255, 0.2);
  position: relative;
  z-index: 2;
  letter-spacing: 1px;
}

.table-icon {
  font-size: 18px;
  color: var(--primary-color);
  filter: drop-shadow(0 0 5px var(--primary-color));
}

.table-badge {
  margin-left: 10px;
  background: var(--primary-color);
  box-shadow: 0 0 10px rgba(0, 212, 255, 0.5);
}

.progress-bar {
  display: inline-block;
  width: 120px;
  margin-right: 10px;
  vertical-align: middle;
}

.progress-text {
  font-size: 14px;
  font-weight: 500;
  color: var(--primary-color);
  vertical-align: middle;
  text-shadow: 0 0 10px rgba(0, 212, 255, 0.3);
  font-family: 'Courier New', monospace;
}

.status-tag {
  font-size: 12px;
  padding: 4px 12px;
  border-radius: 12px;
  border: 1px solid;
  box-shadow: 0 0 10px rgba(0, 0, 0, 0.2);
}

.detail-button {
  font-size: 13px;
  color: var(--primary-color);
  padding: 0;
  text-shadow: 0 0 5px rgba(0, 212, 255, 0.3);
}

.detail-button:hover {
  color: var(--secondary-color);
  text-shadow: 0 0 10px var(--secondary-color);
}

/* 表格行样式 */
.row-danger {
  background-color: rgba(255, 68, 68, 0.1) !important;
}

.row-warning {
  background-color: rgba(255, 170, 0, 0.1) !important;
}

.row-normal {
  background-color: rgba(0, 255, 136, 0.08) !important;
}

/* Element Plus 表格样式覆盖 */
:deep(.el-table) {
  background-color: transparent !important;
  color: var(--text-color) !important;
}

:deep(.el-table th.el-table__cell) {
  background-color: rgba(0, 30, 60, 0.6) !important;
  color: var(--primary-color) !important;
  border-bottom: 1px solid rgba(0, 212, 255, 0.3) !important;
  font-weight: 600;
}

:deep(.el-table tr.el-table__row) {
  background-color: transparent !important;
  border-bottom: 1px solid rgba(0, 212, 255, 0.1) !important;
}

:deep(.el-table tr.el-table__row:hover) {
  background-color: rgba(0, 212, 255, 0.1) !important;
}

:deep(.el-table td.el-table__cell) {
  border-bottom: 1px solid rgba(0, 212, 255, 0.1) !important;
}

:deep(.el-table--border::after),
:deep(.el-table--group::after),
:deep(.el-table::before) {
  background-color: rgba(0, 212, 255, 0.2) !important;
}

:deep(.el-table--border .el-table__cell),
:deep(.el-table--group .el-table__cell) {
  border-right: 1px solid rgba(0, 212, 255, 0.15) !important;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .dashboard {
    padding: 10px;
  }

  .card-icon {
    font-size: 24px;
  }

  .card-value {
    font-size: 24px;
  }

  .chart-container {
    height: 300px;
    padding: 10px;
  }

  .chart-footer {
    gap: 10px;
  }

  .progress-bar {
    width: 100px;
  }
}

@media (max-width: 480px) {
  .chart-header {
    flex-direction: column;
    align-items: flex-start;
    gap: 8px;
  }

  .radar-legend {
    gap: 8px;
  }

  .radar-legend-item {
    font-size: 10px;
    padding: 2px 8px;
  }
}

/* 卡片动画 */
.card {
  animation: fadeInUp 0.5s ease-out;
}

.chart-card {
  animation: fadeInUp 0.5s ease-out 0.1s both;
}

.table-card {
  animation: fadeInUp 0.5s ease-out 0.2s both;
}

@keyframes fadeInUp {
  from {
    opacity: 0;
    transform: translateY(20px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

/* 滚动条样式 */
::-webkit-scrollbar {
  width: 8px;
  height: 8px;
}

::-webkit-scrollbar-track {
  background: #f1f1f1;
  border-radius: 4px;
}

::-webkit-scrollbar-thumb {
  background: #c1c1c1;
  border-radius: 4px;
}

::-webkit-scrollbar-thumb:hover {
  background: #a8a8a8;
}
</style>
