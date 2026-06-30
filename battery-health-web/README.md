# 动力电池健康管理系统前端

## 项目简介

动力电池健康管理系统前端是一个基于 Vue 3 + Element Plus + ECharts 开发的 Web 应用，用于监控和管理电池包的健康状态。

## 技术栈

- **前端框架**：Vue 3
- **UI 组件库**：Element Plus
- **图表库**：ECharts
- **状态管理**：Pinia
- **HTTP 请求**：Axios
- **构建工具**：Vite

## 核心功能

### 1. 电池包管理
- 新增电池包：手动添加新的电池包到系统中
- 编辑电池包：修改现有电池包的信息
- 删除电池包：从系统中移除电池包
- 查看电池包列表：显示所有电池包的基本信息和状态

### 2. 实时监控
- 电池包详情：查看单个电池包的详细信息，包括 SOC、SOH、电压、电流、温度等
- 数据图表：展示电池包的 SOH 衰减趋势、SOC 变化趋势和功率变化趋势
- 剩余寿命预测：基于历史数据预测电池包的剩余使用寿命

### 3. 告警管理
- 实时告警记录：显示电池包的告警信息
- 告警统计：统计不同等级的告警数量
- 清空告警：标记告警为已解决

### 4. 数据上传
- CSV 文件上传：批量导入电池运行数据
- 数据解析：解析上传的 CSV 文件并存储到数据库
- 实时数据更新：根据上传的数据更新电池的实时状态

### 5. 系统配置
- 告警配置：设置电池告警的阈值和规则

## 项目结构

```
battery-health-web/
├── public/           # 静态资源
├── src/              # 前端主要代码
│   ├── views/        # 页面组件
│   │   ├── LoginView.vue        # 登录页面
│   │   ├── Dashboard.vue        # 仪表盘页面
│   │   ├── BatteryManagement.vue # 电池包管理页面
│   │   ├── BatteryDetail.vue    # 电池包详情页面
│   │   ├── AlarmView.vue        # 告警管理页面
│   │   ├── DataUpload.vue       # 数据上传页面
│   │   ├── AlertConfig.vue      # 告警配置页面
│   │   ├── AboutView.vue        # 关于页面
│   │   └── NotFound.vue         # 404页面
│   ├── api/          # API 调用
│   │   ├── auth.js        # 认证相关 API
│   │   ├── battery.js      # 电池相关 API
│   │   ├── alarm.js        # 告警相关 API
│   │   ├── config.js       # 配置相关 API
│   │   └── mockData.js     # 模拟数据
│   ├── router/       # 路由配置
│   ├── stores/       # 状态管理
│   │   ├── auth.js        # 认证状态管理
│   │   └── counter.js     # 计数器状态管理
│   ├── styles/       # 样式文件
│   │   └── element-plus-override.css # Element Plus 样式覆盖
│   ├── utils/        # 工具类
│   │   └── request.js      # Axios 请求封装
│   ├── App.vue       # 应用根组件
│   └── main.js       # 应用入口文件
├── .editorconfig     # 编辑器配置
├── .gitignore        # Git 忽略文件
├── eslint.config.js  # ESLint 配置
├── index.html        # HTML 模板
├── jsconfig.json     # JavaScript 配置
├── package.json      # 项目依赖
├── package-lock.json # 依赖锁定文件
├── README.md         # 项目说明文档
└── vite.config.js    # Vite 配置
```

## 代码逻辑

### 1. 认证逻辑
- **登录流程**：
  1. 用户输入用户名和密码
  2. 前端调用 `/api/auth/login` 接口
  3. 后端验证用户名和密码
  4. 后端返回 JWT token
  5. 前端存储 token 到本地存储
  6. 前端更新认证状态

- **权限管理**：
  1. 基于角色的权限控制
  2. 管理员和普通用户拥有不同的权限
  3. 使用自定义指令 `v-permission` 控制按钮和页面的显示

### 2. 电池包管理逻辑
- **新增电池包**：
  1. 用户填写电池包信息
  2. 前端验证表单
  3. 前端调用 `/api/batteries` 接口
  4. 后端创建电池包和实时数据记录
  5. 前端更新电池包列表

- **编辑电池包**：
  1. 用户修改电池包信息
  2. 前端验证表单
  3. 前端调用 `/api/batteries/{id}` 接口
  4. 后端更新电池包信息
  5. 前端更新电池包列表

- **删除电池包**：
  1. 用户确认删除操作
  2. 前端调用 `/api/batteries/{id}` 接口
  3. 后端删除电池包及其相关数据
  4. 前端更新电池包列表

### 3. 告警管理逻辑
- **告警生成**：
  1. 后端定时检查电池状态
  2. 后端根据告警规则判断是否需要告警
  3. 如果需要告警，后端生成告警记录
  4. 前端获取告警记录并显示

- **告警处理**：
  1. 用户查看告警记录
  2. 用户点击 "查看详情" 按钮查看电池包详情
  3. 用户点击 "清空告警" 按钮标记告警为已解决

### 4. 数据上传逻辑
- **CSV 文件上传**：
  1. 用户选择 CSV 文件
  2. 前端验证文件格式
  3. 前端调用 `/api/data/upload` 接口
  4. 后端解析 CSV 文件
  5. 后端存储历史数据并更新实时数据
  6. 前端显示上传结果

### 5. 图表数据处理逻辑
- **SOH 衰减趋势**：
  1. 前端请求电池历史数据
  2. 后端返回历史 SOH 数据
  3. 前端使用 ECharts 绘制趋势图
  4. 前端使用线性回归算法预测剩余寿命

  **代码实现**：
  ```javascript
  // 刷新 SOH 图表
  const refreshSOHChart = () => {
    if (!sohChart) return

    const times = getRangeData(historyData.value.times, sohChartRange.value)
    const sohData = getRangeData(historyData.value.soh, sohChartRange.value)

    // 计算预测线
    let predictionData = []
    if (sohData.length >= 3) {
      const x = sohData.map((_, i) => i)
      const { slope, intercept } = linearRegression(x, sohData)
      // 预测未来 20 个点
      const lastX = x.length - 1
      for (let i = 1; i <= 20; i++) {
        const predX = lastX + i
        const predY = slope * predX + intercept
        predictionData.push(predY > 0 ? Math.min(100, predY) : 0)
      }
    }

    const option = {
      tooltip: { trigger: 'axis', backgroundColor: 'rgba(0, 20, 40, 0.9)', borderColor: 'rgba(0, 212, 255, 0.3)', textStyle: { color: '#ffffff' } },
      legend: { data: ['实际 SOH', '预测趋势'], textStyle: { color: '#ffffff' } },
      grid: { left: '8%', right: '8%', containLabel: true },
      xAxis: {
        type: 'category',
        name: '时间',
        data: times.map((_, i) => `${i + 1}`),
        axisLine: { lineStyle: { color: 'rgba(0, 212, 255, 0.3)' } },
        axisLabel: { color: 'rgba(160, 196, 232, 0.8)' },
        splitLine: { lineStyle: { color: 'rgba(0, 212, 255, 0.1)' } }
      },
      yAxis: {
        type: 'value',
        name: 'SOH (%)',
        min: 60,
        max: 100,
        axisLine: { lineStyle: { color: 'rgba(0, 212, 255, 0.3)' } },
        axisLabel: { color: 'rgba(160, 196, 232, 0.8)' },
        splitLine: { lineStyle: { color: 'rgba(0, 212, 255, 0.1)' } }
      },
      series: [
        {
          name: '实际 SOH',
          type: 'line',
          data: sohData,
          smooth: true,
          lineStyle: { color: '#00d4ff', width: 2 },
          areaStyle: { opacity: 0.1, color: '#00d4ff' },
          symbol: 'circle',
          symbolSize: 6,
          itemStyle: { color: '#00d4ff' }
        },
        {
          name: '预测趋势',
          type: 'line',
          data: predictionData,
          lineStyle: { color: '#ffaa00', width: 2, type: 'dashed' },
          symbol: 'none',
          smooth: false,
          itemStyle: { color: '#ffaa00' }
        }
      ]
    }

    sohChart.setOption(option)
  }
  ```

