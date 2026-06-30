<template>
  <div class="data-upload">
    <!-- 页面标题 -->
    <div class="page-header">
      <h2>
        <el-icon><UploadFilled /></el-icon>
        电池数据上传
      </h2>
      <p class="subtitle">支持 CSV 格式批量导入电池运行数据，或一键获取 NASA 公开电池数据集</p>
    </div>

    <el-row :gutter="20">
      <!-- 左侧：上传区域 -->
      <el-col :xs="24" :md="16">
        <el-card class="upload-card">
          <template #header>
            <div class="card-header">
              <span>📁 文件上传</span>
              <el-button type="primary" plain @click="downloadTemplate">
                <el-icon><Download /></el-icon>
                下载模板
              </el-button>
            </div>
          </template>

          <!-- 拖拽上传区域 -->
          <el-upload
            ref="uploadRef"
            class="upload-area"
            drag
            :http-request="customUpload"
            :before-upload="beforeUpload"
            :disabled="uploading"
            accept=".csv"
          >
            <el-icon class="upload-icon"><UploadFilled /></el-icon>
            <div class="upload-text">
              <span>点击或拖拽文件到此区域上传</span>
            </div>
            <div class="upload-hint">
              支持 .csv 格式，文件大小不超过 10MB
            </div>
          </el-upload>

          <!-- 上传进度 -->
          <div v-if="uploading" class="upload-progress">
            <el-progress :percentage="uploadProgress" :status="uploadProgress === 100 ? 'success' : ''" />
            <span class="progress-text">{{ uploadProgress === 100 ? '解析中...' : '上传中...' }}</span>
          </div>

          <!-- 上传结果 -->
          <div v-if="uploadResult" class="upload-result" :class="uploadResult.success ? 'success' : 'error'">
            <div class="result-header">
              <el-icon :size="20" v-if="uploadResult.success"><SuccessFilled /></el-icon>
              <el-icon :size="20" v-else><CircleCloseFilled /></el-icon>
              <span>{{ uploadResult.message }}</span>
            </div>
            <div v-if="uploadResult.details" class="result-details">
              <div v-if="uploadResult.total">总记录数: {{ uploadResult.total }}</div>
              <div v-if="uploadResult.successCount">成功: {{ uploadResult.successCount }}</div>
              <div v-if="uploadResult.failCount">失败: {{ uploadResult.failCount }}</div>
              <div v-if="uploadResult.errors && uploadResult.errors.length">
                <el-collapse>
                  <el-collapse-item title="查看错误详情">
                    <ul>
                      <li v-for="(err, idx) in uploadResult.errors" :key="idx">{{ err }}</li>
                    </ul>
                  </el-collapse-item>
                </el-collapse>
              </div>
            </div>
          </div>
        </el-card>

        <!-- 上传记录 -->
        <el-card class="history-card" style="margin-top: 20px">
          <template #header>
            <span>📋 上传记录</span>
          </template>
          <el-table :data="uploadHistory" style="width: 100%" v-loading="historyLoading">
            <el-table-column prop="fileName" label="文件名" />
            <el-table-column prop="uploadTime" label="上传时间" width="180" />
            <el-table-column prop="recordCount" label="记录数" width="100" />
            <el-table-column prop="status" label="状态" width="100">
              <template #default="{ row }">
                <el-tag :type="row.status === 'success' ? 'success' : 'danger'" size="small">
                  {{ row.status === 'success' ? '成功' : '失败' }}
                </el-tag>
              </template>
            </el-table-column>
            <el-table-column label="操作" width="200">
              <template #default="{ row, $index }">
                <el-button type="primary" link size="small" @click="viewDetail(row)">
                  详情
                </el-button>
                <el-button
                  type="success"
                  link
                  size="small"
                  :disabled="!row.id"
                  @click="downloadUploadedFile(row)"
                >
                  下载
                </el-button>
                <el-button type="danger" link size="small" @click="deleteRecord(row, $index)">
                  删除
                </el-button>
              </template>
            </el-table-column>
          </el-table>
        </el-card>
      </el-col>

      <!-- 右侧：说明和模板预览 -->
      <el-col :xs="24" :md="8">
        <el-card class="info-card">
          <template #header>
            <span>📖 CSV 格式说明</span>
          </template>
          <div class="info-content">
            <h4>必填字段</h4>
            <ul>
              <li><code>pack_code</code> - 电池包编号</li>
              <li><code>soc</code> - 荷电状态 (%)</li>
              <li><code>soh</code> - 健康状态 (%)</li>
              <li><code>voltage</code> - 电压 (V)</li>
              <li><code>current</code> - 电流 (A)</li>
              <li><code>record_time</code> - 记录时间</li>
            </ul>
            <h4>可选字段</h4>
            <ul>
              <li><code>temp_max</code> - 最高温度 (℃)</li>
              <li><code>temp_min</code> - 最低温度 (℃)</li>
              <li><code>internal_resistance</code> - 内阻 (mΩ)</li>
            </ul>
          </div>
        </el-card>

        <!-- 模板预览 -->
        <el-card class="preview-card" style="margin-top: 20px">
          <template #header>
            <span>📄 CSV 模板示例</span>
          </template>
          <pre class="csv-preview">{{ csvTemplate }}</pre>
          <el-button type="primary" plain size="small" @click="downloadTemplate" style="margin-top: 12px">
            <el-icon><Download /></el-icon>
            下载模板
          </el-button>
        </el-card>

        <!-- 从网络获取 NASA 数据集 -->
        <el-card class="online-data-card" style="margin-top: 20px">
          <template #header>
            <span>🌐 获取 NASA 公开数据集</span>
          </template>
          <div class="online-data-content">
            <p class="description">从项目内置的 NASA 锂电池老化 CSV 读取并导入系统（无需外网）</p>
            <div class="data-source-item" style="margin-bottom: 8px">
              <div class="source-name">NASA 锂电池老化数据集</div>
              <div class="source-desc">包含多支电芯的充放电与阻抗相关记录</div>
            </div>
            <el-button
              type="primary"
              @click="fetchOnlineData"
              :loading="fetchingData"
              style="margin-top: 16px"
            >
              <el-icon><Refresh /></el-icon>
              获取数据并上传
            </el-button>
            <div v-if="fetchResult" class="fetch-result" :class="fetchResult.success ? 'success' : 'error'">
              <div class="result-header">
                <el-icon :size="20" v-if="fetchResult.success"><SuccessFilled /></el-icon>
                <el-icon :size="20" v-else><CircleCloseFilled /></el-icon>
                <span>{{ fetchResult.message }}</span>
              </div>
              <div v-if="fetchResult.dataCount" class="result-details">
                成功获取 {{ fetchResult.dataCount }} 条数据
              </div>
            </div>
          </div>
        </el-card>
      </el-col>
    </el-row>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { UploadFilled, Download, SuccessFilled, CircleCloseFilled, Refresh } from '@element-plus/icons-vue'
