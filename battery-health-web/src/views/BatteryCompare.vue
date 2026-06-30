<template>
  <div class="compare-container">
    <div class="compare-header">
      <h2>电池对比分析</h2>
      <p class="subtitle">选择多个电池包进行横向对比分析</p>
    </div>

    <!-- 电池包选择 -->
    <el-card class="select-card">
      <div class="select-header">
        <h3>选择电池包</h3>
        <el-button type="primary" @click="compareBatteries" :loading="loading">
          <el-icon><DataAnalysis /></el-icon>
          开始对比
        </el-button>
      </div>

      <div class="battery-grid">
        <el-checkbox-group v-model="selectedBatteries">
          <el-checkbox
            v-for="battery in availableBatteries"
            :key="battery.id"
            :label="battery.packCode"
            :disabled="selectedBatteries.length >= 6 && !selectedBatteries.includes(battery.packCode)"
          >
            <div class="battery-option">
              <span class="battery-name">{{ battery.packCode }}</span>
              <span class="battery-soh">SOH: {{ battery.soh || 0 }}%</span>
            </div>
          </el-checkbox>
        </el-checkbox-group>
      </div>

      <div class="select-tip">
        <el-icon><InfoFilled /></el-icon>
        <span>最多选择6个电池包进行对比</span>
      </div>
    </el-card>

    <!-- 对比结果 -->
    <div v-if="compareResult" class="compare-result">
      <!-- 对比总结 -->
      <el-card class="summary-card">
        <template #header>
          <div class="card-header">
            <el-icon><Star /></el-icon>
            <span>对比总结</span>
          </div>
        </template>
        <div class="summary-content">
          <div class="summary-item">
            <div class="summary-label">最佳电池</div>
            <div class="summary-value best">{{ compareResult.summary.bestBattery }}</div>
          </div>
          <div class="summary-item">
            <div class="summary-label">最差电池</div>
            <div class="summary-value worst">{{ compareResult.summary.worstBattery }}</div>
          </div>
          <div class="summary-item">
            <div class="summary-label">平均SOH</div>
            <div class="summary-value">{{ compareResult.summary.avgAllSoh }}%</div>
          </div>
          <div class="summary-item">
            <div class="summary-label">SOH差距</div>
            <div class="summary-value">{{ compareResult.summary.sohDifference }}%</div>
          </div>
          <div class="summary-item">
            <div class="summary-label">总告警数</div>
            <div class="summary-value alarm">{{ compareResult.summary.totalAlarms }}</div>
          </div>
        </div>
        <div class="recommendation">
          <el-icon><Warning /></el-icon>
          <span>{{ compareResult.summary.recommendation }}</span>
        </div>
      </el-card>

      <!-- 诊断报告 -->
      <el-card v-if="compareDiagnostics" class="diagnosis-card">
        <template #header>
          <div class="card-header">
            <el-icon><Warning /></el-icon>
            <span>诊断报告</span>
          </div>
        </template>
        <div class="fleet-diag-intro">
          <p v-for="(line, i) in compareDiagnostics.fleetSummary" :key="'f' + i">{{ line }}</p>
        </div>
        <el-collapse v-model="activeDiagPanels" class="diag-collapse">
          <el-collapse-item
            v-for="item in compareDiagnostics.perBattery"
            :key="item.packCode"
            :name="item.packCode"
          >
            <template #title>
              <span class="diag-pack-title">{{ item.packCode }}</span>
              <el-tag size="small" :type="severityTagType(item.diagnosis.severity)" class="diag-pack-tag">
                {{ item.diagnosis.severityLabel }}
              </el-tag>
            </template>
            <p class="diag-summary-text">{{ item.diagnosis.summary }}</p>
            <div class="diag-section">
              <h4>问题与严重程度</h4>
              <div v-for="(p, pi) in item.diagnosis.problems" :key="pi" class="diag-problem-row">
                <el-tag size="small" :type="problemLevelTagType(p.level)">{{ p.levelLabel }}</el-tag>
                <div>
                  <strong>{{ p.title }}</strong>
                  <p>{{ p.description }}</p>
                </div>
              </div>
            </div>
            <div class="diag-section">
              <h4>维护建议</h4>
              <ul>
                <li v-for="(t, mi) in item.diagnosis.maintenance" :key="mi">{{ t }}</li>
              </ul>
            </div>
            <div class="diag-section">
              <h4>检修与处置</h4>
              <ul>
                <li v-for="(t, ri) in item.diagnosis.repair" :key="ri">{{ t }}</li>
              </ul>
            </div>
          </el-collapse-item>
        </el-collapse>
        <div class="fleet-actions">
          <h4>车队统一建议</h4>
          <p class="action-label">维护</p>
          <ul>
            <li v-for="(t, i) in compareDiagnostics.fleetMaintenance" :key="'fm' + i">{{ t }}</li>
          </ul>
          <p class="action-label">检修</p>
          <ul>
            <li v-for="(t, i) in compareDiagnostics.fleetRepair" :key="'fr' + i">{{ t }}</li>
          </ul>
        </div>
      </el-card>

      <!-- 五维健康雷达对比 -->
      <el-card v-if="compareRadarSeries.length" class="chart-card radar-compare-card">
        <template #header>
          <div class="card-header">
            <el-icon><Odometer /></el-icon>
            <span>五维健康对比</span>
          </div>
        </template>
        <p v-if="compareRadarSummary" class="radar-summary">{{ compareRadarSummary }}</p>
        <div class="chart-container">
          <div ref="radarChartRef" class="chart radar-compare-chart"></div>
        </div>
        <p class="radar-hint">各电池包独立评分；第五维为单包电压稳定性，便于横向对比衰减与热管理差异。</p>
      </el-card>

      <!-- 对比图表 -->
      <el-card class="chart-card">
        <template #header>
          <div class="card-header">
            <el-icon><DataAnalysis /></el-icon>
            <span>SOH对比</span>
          </div>
        </template>
        <div class="chart-container">
          <div ref="sohChartRef" class="chart"></div>
        </div>
      </el-card>

      <!-- 详细数据表 -->
      <el-card class="detail-card">
        <template #header>
          <div class="card-header">
            <el-icon><Document /></el-icon>
            <span>详细数据对比</span>
          </div>
        </template>
        <el-table :data="compareResult.batteries" border stripe class="compare-table">
          <el-table-column prop="packCode" label="电池包" width="120" />
          <el-table-column prop="healthLevel" label="健康等级" width="100">
            <template #default="scope">
              <el-tag :type="getHealthLevelType(scope.row.healthLevel)">
                {{ scope.row.healthLevel }}
              </el-tag>
            </template>
          </el-table-column>
          <el-table-column prop="currentSoh" label="当前SOH" sortable>
            <template #default="scope">
              <span :class="getSohClass(scope.row.currentSoh)">
                {{ scope.row.currentSoh }}%
              </span>
            </template>
          </el-table-column>
          <el-table-column prop="avgSoh" label="平均SOH" sortable />
          <el-table-column prop="minSoh" label="最低SOH" sortable />
          <el-table-column prop="maxSoh" label="最高SOH" sortable />
          <el-table-column prop="sohDeclineRate" label="SOH日降率" sortable>
            <template #default="scope">
              <span :class="getDeclineRateClass(scope.row.sohDeclineRate)">
                {{ scope.row.sohDeclineRate }}%/天
              </span>
            </template>
          </el-table-column>
          <el-table-column prop="dataPoints" label="数据点数" />
          <el-table-column prop="alarmStatus" label="告警状态">
            <template #default="scope">
              <el-tag :type="getAlarmType(scope.row.alarmStatus)">
                {{ scope.row.alarmStatus }}
              </el-tag>
            </template>
          </el-table-column>
        </el-table>
      </el-card>

      <!-- 实时数据对比 -->
      <el-card class="realtime-card">
        <template #header>
          <div class="card-header">
            <el-icon><Odometer /></el-icon>
            <span>实时数据对比</span>
          </div>
        </template>
        <el-table :data="compareResult.batteries" border stripe class="realtime-table">
          <el-table-column prop="packCode" label="电池包" width="120" />
          <el-table-column prop="currentSoc" label="SOC" sortable>
            <template #default="scope">
              {{ scope.row.currentSoc }}%
            </template>
          </el-table-column>
          <el-table-column prop="currentVoltage" label="电压(V)" sortable />
          <el-table-column prop="currentCurrent" label="电流(A)" sortable />
          <el-table-column prop="currentPower" label="功率(kW)" sortable />
          <el-table-column prop="temperature" label="温度(℃)" sortable />
        </el-table>
      </el-card>
    </div>

    <!-- 无数据提示 -->
    <el-empty v-if="!compareResult && !loading" description="请选择电池包开始对比" />
  </div>
