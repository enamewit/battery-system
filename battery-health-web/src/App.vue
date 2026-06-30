<template>
  <div id="app">
    <el-container>
      <!-- 登录页面不显示头部导航 -->
      <el-header v-if="!isLoginPage">
        <div class="header-content">
          <div class="logo" @click="navigateToHome">
            <div class="logo-icon">🔋</div>
            <h1>动力电池健康管理系统</h1>
          </div>
          <div class="nav-container">
            <el-menu
              mode="horizontal"
              router
              background-color="transparent"
              text-color="rgba(255, 255, 255, 0.85)"
              active-text-color="#ffffff"
              :default-active="activeRoute"
              class="nav-menu"
            >
              <el-menu-item index="/" class="nav-item">
                <el-icon class="nav-icon"><PieChart /></el-icon>
                <span>仪表盘</span>
              </el-menu-item>
              <el-menu-item index="/alarms" class="nav-item">
                <el-icon class="nav-icon"><Warning /></el-icon>
                <span>告警管理</span>
              </el-menu-item>
              <!-- 仅管理员显示 -->
              <el-menu-item
                v-if="authStore.isAdmin"
                index="/battery-management"
                class="nav-item"
              >
                <el-icon class="nav-icon"><Box /></el-icon>
                <span>电池包管理</span>
              </el-menu-item>
              <el-menu-item
                v-if="authStore.isAdmin"
                index="/alert-config"
                class="nav-item"
              >
                <el-icon class="nav-icon"><Setting /></el-icon>
                <span>告警配置</span>
              </el-menu-item>
              <el-menu-item
                v-if="authStore.isAdmin"
                index="/data-upload"
                class="nav-item"
              >
                <el-icon class="nav-icon"><Upload /></el-icon>
                <span>数据上传</span>
              </el-menu-item>
              <el-menu-item index="/report" class="nav-item">
                <el-icon class="nav-icon"><Document /></el-icon>
                <span>生成报告</span>
              </el-menu-item>
              <el-menu-item index="/compare" class="nav-item">
                <el-icon class="nav-icon"><DataAnalysis /></el-icon>
                <span>电池对比</span>
              </el-menu-item>
              <el-menu-item index="/about" class="nav-item">
                <el-icon class="nav-icon"><InfoFilled /></el-icon>
                <span>关于</span>
              </el-menu-item>
            </el-menu>

            <!-- 用户信息 -->
            <div class="user-section">
              <el-dropdown trigger="click" @command="handleCommand">
                <div class="user-info">
                  <el-avatar
                    :size="32"
                    :icon="UserFilled"
                    :class="['user-avatar', authStore.isAdmin ? 'admin-avatar' : 'user-avatar']"
                  />
                  <span class="username">{{ authStore.username }}</span>
                  <el-icon class="dropdown-icon"><ArrowDown /></el-icon>
                </div>
                <template #dropdown>
                  <el-dropdown-menu>
                    <el-dropdown-item command="profile" disabled>
                      <el-icon><User /></el-icon>
                      <span>角色: {{ authStore.isAdmin ? '管理员' : '普通用户' }}</span>
                    </el-dropdown-item>
                    <el-dropdown-item divided command="password">
                      <el-icon><Lock /></el-icon>
                      <span>修改密码</span>
                    </el-dropdown-item>
                    <el-dropdown-item command="logout" class="logout-item">
                      <el-icon><SwitchButton /></el-icon>
                      <span>退出登录</span>
                    </el-dropdown-item>
                  </el-dropdown-menu>
                </template>
              </el-dropdown>
            </div>
          </div>
        </div>
      </el-header>
      <el-main :class="{ 'login-main': isLoginPage }">
        <router-view v-slot="{ Component }">
          <transition name="fade" mode="out-in">
            <component :is="Component" />
          </transition>
        </router-view>
      </el-main>
    </el-container>

    <!-- 修改密码对话框 -->
    <el-dialog
      v-model="passwordDialogVisible"
      title="修改密码"
      width="400px"
      :close-on-click-modal="false"
    >
      <el-form
        ref="passwordFormRef"
        :model="passwordForm"
        :rules="passwordRules"
        label-width="100px"
      >
        <el-form-item label="原密码" prop="oldPassword">
          <el-input
            v-model="passwordForm.oldPassword"
            type="password"
            placeholder="请输入原密码"
            show-password
          />
        </el-form-item>
        <el-form-item label="新密码" prop="newPassword">
          <el-input
            v-model="passwordForm.newPassword"
            type="password"
            placeholder="请输入新密码"
            show-password
          />
        </el-form-item>
        <el-form-item label="确认密码" prop="confirmPassword">
          <el-input
            v-model="passwordForm.confirmPassword"
            type="password"
            placeholder="请再次输入新密码"
            show-password
          />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="passwordDialogVisible = false">取消</el-button>
        <el-button type="primary" :loading="passwordLoading" @click="handleChangePassword">
          确认
        </el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { computed, ref, reactive } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import {
  PieChart,
  Warning,
  Setting,
  Upload,
  UserFilled,
  ArrowDown,
  User,
  Lock,
  SwitchButton,
  Box,
  InfoFilled,
  Document,
  DataAnalysis
} from '@element-plus/icons-vue'
import { useAuthStore } from '@/stores/auth'
import { ElMessage } from 'element-plus'