- **SOC 变化趋势**：
  1. 前端请求电池历史数据
  2. 后端返回历史 SOC 数据
  3. 前端使用 ECharts 绘制趋势图

  **代码实现**：
  ```javascript
  // 刷新 SOC 图表
  const refreshSOCChart = () => {
    if (!socChart) return

    const times = getRangeData(historyData.value.times, socChartRange.value)
    const socData = getRangeData(historyData.value.soc, socChartRange.value)

    const option = {
      tooltip: { trigger: 'axis', backgroundColor: 'rgba(0, 20, 40, 0.9)', borderColor: 'rgba(0, 212, 255, 0.3)', textStyle: { color: '#ffffff' } },
      grid: { left: '8%', right: '8%', containLabel: true },
      xAxis: {
        type: 'category',
        name: '时间',
        data: times.map((_, i) => `${i + 1}`),
        axisLine: { lineStyle: { color: 'rgba(0, 212, 255, 0.3)' } },
        axisLabel: { color: 'rgba(160, 196, 232, 0.8)' },
        splitLine: { lineStyle: { color: 'rgba(0, 212, 255, 0.1)' } }
      },
      yAxis: {
        type: 'value',
        name: 'SOC (%)',
        min: 0,
        max: 100,
        axisLine: { lineStyle: { color: 'rgba(0, 212, 255, 0.3)' } },
        axisLabel: { color: 'rgba(160, 196, 232, 0.8)' },
        splitLine: { lineStyle: { color: 'rgba(0, 212, 255, 0.1)' } }
      },
      series: [
        {
          name: 'SOC',
          type: 'line',
          data: socData,
          smooth: true,
          lineStyle: { color: '#00ff88', width: 2 },
          areaStyle: { opacity: 0.1, color: '#00ff88' },
          symbol: 'circle',
          symbolSize: 6,
          itemStyle: { color: '#00ff88' }
        }
      ]
    }

    socChart.setOption(option)
  }
  ```

- **功率变化趋势**：
  1. 前端请求电池历史数据
  2. 后端返回历史功率数据
  3. 前端使用 ECharts 绘制趋势图

  **代码实现**：
  ```javascript
  // 刷新功率图表
  const refreshPowerChart = () => {
    if (!powerChart) return

    const times = historyData.value.times
    const powerData = historyData.value.power

    const option = {
      tooltip: { trigger: 'axis', backgroundColor: 'rgba(0, 20, 40, 0.9)', borderColor: 'rgba(0, 212, 255, 0.3)', textStyle: { color: '#ffffff' } },
      grid: { left: '8%', right: '8%', containLabel: true },
      xAxis: {
        type: 'category',
        name: '时间',
        data: times.map((_, i) => `${i + 1}`),
        axisLine: { lineStyle: { color: 'rgba(0, 212, 255, 0.3)' } },
        axisLabel: { color: 'rgba(160, 196, 232, 0.8)' },
        splitLine: { lineStyle: { color: 'rgba(0, 212, 255, 0.1)' } }
      },
      yAxis: {
        type: 'value',
        name: '功率 (kW)',
        axisLine: { lineStyle: { color: 'rgba(0, 212, 255, 0.3)' } },
        axisLabel: { color: 'rgba(160, 196, 232, 0.8)' },
        splitLine: { lineStyle: { color: 'rgba(0, 212, 255, 0.1)' } }
      },
      series: [
        {
          name: '功率',
          type: 'line',
          data: powerData,
          smooth: true,
          lineStyle: { color: '#ffaa00', width: 2 },
          areaStyle: { opacity: 0.1, color: '#ffaa00' },
          symbol: 'circle',
          symbolSize: 6,
          itemStyle: { color: '#ffaa00' }
        }
      ]
    }

    powerChart.setOption(option)
  }
  ```

## 数学逻辑

### 1. 剩余寿命预测
- **线性回归算法**：
  1. **收集历史 SOH 数据**：从后端获取电池的历史 SOH 数据
  2. **计算线性回归**：使用最小二乘法计算 SOH 随时间的衰减斜率
  3. **预测剩余寿命**：计算 SOH 降到 70% 时的时间点，减去当前时间点得到剩余寿命

  **数学公式**：
  ```
  y = mx + b
  ```
  其中：
  - `y` 是 SOH 值
  - `x` 是时间点（或循环次数）
  - `m` 是斜率（SOH 衰减速率）
  - `b` 是截距

  **代码实现**：
  ```javascript
  // 简单线性回归：计算斜率和截距
  const linearRegression = (x, y) => {
    const n = x.length
    const xMean = x.reduce((a, b) => a + b, 0) / n
    const yMean = y.reduce((a, b) => a + b, 0) / n

    let numerator = 0
    let denominator = 0
    for (let i = 0; i < n; i++) {
      numerator += (x[i] - xMean) * (y[i] - yMean)
      denominator += Math.pow(x[i] - xMean, 2)
    }

    const slope = numerator / denominator
    const intercept = yMean - slope * xMean

    return { slope, intercept }
  }

  // 预测剩余寿命（当 SOH 降到 70% 时的循环次数）
  const predictRUL = (sohData) => {
    if (!sohData || sohData.length < 3) return '数据不足'

    // 创建 x 轴（时间点索引）
    const x = sohData.map((_, i) => i)
    const y = sohData

    const { slope, intercept } = linearRegression(x, y)

    // 如果斜率为正（SOH 在上升），说明数据异常
    if (slope >= 0) return '趋势异常'

    // 计算 SOH 降到 70% 时的 x 值
    // y = slope * x + intercept
    // x = (70 - intercept) / slope
    const targetX = (70 - intercept) / slope

    // 当前已经历的循环次数
    const currentCycles = sohData.length

    // 剩余循环次数
    const remaining = Math.max(0, Math.floor(targetX - currentCycles))

    return remaining > 0 ? `${remaining} 次` : '已低于阈值'
  }
  ```

