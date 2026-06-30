<template>
  <div class="alert-config">
    <!-- 页面标题 -->
    <div class="page-header">
      <h2>告警阈值配置</h2>
      <p class="subtitle">配置电池健康监控的各项阈值参数，配置修改后立即生效</p>
    </div>

    <el-row :gutter="20">
      <!-- 左侧：阈值配置表单 -->
      <el-col :xs="24" :md="16">
        <el-card class="config-card">
          <template #header>
            <div class="card-header">
              <span>阈值参数设置</span>
              <el-button type="primary" @click="saveConfig" :loading="saving">
                <el-icon><Check /></el-icon>
                保存配置
              </el-button>
            </div>
          </template>

          <el-form :model="config" label-width="140px" label-position="left">
            <!-- 温度阈值 -->
            <div class="config-section">
              <h3>温度阈值</h3>
              <el-row :gutter="20">
                <el-col :span="12">
                  <el-form-item label="最高温度阈值">
                    <el-input-number
                      v-model="config.maxTemp"
                      :min="30"
                      :max="80"
                      :step="0.5"
                      controls-position="right"
                    />
                    <span class="unit">℃</span>
                    <div class="hint">超过此值触发温度异常告警</div>
                  </el-form-item>
                </el-col>
                <el-col :span="12">
                  <el-form-item label="最低温度阈值">
                    <el-input-number
                      v-model="config.minTemp"
                      :min="-30"
                      :max="0"
                      :step="0.5"
                      controls-position="right"
                    />
                    <span class="unit">℃</span>
                    <div class="hint">低于此值触发温度异常告警</div>
                  </el-form-item>
                </el-col>
              </el-row>
            </div>

            <!-- 电压阈值 -->
            <div class="config-section">
              <h3>电压阈值</h3>
              <el-row :gutter="20">
                <el-col :span="12">
                  <el-form-item label="单体最低电压">
                    <el-input-number
                      v-model="config.minVolt"
                      :min="2.0"
                      :max="3.5"
                      :step="0.05"
                      controls-position="right"
                    />
                    <span class="unit">V</span>
                    <div class="hint">低于此值触发电压过低告警</div>
                  </el-form-item>
                </el-col>
                <el-col :span="12">
                  <el-form-item label="单体最高电压">
                    <el-input-number
                      v-model="config.maxVolt"
                      :min="3.5"
                      :max="5.0"
                      :step="0.05"
                      controls-position="right"
                    />
                    <span class="unit">V</span>
                    <div class="hint">超过此值触发电压过高告警</div>
                  </el-form-item>
                </el-col>
              </el-row>
            </div>

            <!-- SOH 阈值 -->
            <div class="config-section">
              <h3>健康状态 (SOH) 阈值</h3>
              <el-row :gutter="20">
                <el-col :span="12">
                  <el-form-item label="预警阈值">
                    <el-input-number
                      v-model="config.warnSOH"
                      :min="50"
                      :max="95"
                      :step="1"
                      controls-position="right"
                    />
                    <span class="unit">%</span>
                    <div class="hint">低于此值触发健康衰减告警</div>
                  </el-form-item>
                </el-col>
                <el-col :span="12">
                  <el-form-item label="严重退化阈值">
                    <el-input-number
                      v-model="config.criticalSOH"
                      :min="40"
                      :max="90"
                      :step="1"
                      controls-position="right"
                    />
                    <span class="unit">%</span>
                    <div class="hint">低于此值触发严重退化告警</div>
                  </el-form-item>
                </el-col>
              </el-row>
            </div>

            <!-- 其他阈值 -->
            <div class="config-section">
              <h3>其他阈值</h3>
              <el-row :gutter="20">
                <el-col :span="12">
                  <el-form-item label="SOC 过低阈值">
                    <el-input-number
                      v-model="config.lowSOC"
                      :min="0"
                      :max="50"
                      :step="5"
                      controls-position="right"
                    />
                    <span class="unit">%</span>
                    <div class="hint">低于此值触发电量过低告警</div>
                  </el-form-item>
                </el-col>
                <el-col :span="12">
                  <el-form-item label="温差告警阈值">
                    <el-input-number
                      v-model="config.tempDiff"
                      :min="5"
                      :max="30"
                      :step="1"
                      controls-position="right"
                    />
                    <span class="unit">℃</span>
                    <div class="hint">电芯温差超过此值触发均衡异常告警</div>
                  </el-form-item>
                </el-col>
              </el-row>
            </div>
          </el-form>
        </el-card>
      </el-col>

      <!-- 右侧：说明和预览 -->
      <el-col :xs="24" :md="8">
        <el-card class="info-card">
          <template #header>
            <span>配置说明</span>
          </template>
          <div class="info-content">
            <div class="info-item">
              <h4>温度阈值</h4>
              <p>动力电池最佳工作温度为 15-35℃，超过 55℃ 存在热失控风险</p>
            </div>
            <div class="info-item">
              <h4>电压阈值</h4>
              <p>磷酸铁锂单体电压正常工作范围 2.8-3.65V，三元锂为 3.0-4.2V</p>
            </div>
            <div class="info-item">
              <h4>SOH 阈值</h4>
              <p>SOH > 85%: 健康<br>SOH 70%-85%: 建议关注<br>SOH < 70%: 建议更换</p>
            </div>
          </div>
        </el-card>

        <!-- 当前配置预览 -->
        <el-card class="preview-card" style="margin-top: 20px">
          <template #header>
            <span>当前配置预览</span>
          </template>
          <div class="preview-content">
            <div class="preview-item">
              <span class="label">最高温度:</span>
              <span class="value" :class="{ warning: config.maxTemp < 50 }">
                {{ config.maxTemp }} ℃
              </span>
            </div>
            <div class="preview-item">
              <span class="label">最低温度:</span>
              <span class="value">{{ config.minTemp }} ℃</span>
            </div>
            <div class="preview-item">
              <span class="label">电压范围:</span>
              <span class="value">{{ config.minVolt }} - {{ config.maxVolt }} V</span>
            </div>
            <div class="preview-item">
              <span class="label">SOH 预警:</span>
              <span class="value" :class="{ warning: config.warnSOH > 80 }">
                {{ config.warnSOH }}%
              </span>
            </div>
            <div class="preview-item">
              <span class="label">SOH 严重:</span>
              <span class="value danger">{{ config.criticalSOH }}%</span>
            </div>
          </div>
        </el-card>
      </el-col>
    </el-row>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { ElMessage } from 'element-plus'
