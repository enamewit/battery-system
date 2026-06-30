import { createRouter, createWebHistory } from 'vue-router'
import { useAuthStore, PERMISSIONS } from '@/stores/auth'
import { ElMessage } from 'element-plus'

// 路由配置
const routes = [
  {
    path: '/login',
    name: 'login',
    component: () => import('@/views/LoginView.vue'),
    meta: { public: true }
  },
  {
    path: '/register',
    name: 'register',
    component: () => import('@/views/RegisterView.vue'),
    meta: { public: true }
  },
  {
    path: '/',
    name: 'dashboard',
    component: () => import('@/views/Dashboard.vue'),
    meta: {
      permission: PERMISSIONS.VIEW_DASHBOARD,
      title: '仪表盘'
    }
  },
  {
    path: '/battery/:id',
    name: 'batteryDetail',
    component: () => import('@/views/BatteryDetail.vue'),
    meta: {
      permission: PERMISSIONS.VIEW_BATTERY_DETAIL,
      title: '电池详情'
    }
  },
  {
    path: '/battery-management',
    name: 'batteryManagement',
    component: () => import('@/views/BatteryManagement.vue'),
    meta: {
      permission: PERMISSIONS.MANAGE_BATTERY,
      title: '电池包管理',
      adminOnly: true
    }
  },
  {
    path: '/alarms',
    name: 'alarms',
    component: () => import('@/views/AlarmView.vue'),
    meta: {
      permission: PERMISSIONS.VIEW_ALARMS,
      title: '告警管理'
    }
  },
  {
    path: '/alert-config',
    name: 'alertConfig',
    component: () => import('@/views/AlertConfig.vue'),
    meta: {
      permission: PERMISSIONS.MANAGE_ALERT_CONFIG,
      title: '告警配置',
      adminOnly: true
    }
  },
  {
    path: '/data-upload',
    name: 'dataUpload',
    component: () => import('@/views/DataUpload.vue'),
    meta: {
      permission: PERMISSIONS.UPLOAD_DATA,
      title: '数据上传',
      adminOnly: true
    }
  },
  {
    path: '/about',
    name: 'about',
    component: () => import('@/views/AboutView.vue'),
    meta: {
      title: '关于'
    }
  },
  {
    path: '/report',
    name: 'report',
    component: () => import('@/views/ReportView.vue'),
    meta: {
      title: '生成报告'
    }
  },
  {
    path: '/compare',
    name: 'compare',
    component: () => import('@/views/BatteryCompare.vue'),
    meta: {
      title: '电池对比'
    }
  },
  {
  path: '/:pathMatch(.*)*',
    name: 'notFound',
    component: () => import('@/views/NotFound.vue')
  }
]

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes
})

// 路由守卫
router.beforeEach(async (to, from, next) => {
  const authStore = useAuthStore()

  // 初始化认证状态
  if (!authStore.isLoggedIn) {
    await authStore.initAuth()
  }

  // 公开路由直接放行
  if (to.meta.public) {
    // 如果已登录，重定向到首页
    if (authStore.isLoggedIn) {
      next('/')
      return
    }
    next()
    return
  }

  // 需要登录的路由
  if (!authStore.isLoggedIn) {
    ElMessage.warning('请先登录')
    next('/login')
    return
  }

  // 检查权限
  if (to.meta.permission) {
    if (!authStore.hasPermission(to.meta.permission)) {
      ElMessage.error('您没有权限访问此页面')
      next('/')
      return
    }
  }

  // 管理员专属路由
  if (to.meta.adminOnly && !authStore.isAdmin) {
    ElMessage.error('此页面仅限管理员访问')
    next('/')
    return
  }

  next()
})

// 路由后置守卫，设置页面标题
router.afterEach((to) => {
  if (to.meta.title) {
    document.title = `${to.meta.title} - 动力电池健康管理系统`
  } else {
    document.title = '动力电池健康管理系统'
  }
})

export default router