### 2. 告警判断逻辑
- **SOH 告警**：
  - SOH < 70%：严重退化
  - SOH < 85%：健康衰减
- **温度告警**：
  - 温度 > 55°C：温度异常

  **代码实现**：
  ```java
  // 简单告警判断
  private String evaluateAlarm(BatteryRealtime data) {
      if (data.getSoh() < 70) return "严重退化";
      if (data.getSoh() < 85) return "健康衰减";
      if (data.getTempMax() != null && data.getTempMax() > 55) return "温度异常";
      return "正常";
  }
  ```

### 3. 数据解析逻辑
- **CSV 文件解析**：
  1. 读取 CSV 文件内容
  2. 解析每一行数据，提取电池包编号、SOC、SOH、电压、电流、温度等信息
  3. 验证数据的有效性
  4. 存储数据到数据库

  **代码实现**：
  ```java
  /**
   * 解析 CSV 一行数据
   */
  private BatteryHistory parseCSVLine(String line, int lineNumber) {
      // CSV 格式: pack_code,soc,soh,voltage,current,record_time,temp_max,temp_min,internal_resistance
      String[] fields = line.split(",");

      if (fields.length < 6) {
          throw new RuntimeException("字段不足，至少需要6个字段");
      }

      BatteryHistory history = new BatteryHistory();

      // 1. 获取或创建电池包
      String packCode = fields[0].trim();
      LambdaQueryWrapper<BatteryPack> packWrapper = new LambdaQueryWrapper<>();
      packWrapper.eq(BatteryPack::getPackCode, packCode);
      BatteryPack pack = batteryPackMapper.selectOne(packWrapper);
      if (pack == null) {
          // 自动创建新电池包
          pack = new BatteryPack();
          pack.setPackCode(packCode);
          pack.setPackType("pack");
          pack.setTotalCapacity(100.0);
          pack.setInitialSoh(100.0);
          batteryPackMapper.insert(pack);
      }
      history.setPackId(pack.getId());

      // 2. 解析数值字段
      history.setSoc(parseDouble(fields[1]));
      history.setSoh(parseDouble(fields[2]));
      history.setVoltage(parseDouble(fields[3]));
      history.setCurrent(parseDouble(fields[4]));
      history.setPower(history.getVoltage() * history.getCurrent() / 1000); // 计算功率

      // 3. 解析时间
      String timeStr = fields[5].trim();
      history.setRecordTime(LocalDateTime.parse(timeStr, DATE_FORMATTER));

      // 4. 可选字段
      if (fields.length > 6 && !fields[6].trim().isEmpty()) {
          history.setTempMax(parseDouble(fields[6]));
      }
      if (fields.length > 7 && !fields[7].trim().isEmpty()) {
          history.setTempMin(parseDouble(fields[7]));
      }
      if (fields.length > 8 && !fields[8].trim().isEmpty()) {
          history.setInternalResistance(parseDouble(fields[8]));
      }

      return history;
  }
  ```

## 项目配置

### 后端 API 配置
在 `vite.config.js` 文件中配置后端 API 地址：

```javascript
server: {
  port: 5173,
  proxy: {
    '/api': {
      target: 'http://localhost:8081',  // 后端地址
      changeOrigin: true,
      rewrite: (path) => path.replace(/^\/api/, '')  // 去掉 /api 前缀
    }
  }
}
```

## 项目启动

### 安装依赖

```bash
npm install
```

### 开发模式启动

```bash
npm run dev
```

### 生产模式构建

```bash
npm run build
```

### 代码检查

```bash
npm run lint
```

## 测试账号

- **管理员**：admin / admin123
- **普通用户**：user / user123

## 浏览器兼容性

- **推荐浏览器**：Chrome、Edge、Firefox 等现代浏览器
- **最低支持**：Chrome 60+、Edge 79+、Firefox 55+

## 开发工具推荐

- **IDE**：Visual Studio Code + Vue (Official) 插件
- **浏览器开发者工具**：Vue.js devtools

## 系统实现详解

### 1. 前端实现

#### 1.1 认证系统实现
- **登录流程**：
  1. 用户在登录页面输入用户名和密码
  2. 前端调用 `authApi.login()` 方法发送登录请求
  3. 后端验证用户名和密码，返回 JWT token
  4. 前端将 token 存储到本地存储，并更新认证状态
  5. 前端跳转到仪表盘页面

  **代码实现**：
  ```javascript
  // 登录处理
  const handleLogin = async () => {
    if (!loginFormRef.value) return

    await loginFormRef.value.validate(async (valid) => {
      if (valid) {
        loading.value = true
        try {
          const success = await authStore.login(loginForm)
          if (success) {
            router.push('/')
          }
        } catch (error) {
          console.error('登录失败:', error)
          ElMessage.error('登录失败，请检查用户名和密码')
        } finally {
          loading.value = false
        }
      }
    })
  }
  ```

#### 1.2 电池包管理实现
- **新增电池包**：
  1. 用户点击 "新增电池包" 按钮
  2. 前端打开新增电池包对话框
  3. 用户填写电池包信息
  4. 前端验证表单
  5. 前端调用 `batteryApi.create()` 方法发送创建请求
  6. 后端创建电池包和实时数据记录
  7. 前端更新电池包列表

  **代码实现**：
  ```javascript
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
  ```

#### 1.3 告警管理实现
- **告警列表获取**：
  1. 前端在组件挂载时调用 `loadAlarms()` 方法
  2. 前端调用 `alarmApi.getList()` 方法获取告警列表
  3. 后端返回告警记录
  4. 前端显示告警列表和统计信息

  **代码实现**：
  ```javascript
  // 加载告警列表
  const loadAlarms = async () => {
    try {
      const res = await alarmApi.getList()
      if (res.code === 200) {
        alarmList.value = res.data
      }
    } catch (error) {
      console.error('加载告警列表失败:', error)
    }
  }
  ```

