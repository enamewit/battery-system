<template>
  <div class="battery-management">
    <!-- 页面标题 -->
    <div class="page-header">
      <h2>
        <el-icon><Box /></el-icon>
        电池包管理
      </h2>
      <el-button type="primary" @click="handleAdd" v-permission="'manage:battery'">
        <el-icon><Plus /></el-icon>
        新增电池包
      </el-button>
    </div>

    <!-- 搜索栏 -->
    <el-card class="search-card">
      <el-form :model="searchForm" inline>
        <el-form-item label="电池包编号">
          <el-input v-model="searchForm.packCode" placeholder="请输入电池包编号" clearable />
        </el-form-item>
        <el-form-item label="状态">
          <el-select v-model="searchForm.status" placeholder="请选择状态" clearable>
            <el-option label="正常" value="正常" />
            <el-option label="健康衰减" value="健康衰减" />
            <el-option label="温度异常" value="温度异常" />
            <el-option label="严重退化" value="严重退化" />
          </el-select>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="handleSearch">
            <el-icon><Search /></el-icon>
            搜索
          </el-button>
          <el-button @click="handleReset">
            <el-icon><Refresh /></el-icon>
            重置
          </el-button>
        </el-form-item>
      </el-form>
    </el-card>

    <!-- 数据表格 -->
    <el-card class="table-card">
      <el-table :data="batteryList" v-loading="loading" stripe border>
        <el-table-column type="index" label="序号" width="60" align="center" />
        <el-table-column prop="packCode" label="电池包编号" min-width="150" />
        <el-table-column prop="soc" label="SOC (%)" width="120">
          <template #default="{ row }">
            <el-progress :percentage="row.soc" :color="getSocColor(row.soc)" :show-text="false" />
            <span class="progress-text">{{ row.soc }}%</span>
          </template>
        </el-table-column>
        <el-table-column prop="soh" label="SOH (%)" width="120">
          <template #default="{ row }">
            <el-progress :percentage="row.soh" :color="getSohColor(row.soh)" :show-text="false" />
            <span class="progress-text">{{ row.soh }}%</span>
          </template>
        </el-table-column>
        <el-table-column prop="alarmStatus" label="状态" width="120">
          <template #default="{ row }">
            <el-tag :type="getStatusType(row.alarmStatus)" effect="light">
              {{ row.alarmStatus }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="voltage" label="电压 (V)" width="100" />
        <el-table-column prop="current" label="电流 (A)" width="100" />
        <el-table-column prop="temperature" label="温度 (°C)" width="100" />
        <el-table-column label="操作">
          <template #default="{ row }">
            <el-button type="primary" link @click="handleView(row)">
              <el-icon><View /></el-icon>
              查看
            </el-button>
            <el-button type="primary" link @click="handleEdit(row)" v-permission="'manage:battery'">
              <el-icon><Edit /></el-icon>
              编辑
            </el-button>
            <el-button type="danger" link @click="handleDelete(row)" v-permission="'manage:battery'">
              <el-icon><Delete /></el-icon>
              删除
            </el-button>
          </template>
        </el-table-column>
      </el-table>

      <!-- 分页 -->
      <div class="pagination">
        <el-pagination
          v-model:current-page="pagination.page"
          v-model:page-size="pagination.pageSize"
          :total="pagination.total"
          :page-sizes="[10, 20, 50, 100]"
          layout="total, sizes, prev, pager, next, jumper"
          @size-change="handleSizeChange"
          @current-change="handlePageChange"
        />
      </div>
    </el-card>

    <!-- 新增/编辑对话框 -->
    <el-dialog
      v-model="dialogVisible"
      :title="dialogTitle"
      width="600px"
      :close-on-click-modal="false"
    >
      <el-form
        ref="formRef"
        :model="formData"
        :rules="formRules"
        label-width="120px"
      >
        <el-form-item label="电池包编号" prop="packCode">
          <el-input v-model="formData.packCode" placeholder="请输入电池包编号" />
        </el-form-item>
        <el-form-item label="SOC (%)" prop="soc">
          <el-slider v-model="formData.soc" :max="100" show-input />
        </el-form-item>
        <el-form-item label="SOH (%)" prop="soh">
          <el-slider v-model="formData.soh" :max="100" show-input />
        </el-form-item>
        <el-form-item label="电压 (V)" prop="voltage">
          <el-input-number v-model="formData.voltage" :precision="2" :step="0.1" />
        </el-form-item>
        <el-form-item label="电流 (A)" prop="current">
          <el-input-number v-model="formData.current" :precision="2" :step="0.1" />
        </el-form-item>
        <el-form-item label="温度 (°C)" prop="temperature">
          <el-input-number v-model="formData.temperature" :precision="1" :step="0.1" />
        </el-form-item>
        <el-form-item label="状态" prop="alarmStatus">
          <el-select v-model="formData.alarmStatus" placeholder="请选择状态">
            <el-option label="正常" value="正常" />
            <el-option label="健康衰减" value="健康衰减" />
            <el-option label="温度异常" value="温度异常" />
            <el-option label="严重退化" value="严重退化" />
          </el-select>
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" :loading="submitLoading" @click="handleSubmit">
          确认
        </el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Box, Plus, Search, Refresh, View, Edit, Delete } from '@element-plus/icons-vue'
import { batteryApi } from '@/api/battery'

const router = useRouter()
const loading = ref(false)
const dialogVisible = ref(false)
const dialogTitle = ref('')
const submitLoading = ref(false)
const formRef = ref(null)
const isEdit = ref(false)
const currentId = ref(null)

// 搜索表单
const searchForm = reactive({
  packCode: '',
  status: ''
})

// 分页
const pagination = reactive({
  page: 1,
  pageSize: 10,
  total: 0
})

