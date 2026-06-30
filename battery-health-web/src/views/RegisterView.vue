<template>
  <div class="register-container">
    <div class="register-box">
      <div class="register-header">
        <div class="logo">
          <span class="logo-emoji">🔋</span>
        </div>
        <h1>注册账号</h1>
        <p>创建新账号以使用系统</p>
      </div>

      <el-form
        ref="registerFormRef"
        :model="registerForm"
        :rules="registerRules"
        class="register-form"
        @keyup.enter="handleRegister"
      >
        <el-form-item prop="username">
          <el-input
            v-model="registerForm.username"
            placeholder="用户名"
            size="large"
            :prefix-icon="User"
            clearable
          />
        </el-form-item>

        <el-form-item prop="password">
          <el-input
            v-model="registerForm.password"
            type="password"
            placeholder="密码"
            size="large"
            :prefix-icon="Lock"
            show-password
            clearable
          />
        </el-form-item>

        <el-form-item prop="confirmPassword">
          <el-input
            v-model="registerForm.confirmPassword"
            type="password"
            placeholder="确认密码"
            size="large"
            :prefix-icon="Lock"
            show-password
            clearable
          />
        </el-form-item>

        <el-form-item>
          <el-button
            type="primary"
            size="large"
            class="register-button"
            :loading="loading"
            @click="handleRegister"
          >
            注 册
          </el-button>
        </el-form-item>
      </el-form>

      <div class="register-footer">
        <p>已有账号？<a href="/login" class="login-link">立即登录</a></p>
      </div>
    </div>

    <div class="login-footer">
      <p>© 2026 动力电池健康管理系统. All rights reserved.</p>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive } from 'vue'
import { useRouter } from 'vue-router'
import { User, Lock } from '@element-plus/icons-vue'
import { useAuthStore } from '@/stores/auth'
import { ElMessage } from 'element-plus'

const router = useRouter()
const authStore = useAuthStore()
const registerFormRef = ref(null)
const loading = ref(false)

const registerForm = reactive({
  username: '',
  password: '',
  confirmPassword: ''
})

const registerRules = {
  username: [
    { required: true, message: '请输入用户名', trigger: 'blur' },
    { min: 3, max: 20, message: '用户名长度应在3-20个字符之间', trigger: 'blur' }
  ],
  password: [
    { required: true, message: '请输入密码', trigger: 'blur' },
    { min: 6, max: 20, message: '密码长度应在6-20个字符之间', trigger: 'blur' }
  ],
  confirmPassword: [
    { required: true, message: '请确认密码', trigger: 'blur' },
    {
      validator: (rule, value, callback) => {
        if (value !== registerForm.password) {
          callback(new Error('两次输入的密码不一致'))
        } else {
          callback()
        }
      },
      trigger: 'blur'
    }
  ]
}

const handleRegister = async () => {
  if (!registerFormRef.value) return

  await registerFormRef.value.validate(async (valid) => {
    if (valid) {
      loading.value = true
      try {
        const success = await authStore.register(registerForm)
        if (success) {
          ElMessage.success('注册成功，请登录')
          router.push('/login')
        }
      } catch (error) {
        console.error('注册失败:', error)
        ElMessage.error('注册失败: ' + (error.message || '未知错误'))
      } finally {
        loading.value = false
      }
    }
  })
}
</script>

<style scoped>
.register-container {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  background: linear-gradient(180deg, #050814 0%, #0a0e27 50%, #050814 100%);
  padding: 20px;
  position: relative;
  overflow: hidden;
}

.register-container::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background-image:
    radial-gradient(ellipse at 20% 20%, rgba(0, 100, 200, 0.15) 0%, transparent 50%),
    radial-gradient(ellipse at 80% 80%, rgba(0, 212, 255, 0.1) 0%, transparent 50%),
    linear-gradient(rgba(0, 100, 200, 0.03) 1px, transparent 1px),
    linear-gradient(90deg, rgba(0, 100, 200, 0.03) 1px, transparent 1px);
  background-size: 100% 100%, 100% 100%, 50px 50px, 50px 50px;
  pointer-events: none;
}

