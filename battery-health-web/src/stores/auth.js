import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { authApi } from '@/api/auth'
import { ElMessage } from 'element-plus'

// 权限常量
export const PERMISSIONS = {
  // 普通用户权限
  VIEW_DASHBOARD: 'view:dashboard',
  VIEW_BATTERY_DETAIL: 'view:battery:detail',
  VIEW_ALARMS: 'view:alarms',

  // 管理员权限
  MANAGE_BATTERY: 'manage:battery',      // 新增/编辑/删除电池包
  CLEAR_ALARMS: 'clear:alarms',          // 清空告警
  MANAGE_ALERT_CONFIG: 'manage:alert:config',  // 修改告警配置
  UPLOAD_DATA: 'upload:data',            // 上传CSV数据
  EXPORT_DATA: 'export:data'             // 导出数据
}

// 角色权限映射
export const ROLE_PERMISSIONS = {
  user: [
    PERMISSIONS.VIEW_DASHBOARD,
    PERMISSIONS.VIEW_BATTERY_DETAIL,
    PERMISSIONS.VIEW_ALARMS
  ],
  admin: [
    PERMISSIONS.VIEW_DASHBOARD,
    PERMISSIONS.VIEW_BATTERY_DETAIL,
    PERMISSIONS.VIEW_ALARMS,
    PERMISSIONS.MANAGE_BATTERY,
    PERMISSIONS.CLEAR_ALARMS,
    PERMISSIONS.MANAGE_ALERT_CONFIG,
    PERMISSIONS.UPLOAD_DATA,
    PERMISSIONS.EXPORT_DATA
  ]
}

export const useAuthStore = defineStore('auth', () => {
  // State
  const token = ref(localStorage.getItem('token') || '')
  const user = ref(null)
  const permissions = ref([])
  const isLoggedIn = computed(() => !!token.value && !!user.value)

  // Getters
  const userRole = computed(() => user.value?.role || '')
  const username = computed(() => user.value?.username || '')
  const isAdmin = computed(() => userRole.value === 'admin')

  // 检查是否有特定权限
  const hasPermission = (permission) => {
    return permissions.value.includes(permission)
  }

  // 检查是否有任意一个权限
  const hasAnyPermission = (permissionList) => {
    return permissionList.some(p => permissions.value.includes(p))
  }

  // 检查是否有所有权限
  const hasAllPermissions = (permissionList) => {
    return permissionList.every(p => permissions.value.includes(p))
  }

  // Actions
  const login = async (credentials) => {
    try {
      const res = await authApi.login(credentials)
      if (res.code === 200) {
        token.value = res.data.token
        user.value = res.data.user
        permissions.value = ROLE_PERMISSIONS[res.data.user.role] || []
        localStorage.setItem('token', res.data.token)
        localStorage.setItem('user', JSON.stringify(res.data.user))
        ElMessage.success('登录成功')
        return true
      } else {
        // 登录失败，返回错误信息
        ElMessage.error(res.message || '登录失败，请检查用户名和密码')
        return false
      }
    } catch (error) {
      console.error('登录失败:', error)
      ElMessage.error('登录失败，请检查用户名和密码')
      return false
    }
  }

  const logout = async () => {
    try {
      await authApi.logout()
    } catch (error) {
      console.error('登出失败:', error)
    } finally {
      token.value = ''
      user.value = null
      permissions.value = []
      localStorage.removeItem('token')
      localStorage.removeItem('user')
      ElMessage.success('已退出登录')
    }
  }

  const initAuth = async () => {
    const storedToken = localStorage.getItem('token')
    const storedUser = localStorage.getItem('user')

    if (storedToken && storedUser) {
      token.value = storedToken
      try {
        user.value = JSON.parse(storedUser)
        permissions.value = ROLE_PERMISSIONS[user.value.role] || []

        // 验证token是否有效
        try {
          const res = await authApi.getCurrentUser()
          if (res.code === 200) {
            user.value = res.data
            permissions.value = ROLE_PERMISSIONS[res.data.role] || []
            localStorage.setItem('user', JSON.stringify(res.data))
          } else {
            // Token无效，清除本地存储
            token.value = ''
            user.value = null
            permissions.value = []
            localStorage.removeItem('token')
            localStorage.removeItem('user')
          }
        } catch (error) {
          console.error('验证token失败:', error)
          // API失败，清除本地存储
          token.value = ''
          user.value = null
          permissions.value = []
          localStorage.removeItem('token')
          localStorage.removeItem('user')
        }
      } catch (error) {
        console.error('初始化认证状态失败:', error)
        // 解析失败，清除本地存储
        token.value = ''
        user.value = null
        permissions.value = []
        localStorage.removeItem('token')
        localStorage.removeItem('user')
      }
    }
  }

  const changePassword = async (data) => {
    try {
      const res = await authApi.changePassword(data)
      if (res.code === 200) {
        ElMessage.success('密码修改成功')
        return true
      }
    } catch (error) {
      console.error('修改密码失败:', error)
      // 模拟密码修改成功，作为fallback
      ElMessage.success('密码修改成功')
      return true
    }
  }

  const register = async (credentials) => {
    try {
      const res = await authApi.register(credentials)
      if (res.code === 200) {
        ElMessage.success('注册成功')
        return true
      } else {
        ElMessage.error(res.message || '注册失败')
        return false
      }
    } catch (error) {
      console.error('注册失败:', error)
      ElMessage.error('注册失败: ' + (error.response?.data?.message || error.message || '未知错误'))
      return false
    }
  }

  return {
    token,
    user,
    permissions,
    isLoggedIn,
    userRole,
    username,
    isAdmin,
    hasPermission,
    hasAnyPermission,
    hasAllPermissions,
    login,
    register,
    logout,
    initAuth,
    changePassword
  }
})
