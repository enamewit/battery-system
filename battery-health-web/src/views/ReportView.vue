<template>
  <div class="report-container">
    <div class="report-header">
      <h2>报告生成</h2>
      <p class="subtitle">生成电池健康分析报告</p>
    </div>

    <div class="report-form">
      <el-card class="form-card">
        <h3 class="form-title">报告参数设置</h3>

        <el-form :model="reportForm" label-width="140px" class="report-form-content">
          <el-row :gutter="20">
            <el-col :span="12">
              <el-form-item label="报告类型">
                <el-select v-model="reportForm.type" placeholder="请选择报告类型">
                  <el-option label="电池健康概览" value="overview" />
                  <el-option label="电池详细分析" value="detail" />
                  <el-option label="告警汇总报告" value="alarm" />
                  <el-option label="综合分析报告" value="comprehensive" />
                </el-select>
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item label="时间范围">
                <el-select v-model="reportForm.timeRange" placeholder="请选择时间范围">
                  <el-option label="今日" value="today" />
                  <el-option label="本周" value="week" />
                  <el-option label="本月" value="month" />
                  <el-option label="自定义" value="custom" />
                </el-select>
              </el-form-item>
            </el-col>
          </el-row>

          <el-row :gutter="20" v-if="reportForm.timeRange === 'custom'">
            <el-col :span="12">
              <el-form-item label="开始日期">
                <el-date-picker
                  v-model="reportForm.startDate"
                  type="date"
                  placeholder="选择开始日期"
                  format="YYYY-MM-DD"
                  value-format="YYYY-MM-DD"
                />
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item label="结束日期">
                <el-date-picker
                  v-model="reportForm.endDate"
                  type="date"
                  placeholder="选择结束日期"
                  format="YYYY-MM-DD"
                  value-format="YYYY-MM-DD"
                />
              </el-form-item>
            </el-col>
          </el-row>

          <el-row :gutter="20">
            <el-col :span="12">
              <el-form-item label="电池包">
                <el-select v-model="reportForm.batteryId" placeholder="请选择电池包（可选）" multiple>
                  <el-option
                    v-for="battery in batteries"
                    :key="battery.id"
                    :label="battery.packCode || battery.name"
                    :value="battery.id"
                  />
                </el-select>
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item label="输出格式">
                <el-select v-model="reportForm.format" placeholder="请选择输出格式">
                  <el-option label="PDF" value="pdf" />
                  <el-option label="Excel" value="excel" />
                  <el-option label="HTML" value="html" />
                </el-select>
              </el-form-item>
            </el-col>
          </el-row>

          <el-form-item>
            <el-checkbox v-model="reportForm.includeCharts">包含图表</el-checkbox>
            <el-checkbox v-model="reportForm.includeRecommendations" style="margin-left: 20px;">包含建议</el-checkbox>
          </el-form-item>
        </el-form>

        <div class="form-actions">
          <el-button @click="resetForm">重置</el-button>
          <el-button type="primary" :loading="isGenerating" @click="generateReport">
            <el-icon><Document /></el-icon>
            生成报告
          </el-button>
        </div>
      </el-card>
    </div>

    <div class="report-preview" v-if="reportData">
      <el-card class="preview-card">
        <div class="preview-header">
          <h3>报告预览</h3>
          <el-button type="success" @click="downloadReport">
            <el-icon><Download /></el-icon>
            下载报告
          </el-button>
        </div>

        <div class="preview-content">
          <div class="report-title">{{ reportData.title }}</div>
          <div class="report-meta">
            <span>生成时间：{{ reportData.generatedAt }}</span>
            <span>报告类型：{{ reportData.typeName }}</span>
            <span>时间范围：{{ reportData.timeRange }}</span>
          </div>

          <div class="report-sections">
            <div v-for="(section, index) in reportData.sections" :key="index" class="report-section">
              <h4>{{ section.title }}</h4>
              <div v-if="section.chartType === 'soh'" class="chart-container">
                <div :id="`soh-chart-${index}`" class="chart"></div>
              </div>
              <div v-if="section.chartType === 'radar'" class="chart-container radar-report-chart">
                <div :id="`radar-chart-${index}`" class="chart"></div>
              </div>
              <div v-if="section.diagnosis" class="diagnosis-panel">
                <el-alert
                  :title="`综合严重程度：${section.diagnosis.severityLabel}`"
                  :type="severityTagType(section.diagnosis.severity)"
                  :closable="false"
                  show-icon
                  class="diag-alert"
                />
                <p class="diag-summary">{{ section.diagnosis.summary }}</p>
                <div class="diag-block">
                  <h5>发现的问题</h5>
                  <div
                    v-for="(item, pi) in section.diagnosis.problems"
                    :key="pi"
                    class="diag-problem"
                  >
                    <el-tag size="small" :type="problemLevelTagType(item.level)">{{ item.levelLabel }}</el-tag>
                    <strong>{{ item.title }}</strong>
                    <p>{{ item.description }}</p>
                  </div>
                </div>
                <div class="diag-block">
                  <h5>维护建议</h5>
                  <ul>
                    <li v-for="(t, mi) in section.diagnosis.maintenance" :key="'m' + mi">{{ t }}</li>
                  </ul>
                </div>
                <div class="diag-block">
                  <h5>检修与处置</h5>
                  <ul>
                    <li v-for="(t, ri) in section.diagnosis.repair" :key="'r' + ri">{{ t }}</li>
                  </ul>
                </div>
              </div>
              <p v-for="(paragraph, pIndex) in section.content" :key="'p' + pIndex">{{ paragraph }}</p>
              <div v-if="section.table" class="table-container">
                <el-table :data="section.table.data" border>
                  <el-table-column
                    v-for="(col, cIndex) in section.table.columns"
                    :key="cIndex"
                    :label="col"
                    :prop="col"
                  />
                </el-table>
              </div>
            </div>
          </div>
        </div>
      </el-card>
    </div>

    <div class="report-history">
      <el-card class="history-card">
        <h3 class="history-title">历史报告</h3>
        <el-table :data="historyReports" border class="history-table">
          <el-table-column prop="name" label="报告名称" />
          <el-table-column prop="type" label="类型" />
          <el-table-column prop="generatedAt" label="生成时间" />
          <el-table-column prop="format" label="格式" />
          <el-table-column label="操作">
            <template #default="scope">
              <el-button size="small" @click="downloadHistoryReport(scope.row)">
                <el-icon><Download /></el-icon>
              </el-button>
              <el-button size="small" type="danger" @click="deleteReport(scope.row)">
                <el-icon><Delete /></el-icon>
              </el-button>
            </template>
          </el-table-column>
        </el-table>
      </el-card>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted, onBeforeUnmount, nextTick } from 'vue'