</template>

<script setup>
import { ref, onMounted, onBeforeUnmount, nextTick } from 'vue'
import { ElMessage } from 'element-plus'
import * as echarts from 'echarts'
import {
  DataAnalysis,
  Star,
  Warning,
  Document,
  Odometer,
  InfoFilled
} from '@element-plus/icons-vue'
import request from '@/utils/request'
import { batteryApi } from '@/api/battery'
import {
  diagnoseCompareFleet,
  severityTagType,
  problemLevelTagType
} from '@/utils/batteryDiagnosis'
import { buildRadarChartOption, averageRadarScore } from '@/utils/radarChart'

const availableBatteries = ref([])
const selectedBatteries = ref([])
const compareResult = ref(null)
const compareDiagnostics = ref(null)
const activeDiagPanels = ref([])
const loading = ref(false)
const sohChartRef = ref(null)
const radarChartRef = ref(null)
const compareRadarSeries = ref([])
const compareRadarSummary = ref('')
let compareRadarChart = null
let sohChart = null

onMounted(() => {
  loadBatteries()
})

const loadBatteries = async () => {
  try {
    const response = await request.get('/batteries')
    if (response.code === 200) {
      availableBatteries.value = response.data
    }
  } catch (error) {
    console.error('加载电池列表失败:', error)
  }
}