const route = useRoute()
const router = useRouter()
const authStore = useAuthStore()

const activeRoute = computed(() => route.path)
const isLoginPage = computed(() => route.path === '/login')

const navigateToHome = () => {
  router.push('/')
}

// 用户下拉菜单命令处理
const handleCommand = (command) => {
  switch (command) {
    case 'password':
      openPasswordDialog()
      break
    case 'logout':
      handleLogout()
      break
  }
}

// 退出登录
const handleLogout = async () => {
  try {
    await authStore.logout()
    router.push('/login')
  } catch (error) {
    console.error('退出登录失败:', error)
  }
}

// 修改密码相关
const passwordDialogVisible = ref(false)
const passwordLoading = ref(false)
const passwordFormRef = ref(null)

const passwordForm = reactive({
  oldPassword: '',
  newPassword: '',
  confirmPassword: ''
})

const validateConfirmPassword = (rule, value, callback) => {
  if (value !== passwordForm.newPassword) {
    callback(new Error('两次输入的密码不一致'))
  } else {
    callback()
  }
}

const passwordRules = {
  oldPassword: [
    { required: true, message: '请输入原密码', trigger: 'blur' }
  ],
  newPassword: [
    { required: true, message: '请输入新密码', trigger: 'blur' },
    { min: 6, max: 20, message: '密码长度应在6-20个字符之间', trigger: 'blur' }
],
  confirmPassword: [
    { required: true, message: '请再次输入新密码', trigger: 'blur' },
    { validator: validateConfirmPassword, trigger: 'blur' }
]
}

const openPasswordDialog = () => {
  passwordDialogVisible.value = true
passwordForm.oldPassword = ''
  passwordForm.newPassword = ''
  passwordForm.confirmPassword = ''
}

const handleChangePassword = async () => {
  if (!passwordFormRef.value) return

  await passwordFormRef.value.validate(async (valid) => {
    if (valid) {
    passwordLoading.value = true
      try {
        const success = await authStore.changePassword({
          oldPassword: passwordForm.oldPassword,
        newPassword: passwordForm.newPassword
        })
        if (success) {
          passwordDialogVisible.value = false
      }
      } finally {
        passwordLoading.value = false
      }
    }
  })


}
</script>