#### 1.4 数据上传实现
- **CSV 文件上传**：
  1. 用户点击 "选择文件" 按钮选择 CSV 文件
  2. 前端验证文件格式
  3. 前端调用 `dataApi.upload()` 方法上传文件
  4. 后端解析 CSV 文件并存储数据
  5. 前端显示上传结果

  **代码实现**：
  ```javascript
  // 上传文件
  const handleUpload = async () => {
    if (!file.value) {
      ElMessage.warning('请选择文件')
      return
    }

    uploadLoading.value = true
    try {
      const formData = new FormData()
      formData.append('file', file.value)

      const res = await dataApi.upload(formData)
      if (res.code === 200) {
        ElMessage.success('上传成功')
        uploadResult.value = res.data
        // 刷新电池列表
        loadBatteryList()
      } else {
        ElMessage.error(res.message || '上传失败')
      }
    } catch (error) {
      console.error('上传失败:', error)
      ElMessage.error('上传失败，请检查文件格式')
    } finally {
      uploadLoading.value = false
    }
  }
  ```

### 2. 后端实现

#### 2.1 电池包管理实现
- **创建电池包**：
  1. 后端接收 `POST /batteries` 请求
  2. 后端创建电池包记录
  3. 后端创建对应的实时数据记录
  4. 后端返回创建结果

  **代码实现**：
  ```java
  @Override
  public BatteryPack createBattery(BatteryPackCreateDTO batteryPackDTO) {
      // 创建电池包实体
      BatteryPack batteryPack = new BatteryPack();
      batteryPack.setPackCode(batteryPackDTO.getPackCode());
      batteryPack.setCreatedAt(LocalDateTime.now());
      batteryPack.setUpdatedAt(LocalDateTime.now());
      
      // 插入数据库
      batteryPackMapper.insert(batteryPack);
      
      // 创建对应的实时数据记录
      BatteryRealtime realtime = new BatteryRealtime();
      realtime.setPackId(batteryPack.getId());
      realtime.setSoc(batteryPackDTO.getSoc());
      realtime.setSoh(batteryPackDTO.getSoh());
      realtime.setVoltage(batteryPackDTO.getVoltage());
      realtime.setCurrent(batteryPackDTO.getCurrent());
      realtime.setPower(batteryPackDTO.getVoltage() * batteryPackDTO.getCurrent());  // 计算功率
      realtime.setTempMax(batteryPackDTO.getTemperature());
      realtime.setTempMin(batteryPackDTO.getTemperature() - 5.0);
      realtime.setInternalResistance(0.5);  // 默认内阻
      realtime.setAlarmStatus(batteryPackDTO.getAlarmStatus());
      realtime.setRecordTime(LocalDateTime.now());
      
      batteryRealtimeMapper.insert(realtime);
      
      return batteryPack;
  }
  ```

#### 2.2 告警生成实现
- **告警判断**：
  1. 后端在更新实时数据时调用 `evaluateAlarm()` 方法
  2. 后端根据 SOH 和温度判断是否需要告警
  3. 后端更新电池的告警状态

  **代码实现**：
  ```java
  // 简单告警判断
  private String evaluateAlarm(BatteryRealtime data) {
      if (data.getSoh() < 70) return "严重退化";
      if (data.getSoh() < 85) return "健康衰减";
      if (data.getTempMax() != null && data.getTempMax() > 55) return "温度异常";
      return "正常";
  }
  ```

#### 2.3 电池健康评分标准

系统采用多维健康评估模型，通过雷达图展示电池在五个维度的健康状态：

##### 评分维度说明

**1. 容量保持率**
- **定义**：电池当前可用容量与初始容量的比值
- **计算**：基于SOH（健康状态）数据
- **意义**：反映电池容量衰减程度，是电池健康最核心的指标
- **评分公式**：`容量保持率 = 平均SOH`

**2. 功率保持率**
- **定义**：电池当前最大输出功率能力
- **计算**：通常与容量保持率相关，但受内阻影响更大
- **意义**：影响电池的充放电性能和动力输出
- **评分公式**：`功率保持率 = min(100, 平均SOH * 0.95)`

**3. 内阻增长**
- **定义**：电池内部电阻相对于初始状态的增长程度
- **计算**：基于内阻测量数据，转换为健康度评分
- **意义**：内阻增长会导致发热增加、效率降低
- **评分公式**：`内阻增长评分 = min(100, 100 - (100 - 平均SOH) * 0.8)`

**4. 温升特性**
- **定义**：电池在工作过程中的温度变化情况
- **计算**：基于温度传感器数据，分析温升速率和最高温度
- **意义**：反映电池的热管理性能和安全性
- **当前实现**：使用模拟数据 `75 + random(0-15)`

**5. 均衡度**
- **定义**：电池组中各单体电池之间的一致性
- **计算**：基于电压、温度等参数的离散程度
- **意义**：影响电池组的整体性能和寿命
- **当前实现**：使用模拟数据 `70 + random(0-20)`

##### 综合评分计算

```java
// 根据实际数据计算各维度得分（0-100）
List<Double> scores = new ArrayList<>();
scores.add(avgSOH);                              // 容量保持率 = 平均SOH
scores.add(Math.min(100, avgSOH * 0.95));        // 功率保持率
scores.add(Math.min(100, 100 - (100 - avgSOH) * 0.8)); // 内阻增长
scores.add(75 + Math.random() * 15);              // 温升特性（模拟）
scores.add(70 + Math.random() * 20);              // 均衡度（模拟）
```

##### 改进方向

1. **温升特性**：基于实际温度历史数据计算温升速率和热稳定性
2. **均衡度**：基于单体电压差异、温度差异计算一致性指数
3. **功率保持率**：基于实际功率测试数据，考虑内阻对功率的影响
4. **内阻增长**：基于实际内阻测量数据，建立内阻增长模型

#### 2.4 数据上传实现
- **CSV 文件解析**：
  1. 后端接收 `POST /data/upload` 请求
  2. 后端解析 CSV 文件
  3. 后端存储历史数据
  4. 后端更新实时数据
  5. 后端返回上传结果

  **代码实现**：
  ```java
  @Override
  public UploadResultDTO processCSV(MultipartFile file) {
      UploadResultDTO result = new UploadResultDTO();
      result.setFileName(file.getOriginalFilename());

      List<String> errors = new ArrayList<>();
      List<BatteryHistory> historyList = new ArrayList<>();
      int lineNumber = 0;

      try (BufferedReader reader = new BufferedReader(
              new InputStreamReader(file.getInputStream(), StandardCharsets.UTF_8))) {

          String line;
          boolean isHeader = true;

          while ((line = reader.readLine()) != null) {
              lineNumber++;

              // 跳过表头
              if (isHeader) {
                  isHeader = false;
                  continue;
              }

              // 跳过空行
              if (line.trim().isEmpty()) {
                  continue;
              }

              try {
                  // 解析 CSV 行
                  BatteryHistory history = parseCSVLine(line, lineNumber);
                  if (history != null) {
                      historyList.add(history);
                      result.setSuccessCount(result.getSuccessCount() + 1);
                  }
              } catch (Exception e) {
                  errors.add("第 " + lineNumber + " 行: " + e.getMessage());
                  result.setFailCount(result.getFailCount() + 1);
              }
          }

          result.setTotal(result.getSuccessCount() + result.getFailCount());
          result.setErrors(errors);

          // 批量插入历史数据
          if (!historyList.isEmpty()) {
              saveHistoryData(historyList);
              // 更新最新数据到实时表
              updateRealtimeData(historyList);
          }

      } catch (Exception e) {
          errors.add("文件读取失败: " + e.getMessage());
          result.setFailCount(result.getTotal());
          result.setErrors(errors);
      }

      return result;
  }
  ```