import { fetchBatteryDataFromSource } from '@/services/dataFetcher'
import {
  saveUploadFile,
  getUploadFile,
  deleteUploadFile,
  downloadTextAsFile
} from '@/utils/uploadFileStore'

const uploadRef = ref(null)
const uploading = ref(false)
const uploadProgress = ref(0)
const uploadResult = ref(null)
const uploadHistory = ref([])
const historyLoading = ref(false)

// 在线数据获取（仅 NASA 内置数据）
const fetchingData = ref(false)
const fetchResult = ref(null)

const uploadUrl = '/api/data/upload'

const formatDate = (date) => {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  const hours = String(date.getHours()).padStart(2, '0')
  const minutes = String(date.getMinutes()).padStart(2, '0')
  const seconds = String(date.getSeconds()).padStart(2, '0')
  return `${year}-${month}-${day} ${hours}:${minutes}:${seconds}`
}

const pushUploadHistoryRecord = async (record) => {
  const savedHistory = localStorage.getItem('uploadHistory')
  const currentHistory = savedHistory ? JSON.parse(savedHistory) : []
  currentHistory.unshift(record)
  if (currentHistory.length > 10) {
    const removed = currentHistory.splice(10)
    for (const r of removed) {
      if (r.id) await deleteUploadFile(r.id)
    }
  }
  localStorage.setItem('uploadHistory', JSON.stringify(currentHistory))
  uploadHistory.value = currentHistory
}