<style>
:root {
  --primary-color: #00d4ff;
  --primary-dark: #0099cc;
  --secondary-color: #00ff88;
  --warning-color: #ffaa00;
  --danger-color: #ff4444;
  --accent-purple: #667eea;
  --accent-orange: #f59e0b;
  --text-color: #ffffff;
  --text-color-secondary: #a0c4e8;
  --border-color: rgba(255, 255, 255, 0.1);
  --background-color: #0a0e27;
  --background-dark: #050814;
  --card-bg: rgba(255, 255, 255, 0.05);
  --card-bg-alt: rgba(255, 255, 255, 0.08);
  --header-bg: linear-gradient(180deg, rgba(0, 26, 51, 0.9) 0%, rgba(0, 17, 34, 0.95) 100%);
  --card-shadow: 0 4px 24px rgba(0, 0, 0, 0.3);
  --card-shadow-hover: 0 8px 32px rgba(0, 0, 0, 0.4);
  --border-glow: 0 0 10px rgba(0, 212, 255, 0.5);
  --transition: all 0.3s ease;
}

* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

body {
  font-family: 'Microsoft YaHei', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
  background-color: var(--background-color);
  background-image:
    radial-gradient(ellipse at 10% 0%, rgba(102, 126, 234, 0.3) 0%, transparent 50%),
    radial-gradient(ellipse at 90% 100%, rgba(245, 158, 11, 0.25) 0%, transparent 45%),
    linear-gradient(135deg, #0a0e27 0%, #0f172a 100%);
  color: var(--text-color);
  line-height: 1.6;
  min-height: 100vh;
}

body::before {
  content: '';
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background-image:
    linear-gradient(rgba(0, 100, 200, 0.03) 1px, transparent 1px),
    linear-gradient(90deg, rgba(0, 100, 200, 0.03) 1px, transparent 1px);
  background-size: 50px 50px;
  pointer-events: none;
  z-index: 0;
}

#app {
  min-height: 100vh;
  position: relative;
  z-index: 1;
}

.el-header {
  background: var(--header-bg);
  border-bottom: 1px solid rgba(0, 212, 255, 0.3);
  box-shadow: 0 0 20px rgba(0, 212, 255, 0.2);
  color: white;
  display: flex;
  align-items: center;
  padding: 0 30px;
  height: 70px !important;
  position: sticky;
  top: 0;
  z-index: 100;
}