### 3. 前后端交互流程

#### 3.1 电池包管理流程
1. 前端请求电池包列表
2. 后端返回电池包列表数据
3. 前端显示电池包列表
4. 用户点击 "新增电池包" 按钮
5. 前端打开新增电池包对话框
6. 用户填写电池包信息
7. 前端验证表单并发送创建请求
8. 后端创建电池包和实时数据记录
9. 前端更新电池包列表

#### 3.2 告警管理流程
1. 前端请求告警列表
2. 后端返回告警记录
3. 前端显示告警列表和统计信息
4. 用户点击 "查看详情" 按钮
5. 前端跳转到电池包详情页面
6. 用户点击 "清空告警" 按钮
7. 前端发送清空告警请求
8. 后端标记告警为已解决
9. 前端更新告警列表

#### 3.3 数据上传流程
1. 用户选择 CSV 文件
2. 前端验证文件格式
3. 前端发送上传请求
4. 后端解析 CSV 文件
5. 后端存储历史数据
6. 后端更新实时数据
7. 后端返回上传结果
8. 前端显示上传结果
9. 前端刷新电池包列表

### 4. 系统架构

#### 4.1 前端架构
- **组件层**：负责页面渲染和用户交互
- **API 层**：负责与后端通信
- **状态管理**：负责管理全局状态
- **工具层**：提供通用工具函数

#### 4.2 后端架构
- **控制器层**：处理 HTTP 请求
- **服务层**：实现业务逻辑
- **数据访问层**：操作数据库
- **实体层**：定义数据模型
- **DTO 层**：定义数据传输对象
- **工具层**：提供通用工具函数

### 5. 关键功能实现

#### 5.1 剩余寿命预测
- **实现方法**：使用线性回归算法分析历史 SOH 数据，预测 SOH 降到 70% 时的时间点
- **核心算法**：最小二乘法计算线性回归斜率和截距
- **预测逻辑**：根据线性回归模型计算 SOH 降到 70% 时的时间点，减去当前时间点得到剩余寿命

#### 5.2 告警管理
- **实现方法**：基于阈值的告警判断
- **告警规则**：
  - SOH < 70%：严重退化
  - SOH < 85%：健康衰减
  - 温度 > 55°C：温度异常
- **告警处理**：前端显示告警记录，用户可以查看详情或清空告警

#### 5.3 数据可视化
- **实现方法**：使用 ECharts 绘制趋势图
- **图表类型**：
  - SOH 衰减趋势图
  - SOC 变化趋势图
  - 功率变化趋势图
- **交互功能**：支持时间范围选择和预测趋势显示

## 系统详细实现

### 1. 前端路由配置

前端使用 Vue Router 进行路由管理，主要路由配置如下：

**代码实现**：
```javascript
import { createRouter, createWebHistory } from 'vue-router'
import LoginView from '../views/LoginView.vue'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/',
      name: 'dashboard',
      component: () => import('../views/Dashboard.vue'),
      meta: { requiresAuth: true }
    },
    {
      path: '/login',
      name: 'login',
      component: LoginView
    },
    {
      path: '/battery',
      name: 'battery-management',
      component: () => import('../views/BatteryManagement.vue'),
      meta: { requiresAuth: true }
    },
    {
      path: '/battery/:id',
      name: 'battery-detail',
      component: () => import('../views/BatteryDetail.vue'),
      meta: { requiresAuth: true }
    },
    {
      path: '/alarm',
      name: 'alarm',
      component: () => import('../views/AlarmView.vue'),
      meta: { requiresAuth: true }
    },
    {
      path: '/data',
      name: 'data-upload',
      component: () => import('../views/DataUpload.vue'),
      meta: { requiresAuth: true, requiresAdmin: true }
    },
    {
      path: '/config',
      name: 'alert-config',
      component: () => import('../views/AlertConfig.vue'),
      meta: { requiresAuth: true, requiresAdmin: true }
    },
    {
      path: '/about',
      name: 'about',
      component: () => import('../views/AboutView.vue'),
      meta: { requiresAuth: true }
    },
    {
      path: '/:pathMatch(.*)*',
      name: 'not-found',
      component: () => import('../views/NotFound.vue')
    }
  ]
})

// 路由守卫
router.beforeEach((to, from, next) => {
  const token = localStorage.getItem('token')
  const requiresAuth = to.meta.requiresAuth
  const requiresAdmin = to.meta.requiresAdmin

  if (requiresAuth && !token) {
    next('/login')
  } else if (requiresAdmin) {
    // 检查是否为管理员
    const userStr = localStorage.getItem('user')
    if (userStr) {
      const user = JSON.parse(userStr)
      if (user.role === 'admin') {
        next()
      } else {
        next('/')
      }
    } else {
      next('/login')
    }
  } else {
    next()
  }
})

export default router
```

### 2. 前端状态管理

前端使用 Pinia 进行状态管理，主要状态包括认证状态、电池数据状态等。

**代码实现**：
```javascript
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
        const res = await authApi.getCurrentUser()
        if (res.code === 200) {
          user.value = res.data
          permissions.value = ROLE_PERMISSIONS[res.data.role] || []
          localStorage.setItem('user', JSON.stringify(res.data))
        }
      } catch (error) {
        console.error('初始化认证状态失败:', error)
        // 即使API失败，也使用本地存储的用户信息
        try {
          user.value = JSON.parse(storedUser)
          permissions.value = ROLE_PERMISSIONS[user.value.role] || []
        } catch (e) {
          // 解析失败，清除本地存储
          token.value = ''
          user.value = null
          permissions.value = []
          localStorage.removeItem('token')
          localStorage.removeItem('user')
        }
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
      ElMessage.error('修改密码失败')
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
    logout,
    initAuth,
    changePassword
  }
})
```

### 3. 后端数据库设计

后端使用 MySQL 数据库，主要表结构如下：

