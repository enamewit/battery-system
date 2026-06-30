<template>
  <div class="about-page">
    <div class="about-container">
      <!-- 页面标题 -->
      <div class="page-header">
        <h1 class="page-title">
          <el-icon class="title-icon"><InfoFilled /></el-icon>
          关于动力电池健康管理系统
        </h1>
        <p class="page-subtitle">专业的动力电池健康状态监测与管理平台</p>
      </div>

      <!-- 项目介绍 -->
      <el-card class="section-card">
        <template #header>
          <div class="section-header">
            <el-icon><Document /></el-icon>
            <span>项目简介</span>
          </div>
        </template>
        <div class="section-content">
          <p>
            动力电池健康管理系统是一个基于现代Web技术构建的专业电池健康状态监测与管理平台。
            系统通过实时数据采集、分析和可视化，为用户提供全面的电池健康状态评估和管理功能。
          </p>
          <p>
            系统采用前后端分离架构，前端使用Vue 3 + Element Plus构建，
            后端使用Spring Boot + MyBatis Plus实现，确保系统的高性能和可扩展性。
          </p>
        </div>
      </el-card>

      <!-- 技术栈 -->
      <el-card class="section-card">
        <template #header>
          <div class="section-header">
            <el-icon><Tools /></el-icon>
            <span>技术栈</span>
          </div>
        </template>
        <div class="tech-stack">
          <div class="tech-category">
            <h4>前端技术</h4>
            <div class="tech-badges">
              <el-tag type="primary" class="tech-badge">Vue 3</el-tag>
              <el-tag type="success" class="tech-badge">Element Plus</el-tag>
              <el-tag type="warning" class="tech-badge">ECharts</el-tag>
              <el-tag type="danger" class="tech-badge">Pinia</el-tag>
              <el-tag type="info" class="tech-badge">Vite</el-tag>
            </div>
          </div>
          <div class="tech-category">
            <h4>后端技术</h4>
            <div class="tech-badges">
              <el-tag type="primary" class="tech-badge">Spring Boot 2.7.18</el-tag>
              <el-tag type="success" class="tech-badge">MyBatis Plus</el-tag>
              <el-tag type="warning" class="tech-badge">Spring Security</el-tag>
              <el-tag type="danger" class="tech-badge">JWT</el-tag>
              <el-tag type="info" class="tech-badge">MySQL</el-tag>
            </div>
          </div>
        </div>
      </el-card>

      <!-- 功能特性 -->
      <el-card class="section-card">
        <template #header>
          <div class="section-header">
            <el-icon><Star /></el-icon>
            <span>功能特性</span>
          </div>
        </template>
        <div class="features-grid">
          <div class="feature-item">
            <el-icon class="feature-icon" color="#409eff"><Odometer /></el-icon>
            <h4>实时监控</h4>
            <p>实时监测电池包的电压、电流、温度等关键参数</p>
          </div>
          <div class="feature-item">
            <el-icon class="feature-icon" color="#67c23a"><DataAnalysis /></el-icon>
            <h4>数据分析</h4>
            <p>SOH分布分析、健康雷达图、历史趋势曲线</p>
          </div>
          <div class="feature-item">
            <el-icon class="feature-icon" color="#e6a23c"><Bell /></el-icon>
            <h4>告警管理</h4>
            <p>智能告警检测、告警列表管理、阈值配置</p>
          </div>
          <div class="feature-item">
            <el-icon class="feature-icon" color="#f56c6c"><User /></el-icon>
            <h4>权限管理</h4>
            <p>基于角色的访问控制，普通用户和管理员权限</p>
          </div>
          <div class="feature-item">
            <el-icon class="feature-icon" color="#909399"><UploadFilled /></el-icon>
            <h4>数据导入</h4>
            <p>支持CSV格式的电池数据批量导入</p>
          </div>
          <div class="feature-item">
            <el-icon class="feature-icon" color="#409eff"><Edit /></el-icon>
            <h4>电池包管理</h4>
            <p>电池包的增删改查，灵活的资产管理</p>
          </div>
          <div class="feature-item">
            <el-icon class="feature-icon" color="#67c23a"><Document /></el-icon>
            <h4>报告生成</h4>
            <p>支持多种报告类型，可选择时间范围和输出格式</p>
          </div>
          <div class="feature-item">
            <el-icon class="feature-icon" color="#e6a23c"><DataAnalysis /></el-icon>
            <h4>电池对比分析</h4>
            <p>选择多个电池包进行横向对比，查看SOH差异和健康状态对比</p>
          </div>
        </div>
      </el-card>

      <!-- 使用说明 -->
      <el-card class="section-card">
        <template #header>
          <div class="section-header">
            <el-icon><Reading /></el-icon>
            <span>使用说明</span>
          </div>
        </template>
        <div class="usage-guide">
          <el-collapse accordion>
            <el-collapse-item title="🔑 登录系统" name="login">
              <div class="guide-content">
                <ol>
                  <li>访问系统首页，自动跳转到登录页面</li>
                  <li>输入用户名和密码（默认账号：admin/admin123 或 user/user123）</li>
                  <li>点击登录按钮，成功后进入系统</li>
                </ol>
                <el-alert title="账号说明" type="info" :closable="false" show-icon>
                  <template #default>
                    <p><strong>管理员：</strong>admin / admin123（拥有全部权限）</p>
                    <p><strong>普通用户：</strong>user / user123（仅可查看）</p>
                  </template>
                </el-alert>
              </div>
            </el-collapse-item>
            <el-collapse-item title="📊 仪表盘" name="dashboard">
              <div class="guide-content">
                <ul>
                  <li>查看电池包概览卡片，了解车队整体健康状况</li>
                  <li>查看SOH分布柱状图，了解电池健康度分布</li>
                  <li>查看健康雷达图，进行多维健康评估</li>
                  <li>在电池包列表中选择电池包，点击"查看详情"进入详情页</li>
                </ul>
              </div>
            </el-collapse-item>
            <el-collapse-item title="🔋 电池包管理" name="battery">
              <div class="guide-content">
                <el-alert title="注意" type="warning" :closable="false" show-icon>
                  <template #default>此功能仅管理员可用</template>
                </el-alert>
                <ul>
                  <li>点击"新增电池包"按钮，填写电池包信息</li>
                  <li>点击"编辑"按钮，修改电池包信息</li>
                  <li>点击"删除"按钮，删除电池包</li>
                  <li>使用搜索功能快速查找特定电池包</li>
                </ul>
              </div>
            </el-collapse-item>
            <el-collapse-item title="⚠️ 告警管理" name="alarm">
              <div class="guide-content">
                <ul>
                  <li>查看告警列表，了解所有告警信息</li>
                  <li>使用严重程度过滤器筛选特定级别告警</li>
                  <li>点击"清空所有告警"按钮清除告警（管理员）</li>
                </ul>
              </div>
            </el-collapse-item>
            <el-collapse-item title="⚙️ 告警配置" name="config">
              <div class="guide-content">
                <el-alert title="注意" type="warning" :closable="false" show-icon>
                  <template #default>此功能仅管理员可用</template>
                </el-alert>
                <ul>
                  <li>设置SOH阈值，控制健康度告警</li>
                  <li>设置温度阈值，控制温度告警</li>
                  <li>设置电压阈值范围，控制电压告警</li>
                  <li>点击"保存配置"按钮保存更改</li>
                </ul>
              </div>
            </el-collapse-item>
            <el-collapse-item title="📤 数据上传" name="upload">
              <div class="guide-content">
                <el-alert title="注意" type="warning" :closable="false" show-icon>
                  <template #default>此功能仅管理员可用</template>
                </el-alert>
                <ul>
                  <li>点击"下载模板"按钮，获取CSV数据模板</li>
                  <li>按照模板格式准备电池数据</li>
                  <li>点击"选择文件"或拖拽文件到上传区域</li>
                  <li>点击"上传数据"按钮提交数据</li>
                </ul>
              </div>
            </el-collapse-item>
            <el-collapse-item title="📄 报告生成" name="report">
              <div class="guide-content">
                <ul>
                  <li>选择报告类型：电池健康概览、详细分析、告警汇总或综合分析</li>
                  <li>选择时间范围：今日、本周、本月或自定义</li>
                  <li>选择需要分析的电池包（可多选）</li>
                  <li>选择输出格式：PDF、Excel或HTML</li>
                  <li>勾选"包含图表"和"包含建议"以丰富报告内容</li>
                  <li>点击"生成报告"按钮生成预览</li>
                  <li>预览满意后点击"下载报告"下载</li>
                </ul>
                <el-alert title="报告类型说明" type="info" :closable="false" show-icon style="margin-top:16px;">
                  <template #default>
                    <p><strong>电池健康概览：</strong>提供电池整体健康状态的快速总结</p>
                    <p><strong>电池详细分析：</strong>深入分析单个或多个电池包的性能</p>
                    <p><strong>告警汇总报告：</strong>汇总统计所有告警信息并进行趋势分析</p>
                    <p><strong>综合分析报告：</strong>包含所有维度的全面分析</p>
                  </template>
                </el-alert>
              </div>
            </el-collapse-item>
            <el-collapse-item title="📊 电池对比分析" name="compare">
              <div class="guide-content">
                <ul>
                  <li>在电池对比页面，从列表中选择2-6个电池包</li>
                  <li>点击"开始对比"按钮生成对比分析</li>
                  <li>查看对比总结：最佳电池、最差电池、平均SOH、SOH差距</li>
                  <li>查看SOH对比柱状图，直观展示各电池健康状态</li>
                  <li>查看详细数据表：包含健康等级、SOH统计、日降率等</li>
                  <li>查看实时数据对比：SOC、电压、电流、功率、温度</li>
                  <li>阅读系统根据对比结果生成的维护建议</li>
                </ul>
                <el-alert title="对比维度说明" type="info" :closable="false" show-icon style="margin-top:16px;">
                  <template #default>
                    <p><strong>健康等级：</strong>根据SOH划分，优秀(≥90)、良好(80-90)、一般(70-80)、需关注(&lt;70)</p>
                    <p><strong>SOH日降率：</strong>每天SOH平均下降百分比，负值表示有所恢复</p>
                    <p><strong>SOH差距：</strong>最佳与最差电池的SOH差值，差值越大说明一致性越差</p>
                  </template>
                </el-alert>
              </div>
            </el-collapse-item>
          </el-collapse>
        </div>
      </el-card>

      <!-- 联系信息 -->
      <el-card class="section-card">
        <template #header>
          <div class="section-header">
            <el-icon><Phone /></el-icon>
            <span>联系与支持</span>
          </div>
        </template>
        <div class="contact-info">
          <div class="contact-item">
            <el-icon color="#409eff"><ChatLineRound /></el-icon>
            <div>
              <h4>技术支持</h4>
              <p>如有技术问题，请联系技术支持团队</p>
            </div>
          </div>
          <div class="contact-item">
            <el-icon color="#67c23a"><DocumentCopy /></el-icon>
            <div>
              <h4>文档中心</h4>
              <p>访问文档中心获取更多使用指南和API文档</p>
            </div>
          </div>
          <div class="contact-item">
            <el-icon color="#e6a23c"><Warning /></el-icon>
            <div>
              <h4>问题反馈</h4>
              <p>欢迎提交问题和建议，帮助我们改进系统</p>
            </div>
          </div>
        </div>
      </el-card>

      <!-- 页脚 -->
      <div class="page-footer">
        <p>© 2026 动力电池健康管理系统</p>
        <p class="version">版本 1.0.0</p>
      </div>
    </div>
  </div>
