<template>
  <div class="alarm-view">
    <!-- 页面标题 -->
    <div class="page-header">
      <h2>告警管理</h2>
      <p class="subtitle">实时监控电池运行状态，及时发现异常</p>
    </div>

    <!-- 统计卡片 -->
    <el-row :gutter="20" class="stats-row">
      <el-col :xs="24" :sm="12" :md="6">
        <div class="stat-card critical">
          <div class="stat-icon">
            <el-icon><WarningFilled /></el-icon>
          </div>
          <div class="stat-info">
            <div class="stat-value">{{ alarmStats.critical }}</div>
            <div class="stat-label">严重告警</div>
          </div>
        </div>
      </el-col>
      <el-col :xs="24" :sm="12" :md="6">
        <div class="stat-card warning">
          <div class="stat-icon">
            <el-icon><InfoFilled /></el-icon>
          </div>
          <div class="stat-info">
            <div class="stat-value">{{ alarmStats.warning }}</div>
            <div class="stat-label">警告</div>
          </div>
        </div>
      </el-col>
      <el-col :xs="24" :sm="12" :md="6">
        <div class="stat-card info">
          <div class="stat-icon">
            <el-icon><Bell /></el-icon>
          </div>
          <div class="stat-info">
            <div class="stat-value">{{ alarmStats.info }}</div>
            <div class="stat-label">提示</div>
          </div>
        </div>
      </el-col>
      <el-col :xs="24" :sm="12" :md="6">
        <div class="stat-card total">
          <div class="stat-icon">
            <el-icon><List /></el-icon>
          </div>
          <div class="stat-info">
            <div class="stat-value">{{ alarmStats.total }}</div>
            <div class="stat-label">总告警数</div>
          </div>
        </div>
      </el-col>
    </el-row>

    <!-- 工具栏 -->
    <el-card class="toolbar-card">
      <div class="toolbar">
        <div class="filters">
          <el-select v-model="filterLevel" placeholder="告警等级" clearable style="width: 120px">
            <el-option label="严重" value="critical" />
            <el-option label="警告" value="warning" />
            <el-option label="提示" value="info" />
          </el-select>
          <el-select v-model="filterPack" placeholder="选择电池包" clearable style="width: 150px">
            <el-option
              v-for="pack in batteryList"
              :key="pack.id"
              :label="pack.packCode"
              :value="pack.id"
            />
          </el-select>
          <el-date-picker
            v-model="dateRange"
            type="daterange"
            range-separator="至"
            start-placeholder="开始日期"
            end-placeholder="结束日期"
            size="default"
            style="width: 260px"
          />
        </div>
        <div class="actions">
          <el-button type="danger" plain @click="clearAlarms" :disabled="alarmList.length === 0">
            <el-icon><Delete /></el-icon>
            清空告警
          </el-button>
          <el-button type="primary" plain @click="refreshAlarms">
            <el-icon><Refresh /></el-icon>
            刷新
          </el-button>
        </div>
      </div>
    </el-card>

    <!-- 告警列表 -->
    <el-card class="alarm-list-card">
      <template #header>
        <div class="card-header">
          <span>实时告警记录</span>
          <el-tag v-if="unresolvedCount > 0" type="danger" size="small">
            未处理: {{ unresolvedCount }}
          </el-tag>
        </div>
      </template>

      <div v-if="filteredAlarms.length === 0" class="empty-state">
        <el-icon :size="60"><SuccessFilled /></el-icon>
        <p>暂无告警记录</p>
        <span>所有电池运行正常</span>
      </div>

      <div v-else class="alarm-timeline">
        <div
          v-for="alarm in filteredAlarms"
          :key="alarm.id"
          class="alarm-item"
          :class="alarm.alarmLevel"
        >
          <div class="alarm-icon">
            <el-icon v-if="alarm.alarmLevel === 'critical'"><CircleCloseFilled /></el-icon>
            <el-icon v-else-if="alarm.alarmLevel === 'warning'"><WarningFilled /></el-icon>
            <el-icon v-else><InfoFilled /></el-icon>
          </div>
          <div class="alarm-content">
            <div class="alarm-header">
              <span class="alarm-title">{{ alarm.alarmLabel }}</span>
              <span class="alarm-time">{{ formatTime(alarm.createdAt) }}</span>
            </div>
            <div class="alarm-detail">
              <span class="alarm-pack">
                <el-icon><Grid /></el-icon>
                {{ alarm.packCode }}
              </span>
              <span class="alarm-reason">
                <el-icon><InfoFilled /></el-icon>
                {{ alarm.alarmReason }}
              </span>
            </div>
          </div>
          <div class="alarm-actions">
            <el-button type="primary" link size="small" @click="viewPack(alarm.packId)">
              查看详情
            </el-button>
          </div>
        </div>
      </div>
    </el-card>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import {
  WarningFilled,
  InfoFilled,
  Bell,
  List,
  Delete,
  Refresh,
  SuccessFilled,
  CircleCloseFilled,
  Grid
} from '@element-plus/icons-vue'
import { alarmApi } from '@/api/alarm'
import { batteryApi } from '@/api/battery'