#### 3.1 电池包表 (`battery_pack`)
| 字段名 | 数据类型 | 描述 |
| :--- | :--- | :--- |
| `id` | `BIGINT` | 主键，自增 |
| `pack_code` | `VARCHAR(50)` | 电池包编号 |
| `pack_type` | `VARCHAR(20)` | 电池包类型 |
| `total_capacity` | `DOUBLE` | 标称容量 |
| `initial_soh` | `DOUBLE` | 初始SOH |
| `created_at` | `DATETIME` | 创建时间 |
| `updated_at` | `DATETIME` | 更新时间 |

#### 3.2 实时数据表 (`battery_realtime`)
| 字段名 | 数据类型 | 描述 |
| :--- | :--- | :--- |
| `id` | `BIGINT` | 主键，自增 |
| `pack_id` | `BIGINT` | 电池包ID，外键 |
| `soc` | `DOUBLE` | 荷电状态 |
| `soh` | `DOUBLE` | 健康状态 |
| `voltage` | `DOUBLE` | 电压 |
| `current` | `DOUBLE` | 电流 |
| `power` | `DOUBLE` | 功率 |
| `temp_max` | `DOUBLE` | 最高温度 |
| `temp_min` | `DOUBLE` | 最低温度 |
| `internal_resistance` | `DOUBLE` | 内阻 |
| `alarm_status` | `VARCHAR(20)` | 告警状态 |
| `record_time` | `DATETIME` | 记录时间 |

#### 3.3 历史数据表 (`battery_history`)
| 字段名 | 数据类型 | 描述 |
| :--- | :--- | :--- |
| `id` | `BIGINT` | 主键，自增 |
| `pack_id` | `BIGINT` | 电池包ID，外键 |
| `soc` | `DOUBLE` | 荷电状态 |
| `soh` | `DOUBLE` | 健康状态 |
| `voltage` | `DOUBLE` | 电压 |
| `current` | `DOUBLE` | 电流 |
| `power` | `DOUBLE` | 功率 |
| `temp_max` | `DOUBLE` | 最高温度 |
| `temp_min` | `DOUBLE` | 最低温度 |
| `internal_resistance` | `DOUBLE` | 内阻 |
| `record_time` | `DATETIME` | 记录时间 |

#### 3.4 告警记录表 (`alarm_record`)
| 字段名 | 数据类型 | 描述 |
| :--- | :--- | :--- |
| `id` | `BIGINT` | 主键，自增 |
| `pack_id` | `BIGINT` | 电池包ID，外键 |
| `alarm_level` | `VARCHAR(20)` | 告警等级 |
| `alarm_label` | `VARCHAR(100)` | 告警标签 |
| `alarm_reason` | `VARCHAR(255)` | 告警原因 |
| `resolved` | `TINYINT` | 是否已解决 |
| `created_at` | `DATETIME` | 创建时间 |
| `resolved_at` | `DATETIME` | 解决时间 |

#### 3.5 用户表 (`user`)
| 字段名 | 数据类型 | 描述 |
| :--- | :--- | :--- |
| `id` | `BIGINT` | 主键，自增 |
| `username` | `VARCHAR(50)` | 用户名 |
| `password` | `VARCHAR(100)` | 密码（加密） |
| `role` | `VARCHAR(20)` | 角色 |
| `status` | `TINYINT` | 状态 |
| `created_at` | `DATETIME` | 创建时间 |
| `updated_at` | `DATETIME` | 更新时间 |

### 4. 后端 API 接口设计

后端提供 RESTful API 接口，主要接口如下：

#### 4.1 认证接口
- `POST /auth/login`：用户登录
- `POST /auth/logout`：用户登出
- `GET /auth/current`：获取当前用户信息
- `PUT /auth/password`：修改密码

#### 4.2 电池包接口
- `GET /batteries`：获取电池包列表
- `GET /batteries/{id}`：获取电池包详情
- `GET /batteries/{id}/realtime`：获取电池包实时数据
- `GET /batteries/{id}/history`：获取电池包历史数据
- `POST /batteries`：创建电池包
- `PUT /batteries/{id}`：更新电池包
- `DELETE /batteries/{id}`：删除电池包

#### 4.3 告警接口
- `GET /alarms`：获取告警列表
- `DELETE /alarms`：清空告警

#### 4.4 数据上传接口
- `POST /data/upload`：上传 CSV 数据

#### 4.5 统计接口
- `GET /batteries/statistics/soh`：获取 SOH 分布统计
- `GET /batteries/statistics/health`：获取健康雷达数据

### 5. 系统安全性考虑

#### 5.1 前端安全
- **认证与授权**：使用 JWT 进行身份认证，基于角色的权限控制
- **输入验证**：对所有用户输入进行验证，防止 XSS 攻击
- **CSRF 保护**：使用 token 防止 CSRF 攻击
- **敏感信息保护**：不在前端存储敏感信息

#### 5.2 后端安全
- **密码加密**：使用 BCrypt 对密码进行加密存储
- **SQL 注入防护**：使用 MyBatis Plus 的参数化查询，防止 SQL 注入
- **XSS 防护**：对输入数据进行过滤，防止 XSS 攻击
- **CORS 配置**：配置适当的 CORS 策略，允许前端访问
- **请求限流**：对 API 请求进行限流，防止暴力攻击
- **日志记录**：记录关键操作日志，便于审计和排查问题

### 6. 系统性能优化

#### 6.1 前端优化
- **代码分割**：使用 Vue 3 的动态导入，实现代码分割，减少初始加载时间
- **缓存策略**：对静态资源和 API 响应进行缓存，提高加载速度
- **按需加载**：按需加载组件和资源，减少初始加载时间
- **虚拟滚动**：对长列表使用虚拟滚动，提高渲染性能
- **图片优化**：对图片进行压缩和懒加载，减少带宽消耗

#### 6.2 后端优化
- **数据库优化**：使用索引优化查询性能，合理设计表结构
- **缓存**：使用 Redis 缓存热点数据，减少数据库查询
- **连接池**：使用数据库连接池，提高数据库连接效率
- **异步处理**：对耗时操作使用异步处理，提高系统响应速度
- **批量操作**：对批量数据操作使用批量处理，减少数据库交互次数

### 7. 系统扩展性考虑

#### 7.1 前端扩展性
- **组件化设计**：使用组件化开发，提高代码复用性和可维护性
- **插件化架构**：支持插件扩展，便于功能扩展
- **主题系统**：支持主题切换，满足不同用户的需求
- **国际化**：支持多语言，便于国际化部署

#### 7.2 后端扩展性
- **模块化设计**：使用模块化设计，便于功能扩展
- **微服务架构**：支持微服务拆分，提高系统 scalability
- **API 版本控制**：使用 API 版本控制，便于 API 演进
- **配置中心**：使用配置中心，便于配置管理和动态调整
- **服务发现**：支持服务发现，便于服务管理和负载均衡

### 8. 系统部署与维护