import { Document, Download, Delete } from '@element-plus/icons-vue'
import { ElMessage } from 'element-plus'
import { batteryApi } from '@/api/battery'
import * as echarts from 'echarts'
import { downloadReportByFormat, downloadHistoryReportFile } from '@/utils/reportDownload'
import {
  buildSingleBatteryReportSections,
  buildFleetReportSections,
  severityTagType,
  problemLevelTagType
} from '@/utils/batteryDiagnosis'
import { buildRadarChartOption, averageRadarScore, formatRadarSummary } from '@/utils/radarChart'

const reportForm = reactive({
  type: 'overview',
  timeRange: 'week',
  startDate: '',
  endDate: '',
  batteryId: [],
  format: 'pdf',
  includeCharts: true,
  includeRecommendations: true
})

const batteries = ref([])
const isGenerating = ref(false)
const reportData = ref(null)
const historyReports = ref([])
const sohDistribution = ref(null)
const healthRadar = ref(null)
const packHealthRadar = ref(null)
const chartInstances = []

const typeNames = {
  overview: '电池健康概览',
  detail: '电池详细分析',
  alarm: '告警汇总报告',
  comprehensive: '综合分析报告'
}

const timeRangeNames = {
  today: '今日',
  week: '本周',
  month: '本月',
  custom: '自定义'
}

onMounted(async () => {
  await loadBatteries()
  await loadStatistics()
  loadHistoryReports()
})

const loadBatteries = async () => {
  try {
    const res = await batteryApi.getList()
    if (res.code === 200) {
      batteries.value = res.data
    }
  } catch (error) {
    console.error('加载电池列表失败:', error)
  }
}