const compareBatteries = async () => {
  if (selectedBatteries.value.length < 2) {
    ElMessage.warning('请至少选择2个电池包进行对比')
    return
  }

  loading.value = true
  compareRadarSeries.value = []
  compareRadarSummary.value = ''
  try {
    const response = await request.post('/battery/compare', {
      packCodes: selectedBatteries.value
    })

    if (response.code === 200) {
      compareResult.value = response.data
      compareDiagnostics.value = diagnoseCompareFleet(response.data.batteries || [])
      activeDiagPanels.value = (response.data.batteries || []).map((b) => b.packCode)
      compareRadarSeries.value = await loadCompareRadars(response.data.batteries || [])
      compareRadarSummary.value = compareRadarSeries.value
        .map((s) => `${s.name} 五维均分 ${averageRadarScore(s.values)} 分`)
        .join('；')
      ElMessage.success('对比分析完成')

      await nextTick()
      renderSohChart()
      renderCompareRadarChart()
    } else {
      ElMessage.error(response.message || '对比失败')
    }
  } catch (error) {
    ElMessage.error('对比失败: ' + (error.message || '未知错误'))
  } finally {
    loading.value = false
  }
}

const loadCompareRadars = async (batteries) => {
  const idByPack = new Map(
    availableBatteries.value.map((b) => [b.packCode || b.name, b.id])
  )
  const results = await Promise.all(
    batteries.map(async (b) => {
      const id = b.id ?? b.batteryId ?? idByPack.get(b.packCode)
      if (id == null) return null
      try {
        const res = await batteryApi.getPackHealthRadar(id)
        if (res.code === 200 && res.data?.scores?.length) {
          return {
            name: b.packCode,
            indicators: res.data.indicators,
            values: res.data.scores
          }
        }
      } catch (e) {
        console.warn('加载雷达数据失败:', b.packCode, e)
      }
      return null
    })
  )
  return results.filter(Boolean)
}

const renderCompareRadarChart = () => {
  if (!radarChartRef.value || !compareRadarSeries.value.length) return
  if (compareRadarChart) compareRadarChart.dispose()
  compareRadarChart = echarts.init(radarChartRef.value)
  const first = compareRadarSeries.value[0]
  compareRadarChart.setOption(
    buildRadarChartOption({
      indicators: first.indicators,
      series: compareRadarSeries.value.map((s) => ({
        name: s.name,
        values: s.values
      }))
    })
  )
}

const renderSohChart = () => {
  if (!sohChartRef.value || !compareResult.value) return

  if (sohChart) sohChart.dispose()
  sohChart = echarts.init(sohChartRef.value)

  const batteries = compareResult.value.batteries
  const option = {
    tooltip: {
      trigger: 'axis',
      axisPointer: {
        type: 'shadow'
      }
    },
    legend: {
      data: ['当前SOH', '平均SOH', '最低SOH', '最高SOH'],
      textStyle: {
        color: '#a0c4e8'
      }
    },
    grid: {
      left: '3%',
      right: '4%',
      bottom: '3%',
      containLabel: true
    },
    xAxis: {
      type: 'category',
      data: batteries.map(b => b.packCode),
      axisLabel: {
        color: '#a0c4e8'
      },
      axisLine: {
        lineStyle: {
          color: 'rgba(0, 212, 255, 0.3)'
        }
      }
    },
    yAxis: {
      type: 'value',
      min: 50,
      max: 100,
      axisLabel: {
        color: '#a0c4e8',
        formatter: '{value}%'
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
      }
    },
    series: [
      {
        name: '当前SOH',
        type: 'bar',
        data: batteries.map(b => b.currentSoh),
        itemStyle: {
          color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
            { offset: 0, color: '#00ff88' },
            { offset: 1, color: '#00d4ff' }
          ])
        }
      },
      {
        name: '平均SOH',
        type: 'bar',
        data: batteries.map(b => b.avgSoh),
        itemStyle: {
          color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
            { offset: 0, color: '#409eff' },
            { offset: 1, color: '#67c23a' }
          ])
        }
      },
      {
        name: '最低SOH',
        type: 'bar',
        data: batteries.map(b => b.minSoh),
        itemStyle: {
          color: 'rgba(230, 162, 60, 0.7)'
        }
      },
      {
        name: '最高SOH',
        type: 'bar',
        data: batteries.map(b => b.maxSoh),
        itemStyle: {
          color: 'rgba(64, 158, 255, 0.7)'
        }
      }
    ]
  }

  sohChart.setOption(option)
}