const router = useRouter()
const alarmList = ref([])
const batteryList = ref([])

// 筛选条件
const filterLevel = ref('')
const filterPack = ref('')
const dateRange = ref(null)

// 告警统计
const alarmStats = computed(() => {
  const critical = alarmList.value.filter(a => a.alarmLevel === 'critical').length
  const warning = alarmList.value.filter(a => a.alarmLevel === 'warning').length
  const info = alarmList.value.filter(a => a.alarmLevel === 'info').length
  return {
    critical,
    warning,
    info,
    total: alarmList.value.length
  }
})

// 未处理数量
const unresolvedCount = computed(() => {
  return alarmList.value.length  // 所有显示的告警都视为未处理
})

// 筛选后的告警列表
const filteredAlarms = computed(() => {
  let result = [...alarmList.value]

  if (filterLevel.value) {
    result = result.filter(a => a.alarmLevel === filterLevel.value)
  }

  if (filterPack.value) {
    result = result.filter(a => a.packId === filterPack.value)
  }

  if (dateRange.value && dateRange.value.length === 2) {
    const [start, end] = dateRange.value
    result = result.filter(a => {
      const time = new Date(a.createdAt)
      return time >= start && time <= end
    })
  }

  return result
})

// 格式化时间
const formatTime = (timeStr) => {
  if (!timeStr) return '--'
  const date = new Date(timeStr)
  const now = new Date()
  const diff = now - date

  if (diff < 60000) return '刚刚'
  if (diff < 3600000) return `${Math.floor(diff / 60000)}分钟前`
  if (diff < 86400000) return `${Math.floor(diff / 3600000)}小时前`

  return `${date.getMonth() + 1}/${date.getDate()} ${date.getHours().toString().padStart(2, '0')}:${date.getMinutes().toString().padStart(2, '0')}`
}

// 加载告警列表
const loadAlarms = async () => {
  try {
    const res = await alarmApi.getList()
    if (res.code === 200) {
      alarmList.value = res.data
    }
  } catch (error) {
    console.error('加载告警列表失败:', error)
  }
}

// 加载电池列表
const loadBatteryList = async () => {
  try {
    const res = await batteryApi.getList()
    if (res.code === 200) {
      batteryList.value = res.data
    }
  } catch (error) {
    console.error('加载电池列表失败:', error)
  }
}

// 刷新告警
const refreshAlarms = () => {
  loadAlarms()
  ElMessage.success('刷新成功')
}

// 清空告警
const clearAlarms = async () => {
  try {
    await ElMessageBox.confirm('确定要清空所有告警记录吗？此操作不可恢复。', '警告', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    })

    const res = await alarmApi.clear()
    if (res.code === 200) {
      ElMessage.success('清空成功')
      loadAlarms()
    }
  } catch (error) {
    if (error !== 'cancel') {
      console.error('清空调告警失败:', error)
    }
  }
}

// 查看电池包详情
const viewPack = (packId) => {
  router.push(`/battery/${packId}`)
}

onMounted(() => {
  loadAlarms()
  loadBatteryList()
})
</script>

<style scoped>
.alarm-view {
  padding: 20px;
  background: transparent;
  min-height: 100vh;
}

.page-header {
  margin-bottom: 24px;
}

.page-header h2 {
  font-size: 24px;
  font-weight: 600;
  color: var(--text-color);
  margin-bottom: 8px;
  letter-spacing: 1px;
}

.page-header .subtitle {
  font-size: 14px;
  color: var(--text-color-secondary);
  margin: 0;
}

/* 统计卡片 */
.stats-row {
  margin-bottom: 20px;
}

.stat-card {
  background: var(--card-bg);
  border: 1px solid rgba(0, 212, 255, 0.2);
  border-radius: 12px;
  padding: 20px;
  display: flex;
  align-items: center;
  gap: 16px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.2);
  transition: transform 0.3s, box-shadow 0.3s;
}

.stat-card:hover {
  transform: translateY(-4px);
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.3);
  border-color: rgba(0, 212, 255, 0.4);
}