.register-box {
  background: rgba(0, 30, 60, 0.7);
  border: 1px solid rgba(0, 212, 255, 0.3);
  border-radius: 16px;
  padding: 40px;
  width: 100%;
  max-width: 420px;
  box-shadow: 0 0 40px rgba(0, 212, 255, 0.2), inset 0 1px 0 rgba(255, 255, 255, 0.05);
  backdrop-filter: blur(20px);
  animation: fadeInUp 0.5s ease-out;
  position: relative;
  z-index: 1;
}

.register-box::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 2px;
  background: linear-gradient(90deg, transparent, #00d4ff, transparent);
  border-radius: 16px 16px 0 0;
}

.register-header {
  text-align: center;
  margin-bottom: 32px;
}

.logo {
  margin-bottom: 16px;
}

.logo-emoji {
  font-size: 48px;
  display: inline-block;
  animation: pulse 2s infinite;
  filter: drop-shadow(0 0 20px #00d4ff);
}

.register-header h1 {
  font-size: 24px;
  font-weight: 600;
  background: linear-gradient(90deg, #00d4ff, #00ff88);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
  margin-bottom: 8px;
  letter-spacing: 2px;
}

.register-header p {
  font-size: 14px;
  color: #a0c4e8;
}

.register-form {
  margin-bottom: 24px;
}

.register-button {
  width: 100%;
  font-size: 16px;
  font-weight: 500;
  background: linear-gradient(90deg, #00d4ff, #0099cc);
  border: none;
  box-shadow: 0 0 20px rgba(0, 212, 255, 0.4);
  transition: var(--transition);
}

.register-button:hover {
  box-shadow: 0 0 30px rgba(0, 212, 255, 0.6);
  transform: translateY(-2px);
}

.register-footer {
  text-align: center;
  font-size: 14px;
  color: #a0c4e8;
  margin-top: 16px;
}

.login-link {
  color: #00d4ff;
  text-decoration: none;
  transition: var(--transition);
}

.login-link:hover {
  color: #00ff88;
  text-decoration: underline;
}

.login-footer {
  margin-top: 32px;
  text-align: center;
  color: rgba(160, 196, 232, 0.6);
  font-size: 12px;
  position: relative;
  z-index: 1;
}

@keyframes fadeInUp {
  from {
    opacity: 0;
    transform: translateY(30px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

@keyframes pulse {
  0%, 100% {
    transform: scale(1);
    filter: drop-shadow(0 0 20px #00d4ff);
  }
  50% {
    transform: scale(1.05);
    filter: drop-shadow(0 0 30px #00d4ff);
  }
}

/* Element Plus 样式覆盖 */
:deep(.el-input__wrapper) {
  background-color: rgba(0, 20, 40, 0.6) !important;
  border: 1px solid rgba(0, 212, 255, 0.3) !important;
  box-shadow: none !important;
  transition: var(--transition);
}

:deep(.el-input__wrapper:hover) {
  border-color: rgba(0, 212, 255, 0.5) !important;
}

:deep(.el-input__wrapper.is-focus) {
  border-color: #00d4ff !important;
  box-shadow: 0 0 15px rgba(0, 212, 255, 0.3) !important;
}

:deep(.el-input__inner) {
  color: #ffffff !important;
}

:deep(.el-input__inner::placeholder) {
  color: rgba(160, 196, 232, 0.5) !important;
}

:deep(.el-input__prefix) {
  color: #00d4ff !important;
}

:deep(.el-input__suffix) {
  color: #00d4ff !important;
}

:deep(.el-button--primary) {
  background: linear-gradient(90deg, #00d4ff, #0099cc);
  border: none;
  box-shadow: 0 0 20px rgba(0, 212, 255, 0.4);
}

:deep(.el-button--primary:hover) {
  background: linear-gradient(90deg, #00ff88, #00d4ff);
  box-shadow: 0 0 30px rgba(0, 255, 136, 0.5);
}

/* 响应式设计 */
@media (max-width: 480px) {
  .register-box {
    padding: 32px 24px;
  }

  .register-header h1 {
    font-size: 20px;
  }

  .logo-emoji {
    font-size: 40px;
  }
}
</style>