// 电池包列表
const batteryList = ref([])

// 表单数据
const formData = reactive({
  packCode: '',
  soc: 80,
  soh: 95,
  voltage: 380.0,
  current: 0.0,
  temperature: 25.0,
  alarmStatus: '正常'
})

// 表单验证规则
const formRules = {
  packCode: [
    { required: true, message: '请输入电池包编号', trigger: 'blur' },
    { min: 3, max: 50, message: '长度在 3 到 50 个字符', trigger: 'blur' }
  ],
  soc: [
    { required: true, message: '请输入SOC值', trigger: 'change' }
  ],
  soh: [
    { required: true, message: '请输入SOH值', trigger: 'change' }
  ],
  voltage: [
    { required: true, message: '请输入电压', trigger: 'change' }
  ],
  current: [
    { required: true, message: '请输入电流', trigger: 'change' }
  ],
  temperature: [
    { required: true, message: '请输入温度', trigger: 'change' }
  ],
  alarmStatus: [
    { required: true, message: '请选择状态', trigger: 'change' }
  ]
}

// 获取SOC颜色
const getSocColor = (soc) => {
  if (soc < 20) return '#ff4444'
  if (soc < 50) return '#ffaa00'
  return '#00ff88'
}

// 获取SOH颜色
const getSohColor = (soh) => {
  if (soh < 70) return '#ff4444'
  if (soh < 85) return '#ffaa00'
  return '#00ff88'
}

// 获取状态类型
const getStatusType = (status) => {
  if (status === '严重退化') return 'danger'
  if (status === '健康衰减' || status === '温度异常') return 'warning'
  return 'success'
}

// 加载电池包列表
const loadBatteryList = async () => {
  loading.value = true
  try {
    const res = await batteryApi.getList()
    if (res.code === 200) {
      batteryList.value = res.data
      pagination.total = res.data.length
    }
  } catch (error) {
    console.error('加载电池包列表失败:', error)
    ElMessage.error('加载电池包列表失败')
  } finally {
    loading.value = false
  }
}

// 搜索
const handleSearch = () => {
  pagination.page = 1
  loadBatteryList()
}

// 重置
const handleReset = () => {
  searchForm.packCode = ''
  searchForm.status = ''
  handleSearch()
}

// 新增
const handleAdd = () => {
  isEdit.value = false
  currentId.value = null
  dialogTitle.value = '新增电池包'
  resetForm()
  dialogVisible.value = true
}

// 编辑
const handleEdit = (row) => {
  isEdit.value = true
  currentId.value = row.id
  dialogTitle.value = '编辑电池包'
  Object.assign(formData, row)
  dialogVisible.value = true
}

// 查看详情
const handleView = (row) => {
  router.push(`/battery/${row.id}`)
}

// 删除
const handleDelete = (row) => {
  ElMessageBox.confirm(
    `确定要删除电池包 "${row.packCode}" 吗？`,
    '确认删除',
    {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    }
  ).then(async () => {
    try {
      const res = await batteryApi.delete(row.id)
      if (res.code === 200) {
        ElMessage.success('删除成功')
        loadBatteryList()
      }
    } catch (error) {
      console.error('删除失败:', error)
      ElMessage.error('删除失败')
    }
  }).catch(() => {
    // 取消删除
  })
}

// 提交表单
const handleSubmit = async () => {
  if (!formRef.value) return

  await formRef.value.validate(async (valid) => {
    if (valid) {
      submitLoading.value = true
      try {
        let res
        if (isEdit.value) {
          res = await batteryApi.update(currentId.value, formData)
        } else {
          res = await batteryApi.create(formData)
        }

        if (res.code === 200) {
          ElMessage.success(isEdit.value ? '更新成功' : '创建成功')
          dialogVisible.value = false
          loadBatteryList()
        }
      } catch (error) {
        console.error(isEdit.value ? '更新失败:' : '创建失败:', error)
        ElMessage.error(isEdit.value ? '更新失败' : '创建失败')
      } finally {
        submitLoading.value = false
      }
    }
  })
}

// 重置表单
const resetForm = () => {
  formData.packCode = ''
  formData.soc = 80
  formData.soh = 95
  formData.voltage = 380.0
  formData.current = 0.0
  formData.temperature = 25.0
  formData.alarmStatus = '正常'
}

// 分页大小改变
const handleSizeChange = (size) => {
  pagination.pageSize = size
  loadBatteryList()
}

// 页码改变
const handlePageChange = (page) => {
  pagination.page = page
  loadBatteryList()
}

onMounted(() => {
  loadBatteryList()
})
</script>

<style scoped>
.battery-management {
  padding: 20px;
  background: transparent;
  min-height: 100vh;
}

.page-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}

.page-header h2 {
  display: flex;
  align-items: center;
  gap: 8px;
  margin: 0;
  font-size: 20px;
  font-weight: 600;
  color: var(--text-color);
  letter-spacing: 1px;
}

.search-card {
  margin-bottom: 20px;
  background: var(--card-bg);
  border: 1px solid rgba(0, 212, 255, 0.2);
}

.table-card {
  margin-bottom: 20px;
  background: var(--card-bg);
  border: 1px solid rgba(0, 212, 255, 0.2);
}

.progress-text {
  margin-left: 8px;
  font-size: 12px;
  color: var(--primary-color);
  font-family: 'Courier New', monospace;
}

.pagination {
  display: flex;
  justify-content: flex-end;
  margin-top: 20px;
  padding-top: 20px;
  border-top: 1px solid rgba(0, 212, 255, 0.2);
}

:deep(.el-progress-bar__outer) {
  background-color: rgba(0, 20, 40, 0.6);
}
</style>