onBeforeUnmount(() => {
  sohChart?.dispose()
  compareRadarChart?.dispose()
})

const getHealthLevelType = (level) => {
  const types = {
    '优秀': 'success',
    '良好': '',
    '一般': 'warning',
    '需关注': 'danger',
    '无数据': 'info'
  }
  return types[level] || 'info'
}

const getSohClass = (soh) => {
  if (soh >= 90) return 'soh-excellent'
  if (soh >= 80) return 'soh-good'
  if (soh >= 70) return 'soh-normal'
  return 'soh-warning'
}

const getDeclineRateClass = (rate) => {
  if (rate < 0) return 'decline-negative'
  if (rate < 0.01) return 'decline-slow'
  if (rate < 0.05) return 'decline-normal'
  return 'decline-fast'
}

const getAlarmType = (status) => {
  const types = {
    '正常': 'success',
    '无数据': 'info',
    '健康衰减': 'warning',
    '严重退化': 'danger',
    '温度异常': 'warning'
  }
  return types[status] || 'info'
}
</script>

<style scoped>
.compare-container {
  max-width: 1400px;
  margin: 0 auto;
  padding: 20px;
}

.compare-header {
  margin-bottom: 30px;
}

.compare-header h2 {
  font-size: 28px;
  font-weight: 600;
  background: linear-gradient(90deg, #00d4ff, #00ff88);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
  margin: 0 0 10px 0;
}

.subtitle {
  color: rgba(255, 255, 255, 0.6);
  font-size: 14px;
  margin: 0;
}

.select-card {
  margin-bottom: 24px;
  background: rgba(255, 255, 255, 0.05);
  border: 1px solid rgba(0, 212, 255, 0.2);
  border-radius: 12px;
}

.select-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}

.select-header h3 {
  margin: 0;
  color: #00d4ff;
  font-size: 18px;
}

.battery-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
  gap: 16px;
  margin-bottom: 16px;
}

.battery-option {
  display: flex;
  flex-direction: column;
  padding: 8px 0;
}

.battery-name {
  font-weight: 600;
  color: #00d4ff;
}

.battery-soh {
  font-size: 13px;
  color: rgba(255, 255, 255, 0.6);
}

.select-tip {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 12px;
  background: rgba(64, 158, 255, 0.1);
  border-radius: 8px;
  color: rgba(255, 255, 255, 0.7);
  font-size: 13px;
}

.select-tip .el-icon {
  color: #409eff;
}

.compare-result {
  display: flex;
  flex-direction: column;
  gap: 24px;
}

.summary-card {
  background: rgba(255, 255, 255, 0.05);
  border: 1px solid rgba(0, 212, 255, 0.2);
  border-radius: 12px;
}

.card-header {
  display: flex;
  align-items: center;
  gap: 8px;
  color: #00d4ff;
  font-size: 18px;
  font-weight: 600;
}

.card-header .el-icon {
  font-size: 20px;
}

.summary-content {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
  gap: 20px;
  margin-bottom: 20px;
}

.summary-item {
  text-align: center;
  padding: 16px;
  background: rgba(0, 20, 40, 0.4);
  border-radius: 8px;
  border: 1px solid rgba(0, 212, 255, 0.2);
}

.summary-label {
  font-size: 13px;
  color: rgba(255, 255, 255, 0.6);
  margin-bottom: 8px;
}

.summary-value {
  font-size: 24px;
  font-weight: 600;
  color: #00d4ff;
}

.summary-value.best {
  color: #67c23a;
}

.summary-value.worst {
  color: #f56c6c;
}

.summary-value.alarm {
  color: #e6a23c;
}