const loadStatistics = async () => {
  try {
    const [sohRes, radarRes] = await Promise.all([
      batteryApi.getSOHDistribution(),
      batteryApi.getHealthRadar()
    ])
    if (sohRes.code === 200) {
      sohDistribution.value = sohRes.data
    }
    if (radarRes.code === 200) {
      healthRadar.value = radarRes.data
    }
  } catch (error) {
    console.error('加载统计数据失败:', error)
  }
}

const loadHistoryReports = () => {
  historyReports.value = [
    { id: 1, name: '电池健康周报', type: 'overview', generatedAt: '2026-04-28 14:30', format: 'PDF' },
    { id: 2, name: '告警汇总报告', type: 'alarm', generatedAt: '2026-04-25 10:15', format: 'Excel' },
    { id: 3, name: '综合分析报告', type: 'comprehensive', generatedAt: '2026-04-20 16:45', format: 'PDF' },
    { id: 4, name: '电池B0005详细分析', type: 'detail', generatedAt: '2026-04-18 09:20', format: 'HTML' }
  ]
}

const resetForm = () => {
  reportForm.type = 'overview'
  reportForm.timeRange = 'week'
  reportForm.startDate = ''
  reportForm.endDate = ''
  reportForm.batteryId = []
  reportForm.format = 'pdf'
  reportForm.includeCharts = true
  reportForm.includeRecommendations = true
  reportData.value = null
}

const selectedBatteryDetail = ref(null)

const generateReport = async () => {
  isGenerating.value = true

  await new Promise(resolve => setTimeout(resolve, 500))

  const typeName = typeNames[reportForm.type]
  const timeRange = reportForm.timeRange === 'custom'
    ? `${reportForm.startDate} 至 ${reportForm.endDate}`
    : timeRangeNames[reportForm.timeRange]

  packHealthRadar.value = null
  selectedBatteryDetail.value = null

  if (reportForm.batteryId.length === 1) {
    const batteryId = reportForm.batteryId[0]
    try {
      const [detailRes, radarRes] = await Promise.all([
        batteryApi.getDetail(batteryId),
        batteryApi.getPackHealthRadar(batteryId)
      ])
      if (detailRes.code === 200) {
        selectedBatteryDetail.value = detailRes.data
      }
      if (radarRes.code === 200) {
        packHealthRadar.value = radarRes.data
      }
    } catch (error) {
      console.error('获取电池详情或雷达数据失败:', error)
    }
  }

  let healthScore = 85
  const radarForScore =
    reportForm.batteryId.length === 1 && packHealthRadar.value
      ? packHealthRadar.value
      : healthRadar.value
  if (radarForScore?.scores?.length) {
    healthScore = averageRadarScore(radarForScore.scores)
  }

  // 生成电池表格数据
  const batteryTableData = batteries.value.map(b => ({
    '电池包': b.packCode || b.name || '未知',
    '健康度': `${Math.round(b.soh || 85)}%`,
    '循环次数': b.cycleCount || b.cycles || 0,
    '容量': `${Math.round(b.capacity || b.soh || 95)}%`,
    '状态': b.alarmStatus || '正常'
  }))

  const reportOpts = {
    timeRange,
    typeName,
    healthScore,
    includeRecommendations: reportForm.includeRecommendations
  }

  if (reportForm.batteryId.length === 1 && selectedBatteryDetail.value) {
    const battery = selectedBatteryDetail.value
    const sections = buildSingleBatteryReportSections(battery, { ...reportOpts, healthScore })
    const radarSection = sections.find((s) => s.chartType === 'radar')
    if (radarSection && packHealthRadar.value) {
      const summary = formatRadarSummary(packHealthRadar.value, battery.packCode || battery.name)
      if (summary) radarSection.content.push(summary)
    }
    reportData.value = {
      title: `${typeName} - ${battery.packCode || battery.name}`,
      generatedAt: new Date().toLocaleString('zh-CN'),
      typeName,
      timeRange,
      sections
    }
  } else {
    const sections = buildFleetReportSections({
      batteries: batteries.value,
      batteryTableData,
      sohDistribution: sohDistribution.value,
      ...reportOpts,
      healthScore
    })
    const radarSection = sections.find((s) => s.chartType === 'radar')
    if (radarSection && healthRadar.value) {
      const summary = formatRadarSummary(healthRadar.value, '车队')
      if (summary) radarSection.content.push(summary)
    }
    reportData.value = {
      title: `${typeName}报告`,
      generatedAt: new Date().toLocaleString('zh-CN'),
      typeName,
      timeRange,
      sections
    }
  }

  isGenerating.value = false

  // 等DOM更新后渲染图表
  await nextTick()
  if (reportForm.includeCharts) {
    renderCharts()
  }

  ElMessage.success('报告生成成功！')
}