</template>

<script setup>
import {
  InfoFilled,
  Document,
  Tools,
  Star,
  Odometer,
  DataAnalysis,
  Bell,
  User,
  UploadFilled,
  Edit,
  Reading,
  Phone,
  ChatLineRound,
  DocumentCopy
} from '@element-plus/icons-vue'
</script>

<style scoped>
.about-page {
  padding: 20px;
  background: transparent;
  min-height: 100vh;
}

.about-container {
  max-width: 1000px;
  margin: 0 auto;
}

/* 页面标题 */
.page-header {
  text-align: center;
  margin-bottom: 30px;
  padding: 40px 20px;
  background: linear-gradient(135deg, rgba(0, 212, 255, 0.2) 0%, rgba(0, 153, 204, 0.2) 100%);
  border: 1px solid rgba(0, 212, 255, 0.3);
  border-radius: 16px;
  color: #ffffff;
}

.page-title {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 12px;
  margin: 0 0 12px 0;
  font-size: 28px;
  font-weight: 600;
  color: #00d4ff;
}

.title-icon {
  font-size: 32px;
}

.page-subtitle {
  margin: 0;
  font-size: 16px;
  opacity: 0.9;
  color: rgba(160, 196, 232, 0.8);
}

/* 通用区块样式 */
.section-card {
  margin-bottom: 24px;
  border-radius: 12px;
  background: var(--card-bg);
  border: 1px solid rgba(0, 212, 255, 0.2);
}