.header-content {
  width: 100%;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.logo {
  display: flex;
  align-items: center;
  gap: 16px;
  cursor: pointer;
  transition: var(--transition);
}

.logo:hover {
  transform: translateY(-2px);
}

.logo-icon {
  font-size: 28px;
  background: linear-gradient(135deg, rgba(0, 212, 255, 0.3), rgba(0, 153, 204, 0.3));
  border: 1px solid rgba(0, 212, 255, 0.5);
  border-radius: 8px;
  padding: 8px;
  box-shadow: 0 0 15px rgba(0, 212, 255, 0.3);
  backdrop-filter: blur(10px);
}

.logo h1 {
  font-size: 20px;
  font-weight: 600;
  margin: 0;
  letter-spacing: 2px;
  background: linear-gradient(90deg, #00d4ff, #00ff88);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
  text-shadow: 0 0 30px rgba(0, 212, 255, 0.5);
}

.nav-container {
  display: flex;
  align-items: center;
  gap: 20px;
}

.nav-menu {
  border-bottom: none;
  background: transparent !important;
}

.nav-menu.el-menu--horizontal {
  border-bottom: none !important;
}

.nav-item {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 0 20px;
  height: 70px;
  margin: 0 5px;
  border-radius: 8px;
  transition: var(--transition);
  position: relative;
  overflow: hidden;
  color: rgba(255, 255, 255, 0.7) !important;
}

.nav-item::before {
  content: '';
  position: absolute;
  top: 0;
  left: -100%;
  width: 100%;
  height: 100%;
  background: linear-gradient(90deg, transparent, rgba(0, 212, 255, 0.2), transparent);
  transition: left 0.5s;
}

.nav-item:hover::before {
  left: 100%;
}

.nav-item:hover {
  background: rgba(0, 212, 255, 0.15);
  color: #00d4ff !important;
  box-shadow: 0 0 20px rgba(0, 212, 255, 0.3);
}

.nav-item.is-active {
  background: linear-gradient(135deg, rgba(0, 212, 255, 0.25), rgba(0, 153, 204, 0.25));
  color: #00d4ff !important;
  font-weight: 600;
  box-shadow: 0 0 25px rgba(0, 212, 255, 0.4), inset 0 1px 0 rgba(255, 255, 255, 0.1);
}

.nav-item.is-active::after {
  content: '';
  position: absolute;
  bottom: 0;
  left: 50%;
  transform: translateX(-50%);
  width: 60%;
  height: 3px;
  background: linear-gradient(90deg, transparent, #00d4ff, transparent);
  border-radius: 3px;
  box-shadow: 0 0 15px #00d4ff;
}

.nav-icon {
  font-size: 18px;
}

/* 用户信息区域 */
.user-section {
  display: flex;
  align-items: center;
}

.user-info {
  display: flex;
  align-items: center;
  gap: 8px;
  cursor: pointer;
  padding: 8px 16px;
  border-radius: 8px;
  border: 1px solid rgba(0, 212, 255, 0.2);
  background: rgba(0, 50, 100, 0.3);
  transition: var(--transition);
}

.user-info:hover {
  background: rgba(0, 212, 255, 0.2);
  border-color: rgba(0, 212, 255, 0.5);
  box-shadow: 0 0 20px rgba(0, 212, 255, 0.3);
}

.user-avatar {
  background: linear-gradient(135deg, rgba(0, 212, 255, 0.4), rgba(0, 153, 204, 0.4)) !important;
  border: 1px solid rgba(0, 212, 255, 0.5) !important;
  color: #00d4ff !important;
  box-shadow: 0 0 10px rgba(0, 212, 255, 0.3);
}

.admin-avatar {
  background: linear-gradient(135deg, rgba(255, 68, 68, 0.5), rgba(255, 170, 0, 0.5)) !important;
  border-color: rgba(255, 170, 0, 0.6) !important;
  box-shadow: 0 0 10px rgba(255, 170, 0, 0.3);
}

.username {
  font-size: 14px;
  font-weight: 500;
  color: #00d4ff;
  text-shadow: 0 0 10px rgba(0, 212, 255, 0.5);
}

.dropdown-icon {
  font-size: 12px;
  color: rgba(0, 212, 255, 0.7);
}

/* 下拉菜单样式 */
:deep(.el-dropdown-menu) {
  background: linear-gradient(180deg, rgba(0, 30, 60, 0.95), rgba(0, 20, 40, 0.98)) !important;
  border: 1px solid rgba(0, 212, 255, 0.3) !important;
  box-shadow: 0 0 30px rgba(0, 212, 255, 0.3) !important;
}

:deep(.el-dropdown-menu__item) {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 12px 20px;
  color: rgba(255, 255, 255, 0.8) !important;
  transition: var(--transition);
}

:deep(.el-dropdown-menu__item:hover) {
  background: rgba(0, 212, 255, 0.2) !important;
  color: #00d4ff !important;
}

:deep(.el-dropdown-menu__item .el-icon) {
  font-size: 16px;
}

.logout-item {
  color: #ff4444 !important;
}

.logout-item:hover {
  background: rgba(255, 68, 68, 0.2) !important;
  color: #ff6666 !important;
}

.el-main {
  padding: 20px;
  min-height: calc(100vh - 70px);
  background: transparent;
}

.login-main {
  padding: 0;
  min-height: 100vh;
}

/* 页面过渡动画 */
.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.3s ease;
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .el-header {
    padding: 0 20px;
  }

  .logo h1 {
    font-size: 16px;
  }

  .nav-item {
    padding: 0 12px;
    font-size: 14px;
  }

  .nav-icon {
    font-size: 16px;
  }

  .username {
    display: none;
  }
}

@media (max-width: 480px) {
  .logo h1 {
    display: none;
  }

  .nav-item span {
    display: none;
  }

  .nav-item {
    padding: 0 16px;
  }

  .el-main {
    padding: 10px;
  }
}
</style>
