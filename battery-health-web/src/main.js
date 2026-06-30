import { createApp } from 'vue'
import { createPinia } from 'pinia'
import ElementPlus from 'element-plus'
import 'element-plus/dist/index.css'
import * as ElementPlusIconsVue from '@element-plus/icons-vue'

import App from './App.vue'
import router from './router'
import './styles/element-plus-override.css'

const app = createApp(App)

// 注册 Element Plus 图标
for (const [key, component] of Object.entries(ElementPlusIconsVue)) {
  app.component(key, component)
}

app.use(createPinia())  // 挂载 Pinia 全局状态
app.use(router) // 挂载路由（页面跳转）
app.use(ElementPlus)  // 挂载UI组件库
// 把应用挂载到页面上 → 项目启动
app.mount('#app')