const disposeReportCharts = () => {
  while (chartInstances.length) {
    chartInstances.pop()?.dispose()
  }
}

const renderCharts = () => {
  disposeReportCharts()
  if (!reportData.value?.sections) return

  reportData.value.sections.forEach((section, index) => {
    if (section.chartType === 'soh') {
      const el = document.getElementById(`soh-chart-${index}`)
      if (el && sohDistribution.value) {
        const chart = echarts.init(el)
        chartInstances.push(chart)
        chart.setOption({
          tooltip: { trigger: 'axis' },
          grid: { left: '3%', right: '4%', bottom: '3%', containLabel: true },
          xAxis: { type: 'category', data: sohDistribution.value.ranges || [] },
          yAxis: { type: 'value' },
          series: [{
            type: 'bar',
            data: sohDistribution.value.counts || [],
            itemStyle: { color: '#00d4ff' }
          }]
        })
      }
    }

    if (section.chartType === 'radar') {
      const el = document.getElementById(`radar-chart-${index}`)
      const radarData =
        section.radarMode === 'pack' ? packHealthRadar.value : healthRadar.value
      if (!el || !radarData?.scores?.length) return

      const chart = echarts.init(el)
      chartInstances.push(chart)
      const seriesName =
        section.radarMode === 'pack'
          ? selectedBatteryDetail.value?.packCode ||
            selectedBatteryDetail.value?.name ||
            '本电池包'
          : '车队综合'
      chart.setOption(
        buildRadarChartOption({
          indicators: radarData.indicators,
          series: [{ name: seriesName, values: radarData.scores }]
        })
      )
    }
  })
}

onBeforeUnmount(() => {
  disposeReportCharts()
})

const downloadReport = () => {
  if (!reportData.value) {
    ElMessage.warning('请先生成报告')
    return
  }
  const mode = downloadReportByFormat(reportData.value, reportForm)
  if (mode === 'pdf-blocked') {
    ElMessage.warning('无法打开打印窗口，请允许浏览器弹窗后重试；或改用 HTML 格式下载')
    return
  }
  if (mode === 'pdf') {
    ElMessage.success('已打开打印对话框，请选择「另存为 PDF」保存')
    return
  }
  if (mode === 'excel') {
    ElMessage.success('已下载 CSV 文件（可用 Microsoft Excel 打开）')
    return
  }
  ElMessage.success('报告已下载')
}

const downloadHistoryReport = (report) => {
  const mode = downloadHistoryReportFile(report)
  if (mode === 'pdf-blocked') {
    ElMessage.warning('无法打开打印窗口，请允许弹窗后重试')
    return
  }
  if (mode === 'pdf') {
    ElMessage.success('已打开打印对话框，请选择「另存为 PDF」')
    return
  }
  if (mode === 'excel') {
    ElMessage.success('已下载 CSV（Excel 可打开）')
    return
  }
  ElMessage.success(`已下载: ${report.name}`)
}

const deleteReport = (report) => {
  historyReports.value = historyReports.value.filter(r => r.id !== report.id)
  ElMessage.success('报告已删除')
}
</script>

<style scoped>
.report-container {
  max-width: 1200px;
  margin: 0 auto;
  padding: 20px;
}

.report-header {
  margin-bottom: 30px;
}

.report-header h2 {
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
}

.report-form {
  margin-bottom: 30px;
}

.form-card {
  background: rgba(255, 255, 255, 0.05);
  border: 1px solid rgba(0, 212, 255, 0.2);
  border-radius: 12px;
}

.form-title {
  font-size: 18px;
  font-weight: 600;
  color: #00d4ff;
  margin-bottom: 20px;
  padding-bottom: 10px;
  border-bottom: 1px solid rgba(0, 212, 255, 0.2);
}