import { Check } from '@element-plus/icons-vue'
import { configApi } from '@/api/config'

// 配置数据
const config = reactive({
  maxTemp: 55,
  minTemp: -20,
  minVolt: 2.8,
  maxVolt: 4.2,
  warnSOH: 85,
  criticalSOH: 70,
  lowSOC: 20,
  tempDiff: 15
})

const saving = ref(false)

// 加载配置
const loadConfig = async () => {
  try {
    const res = await configApi.getConfig()
    if (res.code === 200) {
      Object.assign(config, res.data)
    }
  } catch (error) {
    console.error('加载配置失败:', error)
  }
}

// 保存配置
const saveConfig = async () => {
  saving.value = true
  try {
    const res = await configApi.updateConfig(config)
    if (res.code === 200) {
      ElMessage.success('配置保存成功')
    } else {
      ElMessage.error(res.message || '保存失败')
    }
  } catch (error) {
    console.error('保存配置失败:', error)
    ElMessage.error('保存失败，请检查网络连接')
  } finally {
    saving.value = false
  }
}

onMounted(() => {
  loadConfig()
})
</script>

<style scoped>
.alert-config {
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

.config-card {
  border-radius: 12px;
  background: var(--card-bg);
  border: 1px solid rgba(0, 212, 255, 0.2);
}

.config-card :deep(.el-card__header) {
  border-bottom: 1px solid rgba(0, 212, 255, 0.2);
  padding: 16px 20px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  color: var(--text-color);
}

.config-section {
  margin-bottom: 28px;
  padding-bottom: 20px;
  border-bottom: 1px solid rgba(0, 212, 255, 0.15);
}

.config-section:last-child {
  border-bottom: none;
  margin-bottom: 0;
  padding-bottom: 0;
}

.config-section h3 {
  font-size: 16px;
  font-weight: 500;
  color: var(--primary-color);
  margin: 0 0 20px 0;
  letter-spacing: 1px;
}

.unit {
  margin-left: 8px;
  color: var(--text-color-secondary);
}

.hint {
  font-size: 12px;
  color: var(--text-color-secondary);
  margin-top: 4px;
}

.info-card,
.preview-card {
  border-radius: 12px;
  background: var(--card-bg);
  border: 1px solid rgba(0, 212, 255, 0.2);
}

.info-content {
  padding: 8px 0;
}

.info-item {
  margin-bottom: 20px;
}

.info-item:last-child {
  margin-bottom: 0;
}

.info-item h4 {
  font-size: 14px;
  font-weight: 500;
  color: var(--primary-color);
  margin: 0 0 8px 0;
}

.info-item p {
  font-size: 13px;
  color: var(--text-color-secondary);
  line-height: 1.6;
  margin: 0;
}

.preview-content {
  padding: 8px 0;
}

.preview-item {
  display: flex;
  justify-content: space-between;
  padding: 10px 0;
  border-bottom: 1px solid rgba(0, 212, 255, 0.15);
}

.preview-item:last-child {
  border-bottom: none;
}

.preview-item .label {
  font-size: 13px;
  color: var(--text-color-secondary);
}

.preview-item .value {
  font-size: 14px;
  font-weight: 500;
  color: var(--text-color);
  font-family: 'Courier New', monospace;
}

.preview-item .value.warning {
  color: var(--warning-color);
}

.preview-item .value.danger {
  color: var(--danger-color);
}
</style>