// CSV 模板内容
const csvTemplate = `pack_code,soc,soh,voltage,current,record_time,temp_max,temp_min,internal_resistance
PACK-01,85.2,94.5,358.2,25.3,2024-01-15 10:30:00,28.5,22.3,1.65
PACK-01,84.8,94.4,357.5,28.1,2024-01-15 10:31:00,28.8,22.5,1.66
PACK-02,72.1,88.2,342.1,-15.2,2024-01-15 10:30:00,32.1,24.5,1.92`

// 上传前校验
const beforeUpload = (file) => {
  const isCSV = file.type === 'text/csv' || file.name.endsWith('.csv')
  const isLt10M = file.size / 1024 / 1024 < 10

  if (!isCSV) {
    ElMessage.error('只能上传 CSV 文件！')
    return false
  }
  if (!isLt10M) {
    ElMessage.error('文件大小不能超过 10MB！')
    return false
  }
  return true
}

// 自定义上传：提交到后端并缓存原始 CSV 供下载
const customUpload = async ({ file, onSuccess, onError }) => {
  uploading.value = true
  uploadProgress.value = 10
  uploadResult.value = null

  try {
    const content = await file.text()
    uploadProgress.value = 40

    const formData = new FormData()
    formData.append('file', file)

    const res = await fetch(uploadUrl, { method: 'POST', body: formData })
    const response = await res.json()
    uploadProgress.value = 100
    uploading.value = false

    if (response.code === 200) {
      const recordId = `upload_${Date.now()}`
      await saveUploadFile(recordId, file.name, content)

      uploadResult.value = {
        success: true,
        message: '上传成功！',
        ...response.data
      }
      ElMessage.success('文件上传成功')

      await pushUploadHistoryRecord({
        id: recordId,
        fileName: response.data?.fileName || file.name,
        uploadTime: formatDate(new Date()),
        recordCount: response.data?.total ?? response.data?.successCount ?? 0,
        status: 'success'
      })

      onSuccess?.(response)
    } else {
      const msg = response.message || '上传失败'
      uploadResult.value = { success: false, message: msg }
      ElMessage.error(msg)
      onError?.(new Error(msg))
    }
  } catch (error) {
    uploading.value = false
    uploadProgress.value = 0
    const msg = error.message || '网络错误，上传失败'
    uploadResult.value = { success: false, message: msg }
    ElMessage.error('上传失败，请重试')
    onError?.(error)
  }
}