.section-header {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 18px;
  font-weight: 600;
  color: #00d4ff;
}

.section-header .el-icon {
  color: #00d4ff;
}

.section-content {
  color: rgba(255, 255, 255, 0.85);
  line-height: 1.8;
}

.section-content p {
  margin-bottom: 12px;
}

/* 技术栈 */
.tech-stack {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
  gap: 24px;
}

.tech-category h4 {
  margin: 0 0 12px 0;
  color: #00d4ff;
  font-size: 15px;
}

.tech-badges {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.tech-badge {
  font-size: 13px;
  padding: 4px 12px;
  border-radius: 16px;
}

/* 功能特性 */
.features-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
  gap: 20px;
}

.feature-item {
  text-align: center;
  padding: 24px 16px;
  background: rgba(0, 20, 40, 0.4);
  border: 1px solid rgba(0, 212, 255, 0.2);
  border-radius: 12px;
  transition: all 0.3s ease;
}

.feature-item:hover {
  transform: translateY(-4px);
  border-color: rgba(0, 212, 255, 0.5);
}

.feature-icon {
  font-size: 40px;
  margin-bottom: 12px;
}

.feature-item h4 {
  margin: 0 0 8px 0;
  color: #00d4ff;
  font-size: 16px;
}

.feature-item p {
  margin: 0;
  color: rgba(160, 196, 232, 0.8);
  font-size: 13px;
  line-height: 1.6;
}