.stat-card.critical .stat-icon {
  background: linear-gradient(135deg, rgba(255, 68, 68, 0.8), rgba(255, 100, 100, 0.6));
}
.stat-card.warning .stat-icon {
  background: linear-gradient(135deg, rgba(255, 170, 0, 0.8), rgba(255, 200, 50, 0.6));
}
.stat-card.info .stat-icon {
  background: linear-gradient(135deg, rgba(160, 196, 232, 0.8), rgba(180, 210, 240, 0.6));
}
.stat-card.total .stat-icon {
  background: linear-gradient(135deg, rgba(0, 212, 255, 0.8), rgba(0, 180, 220, 0.6));
}

.stat-icon {
  width: 56px;
  height: 56px;
  border-radius: 14px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 28px;
  color: white;
}

.stat-info {
  flex: 1;
}

.stat-value {
  font-size: 28px;
  font-weight: bold;
  color: var(--text-color);
  line-height: 1.2;
  font-family: 'Courier New', monospace;
}

.stat-label {
  font-size: 13px;
  color: var(--text-color-secondary);
  margin-top: 4px;
}

/* 工具栏 */
.toolbar-card {
  margin-bottom: 20px;
  border-radius: 12px;
  background: var(--card-bg);
  border: 1px solid rgba(0, 212, 255, 0.2);
}

.toolbar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap;
  gap: 16px;
}

.filters {
  display: flex;
  gap: 12px;
  flex-wrap: wrap;
}

.actions {
  display: flex;
  gap: 12px;
}

/* 告警列表卡片 */
.alarm-list-card {
  border-radius: 12px;
  background: var(--card-bg);
  border: 1px solid rgba(0, 212, 255, 0.2);
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  color: var(--text-color);
}

/* 空状态 */
.empty-state {
  text-align: center;
  padding: 60px 20px;
  color: var(--text-color-secondary);
}

.empty-state .el-icon {
  font-size: 80px;
  color: var(--secondary-color);
  margin-bottom: 16px;
}

.empty-state p {
  font-size: 16px;
  margin: 0 0 8px;
  color: var(--text-color);
}

.empty-state span {
  font-size: 13px;
}

/* 告警时间线 */
.alarm-timeline {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.alarm-item {
  display: flex;
  align-items: flex-start;
  gap: 16px;
  padding: 16px;
  background: rgba(0, 20, 40, 0.4);
  border-radius: 12px;
  border-left: 4px solid;
  transition: all 0.3s;
}

.alarm-item:hover {
  background: rgba(0, 30, 60, 0.5);
  transform: translateX(4px);
}

.alarm-item.critical {
  border-left-color: var(--danger-color);
  background: linear-gradient(90deg, rgba(255, 68, 68, 0.1) 0%, rgba(0, 20, 40, 0.4) 100%);
}

.alarm-item.warning {
  border-left-color: var(--warning-color);
  background: linear-gradient(90deg, rgba(255, 170, 0, 0.1) 0%, rgba(0, 20, 40, 0.4) 100%);
}

.alarm-item.info {
  border-left-color: var(--text-color-secondary);
}

.alarm-icon {
  flex-shrink: 0;
  width: 40px;
  height: 40px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 22px;
}

.alarm-item.critical .alarm-icon {
  color: var(--danger-color);
  background: rgba(255, 68, 68, 0.2);
}
.alarm-item.warning .alarm-icon {
  color: var(--warning-color);
  background: rgba(255, 170, 0, 0.2);
}
.alarm-item.info .alarm-icon {
  color: var(--text-color-secondary);
  background: rgba(160, 196, 232, 0.2);
}

.alarm-content {
  flex: 1;
}

.alarm-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 8px;
  flex-wrap: wrap;
  gap: 8px;
}

.alarm-title {
  font-weight: 600;
  font-size: 15px;
  color: var(--text-color);
}

.alarm-time {
  font-size: 12px;
  color: var(--text-color-secondary);
}

.alarm-detail {
  display: flex;
  gap: 16px;
  flex-wrap: wrap;
  font-size: 13px;
  color: var(--text-color-secondary);
}

.alarm-pack,
.alarm-reason {
  display: inline-flex;
  align-items: center;
  gap: 4px;
}

.alarm-actions {
  flex-shrink: 0;
}

/* 响应式 */
@media (max-width: 768px) {
  .toolbar {
    flex-direction: column;
    align-items: stretch;
  }

  .filters {
    flex-direction: column;
  }

  .filters .el-select,
  .filters .el-date-picker {
    width: 100% !important;
  }

  .alarm-item {
    flex-wrap: wrap;
  }

  .alarm-actions {
    width: 100%;
    text-align: right;
  }
}
</style>
