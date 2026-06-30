import axios from 'axios'

// 创建 axios 实例
const request = axios.create({
  baseURL: '/api',  // 所有请求都会加上 /api 前缀
  timeout: 10000    // 超时时间 10 秒
})

// 请求拦截器（在发送请求前做点什么）
request.interceptors.request.use(
  config => {
    console.log('发送请求:', config.url)
    // 从本地存储获取token
    const token = localStorage.getItem('token')
    if (token) {
      // 添加token到请求头
      config.headers.Authorization = `Bearer ${token}`
    }
    return config
  },
  error => {
    console.error('请求错误:', error)
    return Promise.reject(error)
  }
)

// 响应拦截器（在收到响应后做点什么）
request.interceptors.response.use(
  response => {
    console.log('收到响应:', response.data)
    return response.data
  },
  error => {
    console.error('响应错误:', error)
    return Promise.reject(error)
  }
)

export default request