/* 使用说明 */
.guide-content {
  color: rgba(255, 255, 255, 0.85);
}

.guide-content ul,
.guide-content ol {
  margin: 12px 0;
  padding-left: 24px;
}

.guide-content li {
  margin-bottom: 8px;
  line-height: 1.6;
}

.guide-content .el-alert {
  margin: 16px 0;
}

/* 联系信息 */
.contact-info {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  gap: 24px;
}

.contact-item {
  display: flex;
  gap: 16px;
  padding: 20px;
  background: rgba(0, 20, 40, 0.4);
  border: 1px solid rgba(0, 212, 255, 0.2);
  border-radius: 12px;
  transition: all 0.3s ease;
}

.contact-item:hover {
  transform: translateY(-2px);
  border-color: rgba(0, 212, 255, 0.5);
}

.contact-item .el-icon {
  font-size: 32px;
  flex-shrink: 0;
}

.contact-item h4 {
  margin: 0 0 6px 0;
  color: #00d4ff;
  font-size: 15px;
}

.contact-item p {
  margin: 0;
  color: rgba(160, 196, 232, 0.8);
  font-size: 13px;
  line-height: 1.5;
}

/* 页脚 */
.page-footer {
  text-align: center;
  padding: 32px 20px;
  color: rgba(160, 196, 232, 0.7);
}

.page-footer p {
  margin: 4px 0;
  font-size: 14px;
}

.page-footer .version {
  color: rgba(160, 196, 232, 0.5);
  font-size: 12px;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .about-page {
    padding: 12px;
  }

  .page-header {
    padding: 24px 16px;
  }

  .page-title {
    font-size: 22px;
  }

  .page-subtitle {
    font-size: 14px;
  }

  .tech-stack,
  .features-grid,
  .contact-info {
    grid-template-columns: 1fr;
  }
}
</style>