#### 8.1 部署方式
- **前端部署**：
  1. 构建前端项目：`npm run build`
  2. 将构建产物部署到 Nginx 或其他 Web 服务器
  3. 配置 Nginx 反向代理，将 API 请求转发到后端服务

- **后端部署**：
  1. 构建后端项目：`mvn clean package`
  2. 将构建产物部署到 Tomcat 或使用 Docker 容器化部署
  3. 配置数据库连接和其他环境变量

#### 8.2 维护建议
- **定期备份**：定期备份数据库和配置文件
- **日志管理**：配置日志管理系统，便于排查问题
- **监控系统**：部署监控系统，实时监控系统运行状态
- **性能优化**：定期分析系统性能，进行优化
- **安全审计**：定期进行安全审计，发现和修复安全漏洞

### 9. 未来规划

本毕业设计规划目标清晰、任务具体，能够在规定周期内顺利完成，未来可在此基础上进行功能拓展与深度优化:

1. **预测算法优化**：实现基于线性回归和决策树的混合预测模型，提高剩余寿命预测的准确性，作为毕业设计的核心算法实验
2. **实时监控增强**：增加环境温度、湿度数据采集与展示功能，实现更全面的实时监控，丰富毕业设计的功能点
3. **智能告警系统**：基于规则和简单统计方法的智能告警系统，减少误报和漏报，作为毕业设计的核心功能之一
4. **响应式移动界面**：优化现有Web界面的响应式设计，确保在手机、平板等移动设备上的良好显示效果，展示前端开发能力
5. **数据可视化扩展**：增加热力图、散点图等图表类型，展示不同维度的电池数据，增强数据可视化能力
6. **用户体验优化**：改进用户界面交互设计，提高操作便捷性和视觉体验，展示前端设计能力
7. **系统测试与验证**：进行功能测试、性能测试和用户测试，验证系统的稳定性和可靠性，形成完整的测试报告
8. **毕业设计文档完善**：按照毕业设计要求，完成详细的需求分析、系统设计、实现方案、测试报告和技术总结等文档，确保文档质量符合毕业设计标准
9. **技术创新点提炼**：总结系统中的技术创新点和实现难点，为毕业设计答辩做好准备

## 系统逻辑整理

### 1. 认证系统逻辑

**功能说明**：实现用户登录、注销和权限管理，确保系统安全访问。

**实现逻辑**：
1. **登录流程**：
   - 用户输入用户名和密码
   - 前端调用 `/api/auth/login` 接口
   - 后端验证用户名和密码
   - 后端返回 JWT token
   - 前端存储 token 到本地存储
   - 前端更新认证状态

2. **权限管理**：
   - 基于角色的权限控制（admin/user）
   - 使用 Pinia 管理认证状态和权限
   - 路由守卫控制页面访问权限
   - 自定义指令 `v-permission` 控制按钮显示

**为什么这样设计**：
- JWT token 无状态，便于系统水平扩展
- 本地存储 token 实现持久化登录状态
- 基于角色的权限控制满足不同用户的访问需求
- 前端权限控制提升用户体验和系统安全性

### 2. 电池包管理逻辑

**功能说明**：管理电池包的基本信息，包括新增、编辑、删除和列表查看。

**实现逻辑**：
1. **新增电池包**：
   - 用户填写电池包信息
   - 前端验证表单
   - 前端调用 `/api/batteries` 接口
   - 后端创建电池包和实时数据记录
   - 前端更新电池包列表

2. **编辑电池包**：
   - 用户修改电池包信息
   - 前端验证表单
   - 前端调用 `/api/batteries/{id}` 接口
   - 后端更新电池包信息
   - 前端更新电池包列表

3. **删除电池包**：
   - 用户确认删除操作
   - 前端调用 `/api/batteries/{id}` 接口
   - 后端删除电池包及其相关数据
   - 前端更新电池包列表

**为什么这样设计**：
- 集中管理电池包信息，便于系统统一维护
- 自动创建实时数据记录，确保数据完整性
- 前端表单验证提高数据质量
- 后端数据一致性保证系统可靠性

### 3. 实时监控逻辑

**功能说明**：实时监控电池包的运行状态，包括SOC、SOH、电压、电流、温度等参数。

**实现逻辑**：
1. **数据获取**：
   - 前端调用 `/api/batteries/{id}/realtime` 接口
   - 后端返回电池实时数据
   - 前端显示实时数据和状态

2. **历史数据展示**：
   - 前端调用 `/api/batteries/{id}/history` 接口
   - 后端返回历史数据
   - 前端使用 ECharts 绘制趋势图
   - 前端实现时间范围选择功能

3. **剩余寿命预测**：
   - 前端获取历史 SOH 数据
   - 前端使用线性回归算法计算 SOH 衰减趋势
   - 前端预测 SOH 降到 70% 时的时间点
   - 前端显示剩余寿命预测结果

**为什么这样设计**：
- 实时数据展示确保及时掌握电池状态
- 历史趋势分析帮助了解电池性能变化
- 线性回归预测为电池维护提供参考
- 时间范围选择满足不同分析需求

### 4. 告警管理逻辑

**功能说明**：监控电池异常状态，生成告警记录并提供处理机制。

**实现逻辑**：
1. **告警生成**：
   - 后端定时检查电池状态
   - 后端根据告警规则判断是否需要告警
   - 如果需要告警，后端生成告警记录
   - 前端获取告警记录并显示

2. **告警处理**：
   - 用户查看告警记录
   - 用户点击 "查看详情" 按钮查看电池包详情
   - 用户点击 "清空告警" 按钮标记告警为已解决
   - 前端调用 `/api/alarms` 接口
   - 后端标记告警为已解决
   - 前端更新告警列表

**为什么这样设计**：
- 自动告警确保及时发现异常
- 分级告警提高告警处理效率
- 告警详情查看便于问题定位
- 告警清空机制保持系统整洁

### 5. 数据上传逻辑

**功能说明**：支持批量导入电池运行数据，更新电池状态。

**实现逻辑**：
1. **CSV 文件上传**：
   - 用户选择 CSV 文件
   - 前端验证文件格式
   - 前端调用 `/api/data/upload` 接口
   - 后端解析 CSV 文件
   - 后端存储历史数据并更新实时数据
   - 前端显示上传结果

2. **网络数据获取**：
   - 用户选择数据源（如 NASA 数据集）
   - 前端调用数据获取服务
   - 前端获取数据并显示预览
   - 用户确认后上传数据
   - 前端调用 `/api/data/upload` 接口
   - 后端存储数据并更新电池状态

**为什么这样设计**：
- CSV 文件上传支持批量数据导入
- 网络数据获取提供真实数据集测试
- 数据预览提高用户体验
- 自动更新实时数据确保数据一致性

### 6. 数据分析逻辑

**功能说明**：分析电池的健康状态，生成 SOH 分布和健康雷达图。