// 下载模板
const downloadTemplate = () => {
  const blob = new Blob([csvTemplate], { type: 'text/csv' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = 'battery_data_template.csv'
  link.click()
  URL.revokeObjectURL(url)
}

// 加载上传历史
const loadUploadHistory = async () => {
  historyLoading.value = true
  try {
    // 从localStorage读取上传历史
    const savedHistory = localStorage.getItem('uploadHistory')
    if (savedHistory) {
      uploadHistory.value = JSON.parse(savedHistory)
    } else {
      uploadHistory.value = []
    }
  } catch (error) {
    console.error('加载上传历史失败:', error)
  } finally {
    historyLoading.value = false
  }
}

// 查看详情
const viewDetail = (row) => {
  // 创建详情对话框
  const dialog = ElMessageBox.confirm(
    `<div class="upload-detail-dialog">
      <h3>${row.fileName}</h3>
      <div class="detail-item">
        <span class="label">上传时间：</span>
        <span>${row.uploadTime}</span>
      </div>
      <div class="detail-item">
        <span class="label">记录数：</span>
        <span>${row.recordCount}</span>
      </div>
      <div class="detail-item">
        <span class="label">状态：</span>
        <span>${row.status === 'success' ? '成功' : '失败'}</span>
      </div>
      <div class="preview-section">
        <h4>文件信息</h4>
        <p class="preview-hint">文件已成功上传并解析</p>
        <div class="file-info">
          <p>• 数据已存储到系统数据库</p>
          <p>• 可在电池详情页面查看分析结果</p>
          <p>• 点击「下载」可获取本次上传的原始 CSV 文件</p>
        </div>
      </div>
    </div>`,
    '上传详情',
    {
      confirmButtonText: '关闭',
      cancelButtonText: '下载',
      type: 'info',
      dangerouslyUseHTMLString: true,
      customClass: 'upload-detail-popup'
    }
  )

  dialog.then(() => {
    // 关闭对话框
  }).catch(() => {
    downloadUploadedFile(row)
  })
}

// 下载当时上传的原始 CSV
const downloadUploadedFile = async (row) => {
  if (!row.id) {
    ElMessage.warning('该记录为旧版演示数据，无保存的文件副本，请重新上传后可下载')
    return
  }

  try {
    const stored = await getUploadFile(row.id)
    if (!stored?.content) {
      ElMessage.warning('未找到该文件的本地缓存，可能已被清理，请重新上传')
      return
    }
    downloadTextAsFile(stored.fileName || row.fileName, stored.content)
    ElMessage.success(`正在下载 ${stored.fileName || row.fileName}`)
  } catch (error) {
    console.error('下载失败:', error)
    ElMessage.error('下载失败，请重试')
  }
}

// 删除上传记录
const deleteRecord = async (row, index) => {
  if (row?.id) {
    await deleteUploadFile(row.id)
  }

  const savedHistory = localStorage.getItem('uploadHistory')
  const currentHistory = savedHistory ? JSON.parse(savedHistory) : []
  currentHistory.splice(index, 1)
  localStorage.setItem('uploadHistory', JSON.stringify(currentHistory))
  uploadHistory.value = currentHistory

  ElMessage.success('删除成功')
}

// 从本地获取真实数据集
const fetchOnlineData = async () => {
  fetchingData.value = true
  fetchResult.value = null

  try {
    // 获取数据
    const data = await fetchBatteryDataFromSource('nasa')

    if (data.length === 0) {
      fetchResult.value = {
        success: false,
        message: '未获取到数据，请重试'
      }
      ElMessage.warning('未获取到数据')
      return
    }

    // 转换为CSV格式
    const csvContent = convertToCSV(data)
    console.log('CSV内容预览:', csvContent.substring(0, 500))

    // 创建Blob对象
    const blob = new Blob([csvContent], { type: 'text/csv' })
    const file = new File([blob], `nasa_battery_data_${new Date().toISOString().slice(0, 10)}.csv`, { type: 'text/csv' })

    // 创建FormData
    const formData = new FormData()
    formData.append('file', file)

    // 上传到服务器
    const response = await fetch('/api/data/upload', {
      method: 'POST',
      body: formData
    })

    const result = await response.json()

    if (result.code === 200) {
      const recordId = `upload_${Date.now()}`
      await saveUploadFile(recordId, file.name, csvContent)

      fetchResult.value = {
        success: true,
        message: '数据获取并上传成功！',
        dataCount: data.length
      }
      ElMessage.success('数据获取并上传成功')

      await pushUploadHistoryRecord({
        id: recordId,
        fileName: file.name,
        uploadTime: formatDate(new Date()),
        recordCount: data.length,
        status: 'success'
      })
    } else {
      fetchResult.value = {
        success: false,
        message: result.message || '上传失败'
      }
      ElMessage.error('上传失败：' + (result.message || '未知错误'))
    }
  } catch (error) {
    console.error('获取数据失败:', error)
    fetchResult.value = {
      success: false,
      message: '获取数据失败，请检查网络连接'
    }
    ElMessage.error('获取数据失败，请检查网络连接')
  } finally {
    fetchingData.value = false
  }
}

// 转换数据为CSV格式
const convertToCSV = (data) => {
  if (data.length === 0) return ''

  // 固定列顺序，与后端期望的格式一致
  const headers = ['pack_code', 'soc', 'soh', 'voltage', 'current', 'record_time', 'temp_max', 'temp_min', 'internal_resistance']
  // 确保header没有空格
  const csvHeaders = headers.map(h => h.trim()).join(',')

  const rows = data.map(item => {
    return headers.map(header => {
      const value = item[header]
      if (value == null) return ''  // 处理null/undefined
      const strValue = String(value).trim()  // 去除首尾空格
      return strValue.includes(',') ? `"${strValue}"` : strValue
    }).join(',')
  })

  // 合并所有行，确保没有多余空格
  return [csvHeaders, ...rows].join('\n').trim()
}

onMounted(() => {
  loadUploadHistory()
})
</script>

<style scoped>
.data-upload {
  padding: 20px;
  background: transparent;
  min-height: 100vh;
}

.page-header {
  display: flex;
  flex-direction: column;
  margin-bottom: 24px;
}

.page-header h2 {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 20px;
  font-weight: 600;
  color: var(--text-color);
  margin-bottom: 8px;
  letter-spacing: 1px;
}

.page-header .subtitle {
  font-size: 14px;
  color: rgba(160, 196, 232, 0.7);
  margin: 0;
}

.upload-card,
.history-card,
.info-card,
.preview-card {
  background: var(--card-bg);
  border: 1px solid rgba(0, 212, 255, 0.2);
}

.upload-area :deep(.el-upload) {
  width: 100%;
}

.upload-area :deep(.el-upload-dragger) {
  width: 100%;
  padding: 40px 20px;
  border-radius: 12px;
  background-color: rgba(0, 20, 40, 0.4) !important;
  border: 2px dashed rgba(0, 212, 255, 0.3) !important;
}

.upload-area :deep(.el-upload-dragger:hover) {
  border-color: #00d4ff !important;
}

.upload-icon {
  font-size: 48px;
  color: #00d4ff;
  margin-bottom: 16px;
}

.upload-text {
  font-size: 14px;
  color: #ffffff;
  margin-bottom: 8px;
}

.upload-hint {
  font-size: 12px;
  color: rgba(160, 196, 232, 0.6);
}

.upload-progress {
  margin-top: 20px;
  text-align: center;
}

.progress-text {
  font-size: 12px;
  color: rgba(160, 196, 232, 0.7);
  margin-top: 8px;
  display: inline-block;
}

.upload-result {
  margin-top: 20px;
  padding: 12px 16px;
  border-radius: 8px;
}

.upload-result.success {
  background: rgba(0, 255, 136, 0.1);
  border: 1px solid rgba(0, 255, 136, 0.3);
}

.upload-result.error {
  background: rgba(255, 68, 68, 0.1);
  border: 1px solid rgba(255, 68, 68, 0.3);
}

.result-header {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 14px;
}

.upload-result.success .result-header {
  color: #00ff88;
}

.upload-result.error .result-header {
  color: #ff4444;
}

.result-details {
  margin-top: 12px;
  font-size: 12px;
  color: rgba(255, 255, 255, 0.8);
}

.result-details ul {
  margin: 8px 0 0 20px;
  color: #ff4444;
}

.info-content h4 {
  font-size: 14px;
  font-weight: 500;
  margin: 16px 0 8px 0;
  color: #00d4ff;
}

.info-content h4:first-child {
  margin-top: 0;
}

.info-content ul {
  margin: 0;
  padding-left: 20px;
}

.info-content li {
  font-size: 13px;
  color: rgba(255, 255, 255, 0.8);
  margin-bottom: 6px;
}

.info-content code {
  background: rgba(0, 20, 40, 0.6);
  padding: 2px 6px;
  border-radius: 4px;
  font-size: 12px;
  color: #ffaa00;
}

.csv-preview {
  background: rgba(0, 20, 40, 0.8);
  color: #00d4ff;
  padding: 12px;
  border-radius: 8px;
  font-size: 11px;
  overflow-x: auto;
  margin: 0;
  border: 1px solid rgba(0, 212, 255, 0.2);
}

.online-data-card {
  background: var(--card-bg);
  border: 1px solid rgba(0, 212, 255, 0.2);
}

.online-data-content {
  padding: 16px;
}

.online-data-content .description {
  font-size: 14px;
  color: rgba(255, 255, 255, 0.8);
  margin-bottom: 16px;
}

.data-source-item {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  padding: 8px 0;
  min-width: 200px;
}

.source-name {
  font-size: 13px;
  font-weight: 500;
  color: #ffffff;
  margin-bottom: 4px;
}

.source-desc {
  font-size: 11px;
  color: rgba(160, 196, 232, 0.7);
}

.fetch-result {
  margin-top: 16px;
  padding: 12px 16px;
  border-radius: 8px;
}

.fetch-result.success {
  background: rgba(0, 255, 136, 0.1);
  border: 1px solid rgba(0, 255, 136, 0.3);
}

.fetch-result.error {
  background: rgba(255, 68, 68, 0.1);
  border: 1px solid rgba(255, 68, 68, 0.3);
}

.fetch-result .result-header {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 14px;
}

.fetch-result.success .result-header {
  color: #00ff88;
}

.fetch-result.error .result-header {
  color: #ff4444;
}

.fetch-result .result-details {
  margin-top: 8px;
  font-size: 12px;
  color: rgba(255, 255, 255, 0.8);
}

:deep(.upload-detail-popup) {
  width: 800px !important;
  max-width: 90vw !important;
}

:deep(.upload-detail-popup .el-message-box__content) {
  padding: 20px !important;
}

.upload-detail-dialog {
  color: #ffffff;
}

.upload-detail-dialog h3 {
  font-size: 16px;
  font-weight: 600;
  color: #00d4ff;
  margin: 0 0 20px 0;
  padding-bottom: 10px;
  border-bottom: 1px solid rgba(0, 212, 255, 0.2);
}

.detail-item {
  display: flex;
  margin-bottom: 12px;
  font-size: 14px;
}

.detail-item .label {
  width: 80px;
  color: rgba(160, 196, 232, 0.8);
}

.preview-section {
  margin-top: 20px;
  padding-top: 20px;
  border-top: 1px solid rgba(0, 212, 255, 0.2);
}

.preview-section h4 {
  font-size: 14px;
  font-weight: 500;
  color: #00d4ff;
  margin: 0 0 12px 0;
}

.preview-hint {
  font-size: 12px;
  color: rgba(160, 196, 232, 0.6);
  margin: 0 0 12px 0;
}

.file-preview {
  background: rgba(0, 20, 40, 0.8);
  color: #00d4ff;
  padding: 12px;
  border-radius: 8px;
  font-size: 11px;
  overflow-x: auto;
  margin: 0;
  border: 1px solid rgba(0, 212, 255, 0.2);
  max-height: 300px;
  overflow-y: auto;
}

:deep(.upload-detail-popup .el-button--primary) {
  background: rgba(0, 212, 255, 0.2) !important;
  border-color: #00d4ff !important;
  color: #00d4ff !important;
}

:deep(.upload-detail-popup .el-button--primary:hover) {
  background: rgba(0, 212, 255, 0.3) !important;
  border-color: #00d4ff !important;
}

:deep(.upload-detail-popup .el-button--default) {
  background: rgba(0, 20, 40, 0.6) !important;
  border-color: rgba(0, 212, 255, 0.3) !important;
  color: #ffffff !important;
}

:deep(.upload-detail-popup .el-button--default:hover) {
  background: rgba(0, 212, 255, 0.1) !important;
  border-color: #00d4ff !important;
}
</style>