.recommendation {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 16px;
  background: rgba(230, 162, 60, 0.1);
  border-radius: 8px;
  border: 1px solid rgba(230, 162, 60, 0.3);
  color: #e6a23c;
  font-size: 14px;
  line-height: 1.6;
}

.diagnosis-card {
  margin-bottom: 24px;
  background: rgba(255, 255, 255, 0.05);
  border: 1px solid rgba(0, 212, 255, 0.2);
  border-radius: 12px;
}

.fleet-diag-intro p {
  margin: 0 0 10px;
  color: rgba(255, 255, 255, 0.85);
  line-height: 1.7;
  font-size: 14px;
}

.diag-collapse {
  margin: 16px 0;
  border: none;
}

.diag-pack-title {
  font-weight: 600;
  color: #00d4ff;
  margin-right: 12px;
}

.diag-pack-tag {
  vertical-align: middle;
}

.diag-summary-text {
  color: rgba(255, 255, 255, 0.9);
  line-height: 1.7;
  margin: 0 0 12px;
  font-size: 14px;
}

.diag-section {
  margin-bottom: 16px;
}

.diag-section h4 {
  color: #00d4ff;
  font-size: 14px;
  margin: 0 0 10px;
}

.diag-section ul {
  margin: 0;
  padding-left: 20px;
  color: rgba(255, 255, 255, 0.8);
  line-height: 1.8;
  font-size: 13px;
}

.diag-problem-row {
  display: flex;
  gap: 10px;
  align-items: flex-start;
  margin-bottom: 12px;
  padding: 10px;
  background: rgba(0, 0, 0, 0.2);
  border-radius: 6px;
}

.diag-problem-row strong {
  display: block;
  color: #fff;
  margin-bottom: 4px;
}

.diag-problem-row p {
  margin: 0;
  font-size: 13px;
  color: rgba(255, 255, 255, 0.75);
  line-height: 1.6;
}

.fleet-actions {
  margin-top: 16px;
  padding-top: 16px;
  border-top: 1px solid rgba(0, 212, 255, 0.2);
}

.fleet-actions h4 {
  color: #00d4ff;
  margin: 0 0 12px;
}

.action-label {
  font-size: 13px;
  color: #00ff88;
  margin: 8px 0 4px;
}

.fleet-actions ul {
  margin: 0 0 12px;
  padding-left: 20px;
  color: rgba(255, 255, 255, 0.85);
  line-height: 1.8;
  font-size: 13px;
}

.chart-card {
  background: rgba(255, 255, 255, 0.05);
  border: 1px solid rgba(0, 212, 255, 0.2);
  border-radius: 12px;
}

.chart-container {
  padding: 20px;
}

.chart {
  width: 100%;
  height: 400px;
}

.radar-compare-chart {
  height: 420px;
}

.radar-summary {
  margin: 0 20px 8px;
  padding: 10px 14px;
  background: rgba(0, 212, 255, 0.08);
  border-radius: 8px;
  color: rgba(255, 255, 255, 0.88);
  font-size: 13px;
  line-height: 1.7;
}

.radar-hint {
  margin: 0 20px 16px;
  font-size: 12px;
  color: rgba(255, 255, 255, 0.5);
}

.detail-card,
.realtime-card {
  background: rgba(255, 255, 255, 0.05);
  border: 1px solid rgba(0, 212, 255, 0.2);
  border-radius: 12px;
}

.compare-table,
.realtime-table {
  width: 100%;
}

:deep(.el-table) {
  background: transparent;
}

:deep(.el-table th) {
  background: rgba(0, 212, 255, 0.1);
  color: #00d4ff;
}

:deep(.el-table td) {
  color: rgba(255, 255, 255, 0.85);
}

:deep(.el-table tr:hover) {
  background: rgba(0, 212, 255, 0.05);
}

.soh-excellent {
  color: #67c23a;
  font-weight: 600;
}

.soh-good {
  color: #409eff;
  font-weight: 600;
}

.soh-normal {
  color: #e6a23c;
}

.soh-warning {
  color: #f56c6c;
  font-weight: 600;
}

.decline-negative {
  color: #67c23a;
}

.decline-slow {
  color: #409eff;
}

.decline-normal {
  color: #e6a23c;
}

.decline-fast {
  color: #f56c6c;
  font-weight: 600;
}

:deep(.el-checkbox) {
  color: rgba(255, 255, 255, 0.85);
}

:deep(.el-checkbox__input.is-checked .el-checkbox__inner) {
  background-color: #00d4ff;
  border-color: #00d4ff;
}

:deep(.el-checkbox__label) {
  color: rgba(255, 255, 255, 0.85);
}
</style>