**实现逻辑**：
1. **SOH 分布分析**：
   - 前端调用 `/api/batteries/statistics/soh` 接口
   - 后端计算各 SOH 区间的电池数量
   - 前端使用 ECharts 绘制分布图

2. **健康雷达分析**：
   - 前端调用 `/api/batteries/statistics/health` 接口
   - 后端计算电池在五个维度的健康评分
   - 前端使用 ECharts 绘制雷达图

**为什么这样设计**：
- SOH 分布帮助了解电池整体健康状况
- 多维健康评估提供全面的电池健康分析
- 可视化图表提高数据可读性
- 数据统计为决策提供参考

### 7. 系统配置逻辑

**功能说明**：配置系统参数，如告警阈值和规则。

**实现逻辑**：
1. **告警配置**：
   - 用户修改告警阈值和规则
   - 前端验证配置
   - 前端调用 `/api/config/alert` 接口
   - 后端存储配置
   - 前端显示保存结果

**为什么这样设计**：
- 灵活的配置满足不同场景需求
- 集中管理配置提高系统可维护性
- 前端验证确保配置有效性
- 实时保存确保配置及时生效

## 技术实现细节

### 1. 前端技术实现

**核心技术栈**：Vue 3 + Element Plus + ECharts + Pinia + Axios

**关键实现**：
- **组件化设计**：将页面拆分为可复用组件，提高代码复用性
- **响应式布局**：使用 Element Plus 的响应式布局，适配不同屏幕尺寸
- **数据可视化**：使用 ECharts 实现各种图表，展示电池数据
- **状态管理**：使用 Pinia 管理全局状态，如认证状态和电池数据
- **API 调用**：使用 Axios 封装 HTTP 请求，处理请求和响应

**文件结构**：
- `views/`：页面组件
- `api/`：API 调用封装
- `router/`：路由配置
- `stores/`：状态管理
- `utils/`：工具函数
- `styles/`：样式文件

### 2. 后端技术实现

**核心技术栈**：Spring Boot + MyBatis Plus + MySQL + Spring Security

**关键实现**：
- **RESTful API**：实现 RESTful 风格的 API 接口
- **数据访问**：使用 MyBatis Plus 操作数据库，提高开发效率
- **安全认证**：使用 Spring Security 实现认证和授权
- **数据处理**：实现 CSV 文件解析和数据存储
- **告警逻辑**：实现基于阈值的告警判断

**文件结构**：
- `controller/`：处理 HTTP 请求
- `service/`：实现业务逻辑
- `mapper/`：数据访问接口
- `entity/`：数据模型
- `dto/`：数据传输对象
- `utils/`：工具函数

### 3. 数据库设计

**核心表结构**：
- `battery_pack`：电池包信息
- `battery_realtime`：实时数据
- `battery_history`：历史数据
- `alarm_record`：告警记录
- `user`：用户信息

**设计原则**：
- 遵循关系型数据库设计规范
- 使用外键关联确保数据一致性
- 合理设计索引提高查询性能
- 字段命名规范，便于维护

### 4. 前后端交互

**交互流程**：
1. 前端发起 HTTP 请求
2. 后端处理请求并返回数据
3. 前端处理响应并更新 UI

**通信协议**：
- 使用 HTTP/HTTPS 协议
- 使用 JSON 格式传输数据
- 使用 JWT 进行身份认证

**错误处理**：
- 前端统一处理 API 错误
- 后端统一返回错误信息
- 前端显示友好的错误提示

## 系统架构设计

### 1. 前端架构

**分层设计**：
- **组件层**：负责页面渲染和用户交互
- **API 层**：负责与后端通信
- **状态管理层**：负责管理全局状态
- **工具层**：提供通用工具函数

**数据流**：
- 用户操作 → 组件触发 → API 调用 → 状态更新 → UI 更新

### 2. 后端架构

**分层设计**：
- **控制器层**：处理 HTTP 请求
- **服务层**：实现业务逻辑
- **数据访问层**：操作数据库
- **实体层**：定义数据模型
- **DTO 层**：定义数据传输对象
- **工具层**：提供通用工具函数

**数据流**：
- HTTP 请求 → 控制器处理 → 服务层业务逻辑 → 数据访问层操作 → 数据库

### 3. 系统集成

**集成点**：
- 前端与后端通过 API 接口集成
- 后端与数据库通过 MyBatis Plus 集成
- 系统与外部数据源通过网络接口集成

**集成方式**：
- RESTful API 接口
- 数据库连接
- 网络数据获取

## 系统性能优化

### 1. 前端优化

**优化策略**：
- **代码分割**：使用动态导入，减少初始加载时间
- **缓存策略**：对静态资源和 API 响应进行缓存
- **按需加载**：按需加载组件和资源
- **虚拟滚动**：对长列表使用虚拟滚动
- **图片优化**：对图片进行压缩和懒加载

### 2. 后端优化

**优化策略**：
- **数据库优化**：使用索引优化查询性能
- **缓存**：使用 Redis 缓存热点数据
- **连接池**：使用数据库连接池
- **异步处理**：对耗时操作使用异步处理
- **批量操作**：对批量数据操作使用批量处理

## 系统安全性

### 1. 前端安全

**安全措施**：
- **认证与授权**：使用 JWT 进行身份认证
- **输入验证**：对所有用户输入进行验证
- **CSRF 保护**：使用 token 防止 CSRF 攻击
- **敏感信息保护**：不在前端存储敏感信息

### 2. 后端安全

**安全措施**：
- **密码加密**：使用 BCrypt 对密码进行加密存储
- **SQL 注入防护**：使用参数化查询
- **XSS 防护**：对输入数据进行过滤
- **CORS 配置**：配置适当的 CORS 策略
- **请求限流**：对 API 请求进行限流
- **日志记录**：记录关键操作日志

## 总结

动力电池健康管理系统是一个功能完整的电池监控和管理系统，通过前端和后端的协作，实现了电池包的管理、实时监控、告警管理和数据分析等功能。系统使用了现代的技术栈和算法，能够有效地监控电池的健康状态，预测剩余寿命，及时发现异常情况，为电池的使用和维护提供了有力的支持。

系统的核心价值在于：
1. **实时监控**：实时掌握电池的运行状态
2. **提前预警**：及时发现电池异常，避免安全事故
3. **寿命预测**：预测电池的剩余使用寿命，合理安排维护计划
4. **数据分析**：分析电池的历史数据，优化电池的使用策略
5. **便捷管理**：提供直观的用户界面，方便管理人员操作

通过这个系统，用户可以更加科学地管理电池，延长电池的使用寿命，降低运营成本，提高电池的安全性和可靠性。

未来，系统将继续优化和扩展，引入更先进的技术和算法，为电池管理提供更全面、更智能的解决方案。