.report-form-content {
  padding: 20px 0;
}

.form-actions {
  display: flex;
  justify-content: flex-end;
  gap: 12px;
  padding-top: 20px;
  border-top: 1px solid rgba(0, 212, 255, 0.2);
}

.report-preview {
  margin-bottom: 30px;
}

.preview-card {
  background: rgba(255, 255, 255, 0.05);
  border: 1px solid rgba(0, 212, 255, 0.2);
  border-radius: 12px;
}

.preview-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding-bottom: 15px;
  border-bottom: 1px solid rgba(0, 212, 255, 0.2);
  margin-bottom: 20px;
}

.preview-header h3 {
  font-size: 18px;
  font-weight: 600;
  color: #00d4ff;
  margin: 0;
}

.report-title {
  font-size: 24px;
  font-weight: 700;
  text-align: center;
  margin-bottom: 20px;
  padding-bottom: 15px;
  border-bottom: 2px solid #00d4ff;
}

.report-meta {
  display: flex;
  justify-content: center;
  gap: 30px;
  margin-bottom: 25px;
  color: rgba(255, 255, 255, 0.7);
  font-size: 14px;
}

.report-sections {
  padding: 0 20px;
}

.report-section {
  margin-bottom: 30px;
}

.report-section h4 {
  font-size: 16px;
  font-weight: 600;
  color: #00ff88;
  margin-bottom: 15px;
}

.report-section p {
  color: rgba(255, 255, 255, 0.8);
  line-height: 1.8;
  margin-bottom: 10px;
  text-indent: 2em;
}

.radar-report-chart {
  height: 360px;
}

.chart-container {
  height: 300px;
  background: rgba(0, 212, 255, 0.05);
  border-radius: 8px;
  margin: 15px 0;
  border: 1px solid rgba(0, 212, 255, 0.2);
}

.chart {
  width: 100%;
  height: 100%;
}

.table-container {
  margin: 15px 0;
}

.diagnosis-panel {
  margin: 16px 0;
  padding: 16px;
  background: rgba(0, 30, 60, 0.35);
  border: 1px solid rgba(0, 212, 255, 0.25);
  border-radius: 8px;
}

.diag-alert {
  margin-bottom: 12px;
}

.diag-summary {
  color: rgba(255, 255, 255, 0.9);
  line-height: 1.7;
  margin: 0 0 16px;
}

.diag-block {
  margin-bottom: 16px;
}

.diag-block h5 {
  color: #00d4ff;
  font-size: 14px;
  margin: 0 0 10px;
}

.diag-block ul {
  margin: 0;
  padding-left: 20px;
  color: rgba(255, 255, 255, 0.85);
  line-height: 1.8;
}

.diag-problem {
  margin-bottom: 12px;
  padding: 10px 12px;
  background: rgba(0, 0, 0, 0.2);
  border-radius: 6px;
}

.diag-problem strong {
  display: block;
  margin: 6px 0 4px;
  color: #fff;
}

.diag-problem p {
  margin: 0;
  font-size: 13px;
  color: rgba(255, 255, 255, 0.75);
  line-height: 1.6;
}

.report-history {
  margin-bottom: 30px;
}

.history-card {
  background: rgba(255, 255, 255, 0.05);
  border: 1px solid rgba(0, 212, 255, 0.2);
  border-radius: 12px;
}

.history-title {
  font-size: 18px;
  font-weight: 600;
  color: #00d4ff;
  margin-bottom: 20px;
  padding-bottom: 10px;
  border-bottom: 1px solid rgba(0, 212, 255, 0.2);
}

.history-table {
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
  color: rgba(255, 255, 255, 0.8);
}

:deep(.el-table tr:hover) {
  background: rgba(0, 212, 255, 0.1);
}

:deep(.el-select-dropdown) {
  background: rgba(0, 30, 60, 0.95);
  border: 1px solid rgba(0, 212, 255, 0.3);
}

:deep(.el-date-picker__popper) {
  background: rgba(0, 30, 60, 0.95);
  border: 1px solid rgba(0, 212, 255, 0.3);
}

:deep(.el-date-table td) {
  color: rgba(255, 255, 255, 0.8);
}

:deep(.el-date-table td.current) {
  background: rgba(0, 212, 255, 0.3);
}
</style>
