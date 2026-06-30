# 动力电池健康管理系统 - 项目说明

## 项目概述

本项目为 **Vue 3 + Vite 前端**（`battery-health-web`）与 **Spring Boot 2.7.18 后端**（`battery`）组成的动力电池健康管理系统，用于监控、分析和管理电池包健康状态。

| 子项目 | 说明 | 默认地址 |
|--------|------|----------|
| 前端 | `npm run dev`，Vite 代理 `/api` → 后端 | http://localhost:5173 |
| 后端 | `mvn spring-boot:run` | http://localhost:8081 |
| 数据库 | MySQL `battery_db` | 账号密码见 `battery/src/main/resources/application.yml` |

前端请求统一带前缀 **`/api`**（由 `vite.config.js` 转发并去掉前缀）。例如上传接口实际请求 `POST /api/data/upload`，对应后端 `POST /data/upload`。

### 主要页面（路由）

| 路径 | 页面 | 说明 |
|------|------|------|
| `/` | 仪表盘 | 车队 SOH 分布、车队五维雷达 |
| `/battery/:id` | 电池详情 | 历史曲线、单包雷达、RUL 提示 |
| `/compare` | 电池对比 | 至少 2 包、最多 6 包，含五维叠加雷达 |
| `/report` | 报告生成 | 单包/车队报告与导出 |
| `/data-upload` | 数据上传 | CSV / NASA 数据集（管理员） |
| `/battery-management` | 电池包管理 | 管理员 |
| `/alarms`、`/alert-config` | 告警与配置 | 需登录与权限 |
| `/login`、`/register` | 登录注册 | JWT 写入 `localStorage`，`stores/auth.js` |

### 文档阅读说明

- **「开发过程中遇到的主要问题」**：历史排查记录，部分界面与代码已变更，以文中【注】为准。
- **「功能实现细节（当前版本）」及「核心功能技术实现说明」**：与当前仓库实现一致，答辩与二次开发请优先参考。
- **「答辩常见问题与参考答案」**：覆盖架构、技术栈、模块、前后端/database/算法/测试及 CSV 相关专属提问，可直接用于答辩准备。

## 开发过程中遇到的主要问题及解决方案

### 1. 曲线图时间轴显示问题

**问题描述：**
- 曲线图X轴显示的是索引数字（0, 1, 2, 3...）而不是实际时间
- 30/60/90天时间范围选择没有区别
- 预测数据的标签显示为简单的数字（13, 16, 19...）

**根本原因：**
1. 后端返回的时间数据是相对于第一条记录的时间差（小时），但前端没有正确格式化显示
2. 时间范围筛选功能未正确实现，只是简单地截取数据点数量
3. 预测数据的标签只是简单的索引数字，没有基于实际时间计算

**解决方案：**

#### 后端修改（BatteryServiceImpl.java）
```java
// 修改前：使用固定的 i * 15 秒
times.add((double) (i * 15));

// 修改后：使用与第一条记录的实际时间差（小时）
LocalDateTime baseTime = histories.get(0).getRecordTime();
long hoursDiff = java.time.Duration.between(baseTime, h.getRecordTime()).toHours();
times.add((double) hoursDiff);
```

#### 前端修改（BatteryDetail.vue）

**1. 实现真正的时间范围筛选功能：**
```javascript
const getRangeDataByTime = (times, data, rangeDays) => {
  if (!data || data.length === 0 || !times || times.length === 0) {
    return { data: [], times: [] }
  }
  const maxHours = rangeDays * 24  // 转换为小时
  const resultData = []
  const resultTimes = []

  // 找到最后一个时间点作为基准
  const lastTime = times[times.length - 1]

  for (let i = times.length - 1; i >= 0; i--) {
    const timeDiff = lastTime - times[i]
    if (timeDiff <= maxHours) {
      resultData.unshift(data[i])
      resultTimes.unshift(times[i])
    } else {
      break
    }
  }

  return { data: resultData, times: resultTimes }
}
```

**2. 添加时间标签格式化函数：**
```javascript
const formatTimeLabel = (hours, isPrediction = false) => {
  if (isPrediction) {
    // 预测标签显示相对于最后一个实际点的时间差
    if (hours < 24) return `+${hours}h`
    if (hours < 720) return `+${Math.floor(hours / 24)}d`
    return `+${Math.floor(hours / 24)}d`
  }
  if (hours === 0) return '0h'
  if (hours < 24) return `${hours}h`
  if (hours < 720) return `${Math.floor(hours / 24)}d`
  return `${Math.floor(hours / 24)}d`
}
```

**3. 修复预测数据的时间标签：**
```javascript
// 计算实际数据点之间的平均时间间隔（小时）
let avgInterval = 24 * 7  // 默认间隔7天（168小时）
if (times.length >= 2) {
  const totalDuration = times[times.length - 1] - times[0]
  avgInterval = totalDuration / (times.length - 1)
}
// 预测未来 20 个点
for (let i = 1; i <= 20; i++) {
  const predX = lastX + i
  const predY = slope * predX + intercept
  predictionData.push(predY > 0 ? Math.min(100, predY) : 0)
  // 计算预测点相对于最后一个实际点的时间差
  const predTimeFromLast = avgInterval * i
  predictionLabels.push(formatTimeLabel(predTimeFromLast, true))
}
```

**效果（历史）：**
- X 轴可显示相对时间标签（0h、Nd 等）
- 预测段标签为相对最后实测点的 `+Nh` / `+Nd`

**【注 · 当前实现】** 详情页 **已移除** SOH/SOC 图右上角 30/60/90 天切换；`loadHistoryData` 固定请求 **90 条** 历史，SOH/SOC 图使用全部返回点。仅 **功率曲线** 仍通过 `getRangeDataByTime(..., 30)` 按约 30 天（720 小时）窗口筛选。无历史数据时，后端会对该包生成 **模拟曲线**（`generateMockHistoryData`）。

---

### 2. 文件上传问题

**问题描述：**
- 文件上传后显示 404 错误（路径 `/data/upload` 未找到）
- 上传成功后上传记录不更新
- 上传成功后电池包列表数据与上传数据不一致

**根本原因：**
1. 前端请求路径未走 Vite 代理（正确路径为 `POST /api/data/upload`）
2. 上传成功后没有正确刷新相关数据
3. 实时数据表和历史数据表更新逻辑问题

**解决方案：**

#### 前端修改
1. 修正 API 请求路径
2. 上传成功后手动刷新上传记录列表和电池包列表
3. 添加成功提示和错误处理

#### 后端修改（DataUploadServiceImpl.java）
1. 完善 CSV 解析逻辑
2. 同时更新历史数据表和实时数据表
3. 添加告警判断逻辑

---

### 3. 前端界面美化问题

**问题描述：**
- 部分页面背景为白色，与深色主题不协调
- 发光效果过多，影响视觉体验
- 某些组件没有做深色主题适配

**解决方案：**
1. 统一使用 CSS 变量管理主题色
2. 调整发光效果的强度和范围
3. 为所有组件添加深色主题样式覆盖

---

### 4. 数据库连接问题

**问题描述：**
- 数据库连接配置错误
- 数据库名称不一致

**解决方案：**
1. 统一使用 `battery_db` 作为数据库名称
2. 检查并修正 application.yml 中的数据库配置

---

### 5. 后端服务启动失败问题

**问题描述：**
- 后端服务启动时报错，提示端口被占用或数据库连接失败
- Maven 依赖冲突导致编译失败
- 实体类与数据库表结构不一致

**根本原因：**
1. 8080 端口被其他应用占用
2. MySQL 服务未启动或连接配置错误
3. Lombok 插件未正确安装导致实体类编译失败
4. 数据库表字段类型与实体类不匹配

**解决方案：**

#### 端口冲突解决
```yaml
# application.yml
server:
  port: 8081  # 修改为其他端口
```

#### 数据库连接配置
```yaml
spring:
  datasource:
    url: jdbc:mysql://localhost:3306/battery_db?useUnicode=true&characterEncoding=utf-8&serverTimezone=Asia/Shanghai
    username: root
    password: <见 application.yml，勿提交到版本库>
    driver-class-name: com.mysql.cj.jdbc.Driver
```

#### 实体类注解修正
```java
@Data
@TableName("battery_history")
public class BatteryHistory {
    @TableId(type = IdType.AUTO)
    private Long id;
    
    private Long packId;
    private Double soc;
    private Double soh;
    private Double voltage;
    private Double current;
    private Double power;
    private Double tempMax;
    private Double tempMin;
    private Double internalResistance;
    private LocalDateTime recordTime;
}
```

---

### 6. CSV 文件解析异常问题

**问题描述：**
- 上传 CSV 文件时解析失败
- 时间格式解析错误
- 数值字段包含空值或非法字符导致插入数据库失败

**根本原因：**
1. CSV 文件编码格式不是 UTF-8
2. 时间字段格式与预期不符
3. 数值字段包含空字符串或非数字字符
4. 缺少必要的字段校验

**解决方案：**

#### 完善 CSV 解析逻辑（DataUploadServiceImpl.java）
```java
private static final DateTimeFormatter DATE_FORMATTER =
        DateTimeFormatter.ofPattern("yyyy-MM-dd HH:mm:ss");

private BatteryHistory parseCSVLine(String line, int lineNumber) {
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
        pack = new BatteryPack();
        pack.setPackCode(packCode);
        pack.setPackType("pack");
        pack.setTotalCapacity(100.0);
        pack.setInitialSoh(100.0);
        batteryPackMapper.insert(pack);
    }
    history.setPackId(pack.getId());
    
    // 2. 解析数值字段（带空值处理）
    history.setSoc(parseDouble(fields[1]));
    history.setSoh(parseDouble(fields[2]));
    history.setVoltage(parseDouble(fields[3]));
    history.setCurrent(parseDouble(fields[4]));
    history.setPower(history.getVoltage() * history.getCurrent()); // 功率 W，与 DataUploadServiceImpl 一致
    
    // 3. 解析时间（带异常处理）
    try {
        String timeStr = fields[5].trim();
        history.setRecordTime(LocalDateTime.parse(timeStr, DATE_FORMATTER));
    } catch (Exception e) {
        throw new RuntimeException("时间格式错误，正确格式: yyyy-MM-dd HH:mm:ss");
    }
    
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

/**
 * 安全解析 Double，处理空值和非法字符
 */
private Double parseDouble(String value) {
    try {
        if (value == null || value.trim().isEmpty()) {
            return 0.0;
        }
        return Double.parseDouble(value.trim());
    } catch (NumberFormatException e) {
        return 0.0;
    }
}
```

---

### 7. 历史数据与实时数据同步问题

**问题描述：**
- 上传历史数据后，电池包列表显示的数据与上传数据不一致
- 实时数据表未及时更新
- 告警状态判断不准确

**根本原因：**
1. 历史数据插入后未触发实时数据更新
2. 实时数据更新逻辑不完善
3. 告警判断条件过于简单

**解决方案：**

#### 完善数据同步逻辑
```java
@Override
public UploadResultDTO processCSV(MultipartFile file) {
    // ... CSV 解析代码 ...
    
    // 批量插入历史数据
    if (!historyList.isEmpty()) {
        saveHistoryData(historyList);
        // 更新最新数据到实时表
        updateRealtimeData(historyList);
    }
    
    return result;
}

/**
 * 更新实时数据表（取每个电池包的最新记录）
 */
private void updateRealtimeData(List<BatteryHistory> historyList) {
    historyList.stream()
        .collect(Collectors.groupingBy(
            BatteryHistory::getPackId,
            Collectors.collectingAndThen(
                Collectors.maxBy(Comparator.comparing(BatteryHistory::getRecordTime)),
                Optional::get
            )
        ))
        .forEach((packId, latest) -> {
            // 查询或创建实时记录
            BatteryRealtime realtime = batteryRealtimeMapper.selectByPackId(packId);
            if (realtime == null) {
                realtime = new BatteryRealtime();
                realtime.setPackId(packId);
            }
            
            // 更新实时数据
            realtime.setSoc(latest.getSoc());
            realtime.setSoh(latest.getSoh());
            realtime.setVoltage(latest.getVoltage());
            realtime.setCurrent(latest.getCurrent());
            realtime.setPower(latest.getPower());
            realtime.setTempMax(latest.getTempMax());
            realtime.setTempMin(latest.getTempMin());
            realtime.setInternalResistance(latest.getInternalResistance());
            realtime.setRecordTime(latest.getRecordTime());
            
            // 评估告警状态
            String alarmStatus = evaluateAlarm(realtime);
            realtime.setAlarmStatus(alarmStatus);
            
            // 保存或更新
            if (realtime.getId() == null) {
                batteryRealtimeMapper.insert(realtime);
            } else {
                batteryRealtimeMapper.updateById(realtime);
            }
            
            // 生成告警记录
            if (!"正常".equals(alarmStatus)) {
                createAlarmRecord(packId, alarmStatus, realtime);
            }
        });
}

/**
 * 告警评估逻辑
 */
private String evaluateAlarm(BatteryRealtime data) {
    if (data.getSoh() < 70) return "严重退化";
    if (data.getSoh() < 85) return "健康衰减";
    if (data.getTempMax() != null && data.getTempMax() > 55) return "温度异常";
    return "正常";
}
```

---

### 8. MyBatis Plus 查询性能问题

**问题描述：** 电池包列表加载慢、历史查询压力大。

**【注 · 当前实现】** `BatteryServiceImpl.getBatteryList()` 仍对 **每个电池包循环** 查询最新一条 `battery_realtime`（存在 N+1），并非下文示例中的 `IN` 批量查询。历史接口 `getHistoryData` 使用 `limit points`（前端默认 90），无分页 UI。

**可选优化方向：** 批量 `IN` 查询实时表、为 `pack_id` / `record_time` 建索引（见 `battery_db.sql` 或自行 DDL）。

---

## 测试数据说明

仓库 **未默认打包** `test_30_days.csv` 等测试文件（可能仅存于本地或 `battery-health-web` 根目录未跟踪文件）。可按下列格式自行准备 CSV，或使用 **NASA 数据集**（`public/NASA-Battery-Dataset/`，含 B0005、B0006、B0007、**B0018**）。

### CSV 文件格式（与 `DataUploadServiceImpl` 一致）
```
pack_code,soc,soh,voltage,current,record_time,temp_max,temp_min,internal_resistance
PACK_001,85.0,95.0,540.0,50.0,2026-03-01 08:00:00,35.0,30.0,0.50
```

**字段说明：**
- `pack_code`: 电池包编码
- `soc`: 荷电状态（%）
- `soh`: 健康状态（%）
- `voltage`: 电压（V）
- `current`: 电流（A）
- `record_time`: 记录时间（yyyy-MM-dd HH:mm:ss）
- `temp_max`: 最高温度（℃）
- `temp_min`: 最低温度（℃）
- `internal_resistance`: 内阻（Ω，库内为小数，如 0.05；雷达评分基准 0.02 Ω）

---

## 技术栈

### 前端
- Vue 3 + Composition API + Vue Router
- Element Plus、ECharts 6、Axios（`baseURL: '/api'`）
- Pinia（`stores/auth.js` 登录态与路由权限）
- Vite 7 开发服务器与代理

### 后端
- Spring Boot **2.7.18**、Java **17**
- MyBatis Plus、MySQL
- 登录接口签发 **JWT**（`JWTUtils`）；`SecurityConfig` 开发环境 **`permitAll`**，生产需收紧
- Maven 构建

---

## 功能实现细节（当前版本）

本节描述与当前仓库代码一致的实现方式。

### 1. 模块与 API 一览

（下列路径为后端路径；前端调用时需加 `/api` 前缀。）

| 功能 | 后端接口 | 前端入口 / 工具 |
|------|----------|-----------------|
| 登录 | `POST /auth/login` | `LoginView.vue`，token → `localStorage` |
| 电池列表/详情 | `GET /batteries`、`GET /batteries/{id}` | 列表、详情页 |
| 车队五维雷达 | `GET /batteries/statistics/health` | `Dashboard.vue`，`batteryApi.getHealthRadar()` |
| 单包五维雷达 | `GET /batteries/{id}/health-radar` | `BatteryDetail.vue`，`ReportView.vue`（单包报告），`BatteryCompare.vue` |
| 车队 SOH 分布 | `GET /batteries/statistics/soh` | `Dashboard.vue`，车队报告「二、车队概况」SOH 柱图 |
| 历史曲线 | `GET /batteries/{id}/history?points=90` | `BatteryDetail.vue`（固定 90 条；无历史则后端 mock） |
| CSV 上传 | `POST /data/upload` | `DataUpload.vue` → `/api/data/upload` |
| 电池对比 | `POST /battery/compare` | `BatteryCompare.vue`，body: `{ packCodes: [] }`，最多 6 包 |
| 规则诊断 | 无独立接口 | `batteryDiagnosis.js` → 报告 / 对比 |
| 报告导出 | — | `reportDownload.js`（HTML / CSV / 打印 PDF） |

雷达图 ECharts 配置统一由 `src/utils/radarChart.js` 的 `buildRadarChartOption()` 生成。

---

## 核心功能技术实现说明

### 1. 实时数据记录的实时体现

**实时数据的实现方式：**
- **数据来源**：实时数据主要来自于CSV文件上传，每个电池包的最新记录会被自动同步到实时数据表
- **更新机制**：当上传CSV文件时，系统会自动分析每个电池包的最新记录，并更新 `battery_realtime` 表
- **实时性保证**：
  - 上传的每条记录都包含 `record_time` 字段，确保数据的时间戳准确
  - 系统会根据 `record_time` 自动筛选每个电池包的最新记录
  - 实时数据表始终保持每个电池包的最新状态
- **数据同步逻辑**：
  ```java
  // 按电池包分组，取最新记录
  historyList.stream()
      .collect(Collectors.groupingBy(
          BatteryHistory::getPackId,
          Collectors.collectingAndThen(
              Collectors.maxBy(Comparator.comparing(BatteryHistory::getRecordTime)),
              Optional::get
          )
      ))
      .forEach((packId, latest) -> {
          // 更新或创建实时记录
          BatteryRealtime realtime = batteryRealtimeMapper.selectByPackId(packId);
          if (realtime == null) {
              realtime = new BatteryRealtime();
              realtime.setPackId(packId);
          }
          
          // 更新数据字段
          realtime.setSoc(latest.getSoc());
          realtime.setSoh(latest.getSoh());
          realtime.setVoltage(latest.getVoltage());
          realtime.setCurrent(latest.getCurrent());
          realtime.setPower(latest.getPower());
          realtime.setTempMax(latest.getTempMax());
          realtime.setTempMin(latest.getTempMin());
          realtime.setInternalResistance(latest.getInternalResistance());
          realtime.setRecordTime(latest.getRecordTime());
          
          // 评估告警状态
          realtime.setAlarmStatus(evaluateAlarm(realtime));
          
          // 保存更新
          if (realtime.getId() == null) {
              batteryRealtimeMapper.insert(realtime);
          } else {
              batteryRealtimeMapper.updateById(realtime);
          }
      });
  ```

**实时数据的应用场景：**
- 电池包列表页面显示的所有数据都是实时数据
- 电池详情页面的基本信息卡片显示实时数据
- 仪表盘页面的统计数据基于实时数据计算
- 告警系统基于实时数据触发

---

### 2. 五维健康评估雷达图

#### 2.1 车队雷达 vs 单包雷达

| 项目 | 车队（`getHealthRadarData`） | 单包（`getPackHealthRadarData`） |
|------|------------------------------|----------------------------------|
| 数据范围 | 全部 `battery_realtime` 聚合 | 指定包最新实时 + 该包全部历史 |
| 第五维名称 | **均衡度** | **电压稳定性** |
| 第五维含义 | 各包当前电压的变异系数 CV | 本包历史电压序列的 CV |
| 展示页面 | 仪表盘、车队报告 | 详情页、单包报告、电池对比（多系列叠加） |

#### 2.2 五维评分算法（`BatteryServiceImpl.computeRadarScores`）

各维得分裁剪到 **0～100**（部分维度下限 20 或 30），最终 `roundScore` 保留一位小数。

1. **容量保持率**：`clip(soh, 0, 100)`，直接取当前 SOH。
2. **功率保持率**：`clip(power / 8400 * 100, 0, 100)`。额定功率 **8400 W** 来自 NASA 导入时对电流 ×1000 的量纲约定（见 `dataFetcher.js`），非 BMS 标称值；功率无效时默认 50 分。
3. **内阻增长**：以初始内阻 **0.02 Ω** 为基准，按增长率分段扣分（增长 ≤0 → 100 分；0～0.5、0.5～1.0、>1.0 分段线性下降，最低约 20 分）。
4. **温升特性**：用 `tempMax - tempMin` 作为温升代理；温差 &lt;5℃ 高分，15℃ 以上快速降分。
5. **均衡度 / 电压稳定性**：`scoreBalanceFromCv(balanceCv)`。CV = 标准差/均值；CV 无效或样本不足时给默认分（约 80）。车队 CV 为各包**当前电压**离散度；单包 CV 为**历史电压**离散度。

核心调用：

```java
// 车队：第五维 balanceCv = 各包实时电压 CV
dto.setScores(computeRadarScores(avgSOH, avgPower, avgInternalResistance, avgTempDiff, balanceCv));

// 单包：第五维 balanceCv = computeHistoryVoltageCv(packId)
dto.setScores(computeRadarScores(realtime.getSoh(), realtime.getPower(),
    realtime.getInternalResistance(), tempDiff, balanceCv));
```

#### 2.3 前端展示

- **详情页**：`GET /batteries/{id}/health-radar`，卡片展示五维均分。
- **报告生成**：选 1 个包 → 单包雷达 + `formatRadarSummary` 文字；未选或多选 → 车队雷达 + SOH 分布柱图。图表容器 id 带章节索引 `radar-chart-${index}`，避免多图冲突。
- **电池对比**：对比成功后 `Promise.all(getPackHealthRadar)`，同一雷达图多系列叠加，图例为各 `packCode`。

**说明**：评分为**规则引擎**，未使用机器学习训练；适合演示与运维参考，不宜直接作为安全认证依据。

---

### 3. 车队 SOH 分布

- **统计对象**：每个电池包取 `battery_realtime` 中 **最新一条** SOH（按 `record_time` 降序 `limit 1`），不是历史全量平均。
- **区间**：`<70`、`70-75`、`75-80`、`80-85`、`85-90`、`90-95`、`95-100`（末档含 100%，见 `getSohDistributionBinIndex`）。
- **输出**：各区间包数、`minSOH` / `maxSOH` / `avgSOH`（仅统计有实时数据的包）。

**应用场景**：仪表盘柱状图、车队报告「二、车队概况」章节图表。

---

### 4. 规则诊断引擎（`batteryDiagnosis.js`）

纯前端规则，依据 SOH、SOC、告警、温度、SOH 日降率等生成结构化结论：

| 输出字段 | 含义 |
|----------|------|
| `severity` | `critical` / `warning` / `info` / `normal` |
| `problems` | 问题标题、等级、描述 |
| `maintenance` | 维护建议列表 |
| `repair` | 检修与处置列表 |

**接入位置**：

- **报告**：`buildSingleBatteryReportSections` / `buildFleetReportSections` → `ReportView.vue` 诊断面板；导出时 `diagnosisToParagraphs()` 写入 HTML/CSV。
- **对比**：`diagnoseCompareFleet()` → 车队摘要 + 各包折叠面板（`BatteryCompare.vue`）。

阈值示例：SOH &lt;70% 严重；70%～85% 警告；温度 ≥55℃ 严重、≥45℃ 警告；SOC &lt;15% 警告；SOH 日降率 &lt;-0.3%/天 关注加速衰减（对比接口的 `sohDeclineRate` 由后端按历史首末条计算，诊断文案可引用该字段）。

---

### 5. 报告生成与导出

- **单包报告**（表单仅选 1 个包）：拉取详情 + `getPackHealthRadar`，章节含「三、五维健康评估」雷达图与文字摘要。
- **车队报告**（未选或多选）：`getHealthRadar` + `getSOHDistribution`，含「三、车队五维健康评估」与 SOH 分布图。
- **导出**：`reportDownload.js` 支持 HTML、CSV（Excel 可打开）、浏览器打印 PDF；图表在导出文件中为说明文字（未嵌入截图）。

---

### 6. 电池对比分析

- 接口：`POST /battery/compare`，传入 `packCodes`；前端要求 **至少 2 个**，后端 **最多 6 个**。
- 后端 `BatteryCompareServiceImpl` 计算每包 `currentSoh`、历史 `avg/min/max` SOH、`sohDeclineRate`（首末记录 SOH 差 / 天数）、健康等级（优秀/良好/一般/需关注）。
- 对比总结字段 `bestBattery` / `worstBattery` 来自后端 `CompareSummary`（实现为按 `currentSoh` 取 min/max 的包名）；阅读 UI「最佳/最差」时请 **对照表格 SOH 列**，勿仅依赖标签字面含义。
- 对比完成后并行请求各包 `health-radar`，在「五维健康对比」卡片叠加显示；第五维均为单包 **电压稳定性**。

---

### 7. 详情页 SOH 趋势与 RUL 预测

- 详情接口 `getBatteryDetail` 健康等级文案为 **优 / 良 / 可关注**（与对比页「优秀 / 良好 / 一般 / 需关注」命名不同，均为 SOH 分段）。
- 历史接口默认 **90 个点**；横轴为相对时间（小时差），非日历日期。
- **RUL（剩余采样点数）**：对 SOH 序列做线性回归，自变量为**采样点序号** 0,1,2…（非循环次数、非日历时间）；斜率 ≥0 判为「趋势异常」；否则外推至 SOH=70% 的序号差作为**剩余采样点数**（界面文案为「X 点」）。预测曲线延伸标签为 `+Nh` / `+Nd` 相对最后实测点。
- 详情页已移除 SOH/SOC 图右上角 30/60/90 天切换，始终展示接口返回的全量窗口。

---

### 8. SOC 和 SOH 的数据来源

**通用 CSV 上传**：`soc`、`soh` 由文件字段直接入库，写入 `battery_history` 并同步至 `battery_realtime` 最新记录。

**NASA 数据集导入**（`dataFetcher.js` → `processNASADataset`）：

| 字段 | 计算方式 |
|------|----------|
| SOH | 放电记录中的 `SOH`；充电主序列时按进度在放电 SOH 间插值 |
| SOC | **非** 简单 `(V-3.0)/(4.2-3.0)`：充电用进度 + 电压加成，放电用反向进度 + 电压加成，再 clip 到 5～100% |
| 电流 | 原始 A × **1000** 写入库（影响功率维 8400W 标尺） |
| 内阻 | 优先 `Re`/`Rct`，否则按阻抗插值或 SOH 估算 |

答辩或论文中应写明：NASA 路径下 SOC/SOH 为**演示用估算**，与车载 BMS 算法不一致。

---

## 历史问题补充（NASA 与调试）

以下条目为开发期问题记录，NASA 相关修复以 `dataFetcher.js` 与 `public/NASA-Battery-Dataset/` 为准。

### 9. NASA 锂电池老化数据集集成与数据上传问题

**问题描述：**
- 点击"从NASA老化电池数据集上传"时显示无数据
- 文件路径404，数据无法正常读取
- CSV解析时出现`NaN`数据插入失败
- 100%SOH电池无法统计进不显示

**根本原因：**
1. `NASA-Battery-Dataset目录不在`public/`下，导致`fetch('/NASA-Battery-Dataset/B0005.csv`返回404
2. CSV生成字段顺序不确定，导致后端解析错位
3. 部分Capacity为0或空值，导致`SOH = 0/0 = NaN
4. 区间是左闭右开，100%不进任何区间

**解决方案：**

#### 1. 修复文件访问路径问题
将`NASA-Battery-Dataset`移动到`public/`目录下，确保Vite能正确访问。

#### 2. 修复CSV字段顺序（DataUpload.vue）
```javascript
const headers = ['pack_code', 'soc', 'soh', 'voltage', 'current', 'record_time', 'temp_max', 'temp_min', 'internal_resistance'];
```

#### 3. 修复 NaN / 字段错位（dataFetcher.js）

当前 NASA 转换以放电记录 **SOH 字段** 及充放电进度估算 SOC 为主（见「8. SOC 和 SOH 的数据来源」），不再使用简单的 `Capacity/initialCapacity` 单公式；`parseDouble` 与后端上传解析会对 NaN 回退默认值。

#### 4. 修复100%不统计问题（BatteryServiceImpl.java）
```java
if (i == bins.length - 2) {
    if (soh >= bins[i] && soh <= bins[i+1]) {
        counts.set(i, counts.get(i) + 1);
    }
}
```

### 10. 前端调试日志问题

**问题描述：**
- 数据上传失败无法定位问题

**解决方法：**
添加详细的调试日志：
1. 前5行
2. 解析成功失败
3. 数据库

---

### 11. 仪表盘概览卡副标题始终显示 `--`

**问题描述：**
- 平均 SOH 卡片下「低于标称 --%」、告警卡片「24 小时内 -- 条」、健康包「占比 --%」不更新
- 主数值（66.1%、4、0）正常，仅副标题为占位符

**根本原因：**
- `Dashboard.vue` 初始化 `cards[].trend` 写死为带 `--` 的占位文案
- `loadBatteryList()` 只更新了 `cards[0].trend`（健康占比），未赋值其余三张卡的 `trend`
- 「24 小时内」需告警历史时间，不能仅从电池列表 `alarmStatus` 推算

**解决方案：**
1. 抽取 `updateCardTrends(total, avgSOH, healthyCount)`：计算健康占比、低于标称（100 - avgSOH）、健康包占比
2. 新增 `loadRecentAlarmCount()`：调用 `GET /alarms`，按 `createdAt` 筛选近 24 小时条数
3. 在 `onMounted` 与实时刷新定时器中同时调用上述逻辑

---

### 12. 上传记录「下载」为模拟假文件

**问题描述：**
- 数据上传页历史上传记录的「下载」按钮生成随机内容的假 CSV，与实际上传文件不一致

**根本原因：**
- 早期演示代码用 `Math.random()` 拼 CSV 字符串，未持久化用户上传原文

**解决方案：**
1. 新增 `utils/uploadFileStore.js`，用 **IndexedDB** 以 `recordId` 为键保存 CSV 原文
2. `customUpload` / NASA 导入成功后调用 `saveUploadFile(recordId, fileName, content)`
3. `downloadUploadedFile` 从 IndexedDB 读取原文，经 `Blob` + `URL.createObjectURL` 触发浏览器下载

---

### 13. 数据库脚本库名不一致

**问题描述：**
- `database.sql` 中 `CREATE DATABASE` 与 `USE` 语句库名不一致，或与应用 `application.yml` 中 `battery_db` 不匹配，导致导入后后端连不上库

**解决方案：**
- 统一为 **`battery_db`**（脚本、`application.yml`、`clear_and_reset.bat` 三者对齐）
- 答辩环境部署时先确认 `USE battery_db` 再建表

---

### 14. PowerShell 与 Vite 代理路径混淆

**问题描述：**
- 本地用 PowerShell 启动时 `&&` 报错；浏览器直接访问 `8081/data/upload` 404，但前端上传也失败

**根本原因：**
1. Windows PowerShell 旧版不支持 `cmd1 && cmd2`，需用 `;` 分号
2. 前端必须走 `5173` 的 `/api/data/upload`，由 Vite 代理到 `8081/data/upload`；漏写 `/api` 或代理未启动会导致 404

**解决方案：**
- 前后端分别进入子目录启动；前端请求统一 `baseURL: '/api'`
- Network 面板核对：浏览器请求 `/api/...`，后端实际收到去掉前缀后的路径

---

### 15. 五维雷达曾被误实现为随机数（历史）

**问题描述：**
- 早期前端雷达图分数为随机值，与 SOH/内阻等无关，答辩无法自洽

**解决方案：**
- 后端 `BatteryServiceImpl.computeRadarScores()` 实现规则评分；前端 `radarChart.js` 统一渲染
- 车队第五维「均衡度」、单包第五维「电压稳定性」区分实现

---

## NASA锂电池老化数据集说明

**数据来源：**
项目使用真实的NASA Ames研究中心的Prognostics CoE的锂电池老化数据集。

**数据文件（`public/NASA-Battery-Dataset/`）：**
- B0005.csv、B0006.csv、B0007.csv、**B0018.csv**（代码中为 `B0018`，非 B00018）

**原始CSV数据字段：**
- type
- Voltage_measured
- Current_measured
- Temperature_measured
- Capacity

**转换后字段（实际代码，见 `dataFetcher.js`）：**
- SOH：放电 `SOH` 或充电序列插值
- SOC：充放电进度 + 电压修正（非固定 3.0～4.2 V 线性）
- 电流入库：×1000；功率维评分按 8400 W 标尺归一化

---

## 答辩常见问题与参考答案

> 以下答案与当前仓库实现一致。口述时可先给 30 秒结论，老师追问再展开公式或代码位置。

---

### 一、系统总体类（问题 3～5）

#### 3. 系统整体采用什么架构？为什么选用前后端分离？

**答：**

**架构：** B/S 架构 + **前后端分离** + 三层逻辑划分：

| 层次 | 实现 | 职责 |
|------|------|------|
| 前端展示层 | Vue 3 + Vite（5173） | 页面、图表、报告组装、NASA 转换、权限 |
| 后端服务层 | Spring Boot（8081） | REST API、CSV 解析、统计、雷达评分、告警、JWT |
| 数据层 | MySQL `battery_db` | 电池包、历史、实时、告警、用户 |

通信：浏览器 `Axios` → `/api/*` → Vite 代理去掉前缀 → 后端；统一响应 `Result { code, message, data }`。

**为何前后端分离：**
1. **职责清晰**：UI/交互与业务/持久化解耦，便于答辩讲解与分工开发  
2. **接口复用**：同一套 REST 可被 Web 或其他客户端调用  
3. **独立部署**：前端静态资源与后端 JAR 可分开发布  
4. **技术匹配**：Vue + ECharts 适合复杂可视化；Spring Boot + MyBatis Plus 适合 CRUD 与事务  

---

#### 4. 核心技术栈及各自作用？

**答：**

| 类别 | 技术 | 作用 |
|------|------|------|
| 前端框架 | Vue 3 + Composition API | 组件化页面、响应式状态 |
| 构建 | Vite 7 | 开发服务器、HMR、`/api` 代理 |
| UI | Element Plus | 表格、表单、上传、布局、消息提示 |
| 路由/状态 | Vue Router + Pinia | 路由跳转、登录态、角色权限 |
| HTTP | Axios | 封装 `/api` 请求、JWT 请求头 |
| 图表 | ECharts 6 | SOH 分布柱图、历史曲线、五维雷达 |
| 后端 | Spring Boot 2.7 | Web 容器、依赖注入、统一异常与配置 |
| ORM | MyBatis Plus | Entity/Mapper、条件查询、CRUD |
| 数据库 | MySQL InnoDB | 事务、外键、持久化 |
| 安全 | Spring Security + JWT | 登录签发 token（开发环境可 permitAll） |
| 本地存储 | localStorage + IndexedDB | 上传记录列表、上传 CSV 原文缓存 |

---

#### 5. 系统分为哪几个功能模块？每个模块做什么？

**答：**

| 模块 | 入口 | 主要功能 |
|------|------|----------|
| **认证** | `/login`、`/register` | 登录注册、JWT、角色（admin/user） |
| **仪表盘** | `/` | 概览卡、车队 SOH 分布、车队五维雷达、电池列表 |
| **电池详情** | `/battery/:id` | 实时信息、SOH/SOC/功率曲线、单包雷达、剩余采样点数 |
| **电池对比** | `/compare` | 2～6 包横向对比表、多包雷达叠加、规则诊断 |
| **报告生成** | `/report` | 单包/车队报告章节、HTML/CSV/PDF 导出 |
| **数据上传** | `/data-upload` | CSV 上传、NASA 一键导入、上传记录与下载 |
| **电池包管理** | `/battery-management` | 增删改电池包（管理员） |
| **告警管理** | `/alarms` | 告警列表、筛选、清空 |
| **告警配置** | `/alert-config` | SOH/温度等阈值配置（管理员） |

**后端对应：** `AuthController`、`BatteryController`、`BatteryCompareController`、`DataController`、`AlarmController`、`ConfigController`。

---

### 二、技术栈专项提问

#### 前端部分

**1. 为什么选 Vue 3 + Composition API 而不是 Vue 2？**

**答：**
- **Composition API**（`<script setup>`）按逻辑组织代码，复杂页面（详情多图表、报告多章节）比 Options API 更易维护  
- **性能**：Vue 3 响应式基于 Proxy，对大型列表/频繁更新更友好  
- **生态**：Element Plus、Pinia、Vue Router 4 均面向 Vue 3；Vite 默认搭配 Vue 3  
- **TypeScript 友好**（本项目虽以 JS 为主，但后续扩展方便）  

相对 Vue 2：无 `this` 指向混乱、更好的 Tree-shaking、官方不再维护 Vue 2。

---

**2. Element Plus 主要用到哪些组件？解决了什么问题？**

**答：**

| 组件 | 用途 |
|------|------|
| `el-table` / `el-table-column` | 电池列表、对比表、上传记录 |
| `el-card` | 仪表盘卡片、图表容器 |
| `el-form` / `el-input` / `el-select` | 登录、报告表单、告警配置 |
| `el-upload` | CSV 拖拽上传（`:http-request` 自定义上传） |
| `el-progress` | SOC/SOH 进度条着色 |
| `el-tag` | 告警状态、健康等级 |
| `el-switch` / `el-button` | 实时刷新开关、操作按钮 |
| `ElMessage` / `ElMessageBox` | 成功/错误提示、确认清空告警 |

**解决的问题：** 统一 UI 风格、减少手写 CSS、快速实现管理后台常见交互（表格、表单、上传、消息）。

---

**3. Pinia 相比 Vuex 好在哪里？项目里管理了哪些全局状态？**

**答：**

**Pinia 优势：**
- API 更简洁，无 mutations，直接改 state  
- 完整 TypeScript 支持，DevTools 友好  
- 模块化 Store 无需嵌套 modules  
- 与 Vue 3 Composition API 天然契合（`storeToRefs`）  

**本项目 `stores/auth.js` 管理：**
- `token`、`user`、`permissions`  
- 计算属性：`isLoggedIn`、`isAdmin`、`username`  
- 动作：`login`、`logout`、`initAuth`（从 localStorage 恢复）  
- 权限：`hasPermission`、`ROLE_PERMISSIONS` 映射 admin/user  

图表数据、电池列表等**页面级状态**留在各 `*.vue` 的 `ref` 中，不全局化，避免不必要的耦合。

---

**4. ECharts 实现了哪些图表？SOH 柱状图、雷达图如何渲染与动态变色？**

**答：**

| 图表 | 页面 | 数据来源 |
|------|------|----------|
| SOH 分布柱状图 | Dashboard、车队报告 | `GET /batteries/statistics/soh` |
| 五维雷达图 | Dashboard、Detail、Compare、Report | `statistics/health` 或 `{id}/health-radar` |
| SOH/SOC/功率折线 | BatteryDetail | `GET /batteries/{id}/history` |

**渲染流程：**
1. `onMounted` 调 API 取数据  
2. `echarts.init(domRef)` 创建实例  
3. `setOption(option)` 绑定配置；窗口 `resize` 时 `chart.resize()`  

**SOH 柱图动态变色（Dashboard.vue `getSohRangeBarColor`）：**
- 区间以 `<70` 或 `<70` 桶 → 红色 `#ff4444`  
- 70～85 → 橙色 `#ffaa00`  
- ≥85 → 绿色 `#00ff88`  
- `itemStyle.color` 用回调按 `ranges[dataIndex]` 返回渐变色  

**雷达图（`utils/radarChart.js`）：**
- `buildRadarChartOption(indicators, scores, seriesName)` 统一 indicator max=100、areaStyle、tooltip  
- 对比页多系列：同一 `radar` 下 `series.data` 数组每项为一个 packCode  

---

**5. 前端如何实现 CSV 导出、数据下载？Blob 和 File 原理？**

**答：**

**场景 A：报告导出 CSV**（`reportDownload.js`）  
1. 将报告章节拼成二维数组 → `join(',')` 成 CSV 字符串  
2. 加 UTF-8 BOM `\uFEFF` 防 Excel 中文乱码  
3. `new Blob([content], { type: 'text/csv;charset=utf-8' })`  
4. `URL.createObjectURL(blob)` → 创建临时 `<a download>` → `click()` → `revokeObjectURL`  

**场景 B：上传记录下载真实文件**（`uploadFileStore.js` + `DataUpload.vue`）  
- 上传成功时将 CSV 原文存 IndexedDB；下载时读出再走 Blob 流程  

**场景 C：NASA 导入**  
- 内存对象数组 → `convertToCSV` → `new Blob` → `new File([blob], name)` → `FormData.append('file', file)` 上传  

**Blob / File 原理：**
- **Blob**：浏览器中类文件二进制对象，可指定 MIME  
- **File**：继承 Blob，带 `name`、`lastModified`，用于 `<input type="file">` 和 `FormData`  
- **Object URL**：浏览器为 Blob 生成临时 URL（`blob:` 协议），供下载或预览，用后应释放  

---

**6. 前端路由权限如何控制？未登录为何能拦截到登录页？**

**答：**

`router/index.js` 的 **`beforeEach` 全局前置守卫**：

1. 若未登录，先 `await authStore.initAuth()` 尝试从 localStorage 恢复 token  
2. `to.meta.public`（登录/注册）→ 已登录则重定向 `/`  
3. **非 public 且 `!authStore.isLoggedIn`** → `ElMessage.warning('请先登录')` → **`next('/login')`**  
4. `to.meta.permission` → `hasPermission` 校验  
5. `to.meta.adminOnly` → 非 admin 重定向首页  

因此直接访问 `/` 或 `/data-upload` 时，无 token 会在进入页面前被重定向到登录页。

---

#### 后端部分

**1. 为什么选用 Spring Boot + MyBatis-Plus？**

**答：**
- **Spring Boot**：约定优于配置，内嵌 Tomcat，快速搭建 REST；与 Spring Security、事务、依赖注入集成成熟，适合毕设周期  
- **MyBatis-Plus**：在 MyBatis 基础上提供 BaseMapper、Lambda 条件构造器，减少 XML；复杂 SQL 仍可手写  

相比 JPA：对 SQL 与表结构控制更直观，与已有 `database.sql` 对齐方便。

---

**2. MyBatis-Plus 简化了什么？项目用到了哪些功能？**

**答：**

| 功能 | 项目中的用法 |
|------|----------------|
| `BaseMapper<T>` | `insert` / `updateById` / `selectById` / `selectList` |
| `LambdaQueryWrapper` | `eq`、`orderByDesc`、`last("limit 1")` 查最新实时/历史 |
| `@TableName` / `@TableId` | 实体与表映射 |
| 条件构造 | 告警去重查询、按 packCode 查包 |

未使用：分页插件 `Page`（历史接口用 `limit points`）、代码生成器。

---

**3. 接口为何 RESTful？统一返回格式如何设计？**

**答：**

**RESTful 体现：**
- 资源用名词：`/batteries`、`/alarms`  
- HTTP 动词：GET 查询、POST 创建/对比、PUT 更新、DELETE 清空  
- 状态码语义 + 业务码：`Result.code`  

**统一格式 `Result<T>`：**
```json
{ "code": 200, "message": "success", "data": { } }
```
失败：`code: 500`，`message` 为错误说明。前端 `request.js` 返回整个 Result，页面判断 `res.code === 200`。

---

**4. 上传 CSV 如何解析、入库？空行、异常行如何处理？**

**答：**

**流程（`DataUploadServiceImpl.processCSV`）：**
1. `BufferedReader` 按行读 UTF-8  
2. **第一行作表头跳过**；**空行 `trim().isEmpty()` 跳过**  
3. 每行 `parseCSVLine`：按逗号 split，至少 6 列；`pack_code` 查/建包；数值 `parseDouble`；时间 `yyyy-MM-dd HH:mm:ss`  
4. 成功行加入 `historyList`；异常行 catch 后记入 `errors`，`failCount++`  
5. `saveHistoryData` 循环 `insert` 历史表（当前为逐条插入，非 JDBC batch）  
6. `updateRealtimeData` 按 packId 取 `record_time` 最大行更新实时表 + 告警  

**容错：**
- 数值空/非法 → `parseDouble` 返回 0.0  
- 字段不足 → 抛异常，该行失败不影响其他行  
- 可选列 temp/内阻缺失 → 默认值 25/20/0.05  

---

**5. 如何自动更新实时表、取每组最新一条？**

**答：**

上传一批 `historyList` 后：

```java
historyList.stream()
  .collect(groupingBy(BatteryHistory::getPackId,
    collectingAndThen(maxBy(comparing(BatteryHistory::getRecordTime)), opt -> opt.orElse(null))))
  .forEach((packId, latest) -> { /* 写入 battery_realtime */ });
```

列表/统计接口查询实时表时同样 **`orderByDesc(record_time).last("limit 1")`** 取最新。

---

#### 数据库部分

**1. 核心数据表及字段含义？**

**答：** 见 `battery/database.sql`

| 表 | 作用 | 核心字段 |
|----|------|----------|
| `battery_pack` | 电池包主数据 | pack_code（唯一）、total_capacity、initial_soh |
| `battery_history` | 时序明细 | pack_id、soc/soh/voltage/current/power、温度、内阻、record_time |
| `battery_realtime` | 每包最新快照 | 同上 + alarm_status |
| `alarm_record` | 告警历史 | pack_id、alarm_level、alarm_label、resolved、created_at |
| `user` | 账号 | username、password(BCrypt)、role |

---

**2. 表之间关联关系？**

**答：**
- `battery_pack` **1 : N** `battery_history`（外键 pack_id）  
- `battery_pack` **1 : 1（业务）** `battery_realtime`（每包维护最新一条）  
- `battery_pack` **1 : N** `alarm_record`  
- `user` 独立，与电池表无 FK  

---

**3. 为什么要分历史表和实时表？**

**答：**
1. **查询性能**：列表/仪表盘只需每包一条，避免对海量 history 做 `GROUP BY max(time)`  
2. **职责分离**：history 存全量曲线；realtime 存当前状态 + alarm_status  
3. **写入模式**：上传批量 append history，再聚合更新 realtime  
4. **索引友好**：实时表按 pack_id 查最新，历史表按 pack_id + record_time 查曲线  

若单表：每次列表都要扫全历史，数据量大时性能差。

---

**4. 为什么选 MySQL？用什么存储引擎？**

**答：**
- MySQL 成熟、文档多、毕设部署简单，与 Spring Boot 集成成本低  
- 脚本中 **`ENGINE=InnoDB`**：支持事务、行级锁、外键（pack 删除级联 history）  
- 字符集 **utf8mb4**：支持中文及完整 Unicode  

---

### 三、核心业务与算法深挖

**1. 为什么选用 NASA 数据集？用到哪几个编号？**

**答：**
- NASA Ames Prognostics Center 锂电池老化数据**公开、可复现**，含电压/电流/温度/SOH 等，适合演示 SOH 衰减曲线  
- 代码读取 **`public/NASA-Battery-Dataset/`** 下：**B0005、B0006、B0007、B0018**（注意是 B0018 不是 B00018）  
- 经 `dataFetcher.js` 转换后走同一 CSV 上传接口入库  

---

**2. SOH 计算原理与实现流程？**

**答：**

| 数据来源 | SOH 来源 |
|----------|----------|
| **用户 CSV** | 字段直接入库，不做二次计算 |
| **NASA 路径** | 放电记录读原始 `SOH`；充电序列在相邻放电 SOH 间**线性插值** |

流程：NASA 原始 CSV → `processNASADataset` → 对象 `{ soh, ... }` → `convertToCSV` → 后端 `parseCSVLine` → `battery_history` → 同步 `battery_realtime`。

**说明：** 非电化学模型估算，答辩应强调「演示数据管道 + 规则分析」，非 BMS 认证 SOH。

---

**3. SOC 如何估算？为什么用电压相关修正？误差？**

**答（NASA 路径）：**

SOC **不是**简单 `(V-3.0)/(4.2-3.0)`，而是：
- **充电**：充放电进度 + 电压加成  
- **放电**：反向进度 + 电压加成  
- 最后 **clip 到 5～100%**  

**为何考虑电压：** 仅用循环进度无法反映瞬时电量，电压反映荷电状态的 OCV 趋势，加成后可减少单调进度带来的偏差。

**误差：** NASA 转换 SOC 为**演示估算**，未做安时积分、温度补偿；与真实 BMS 相比误差较大，论文中应标注为局限。

---

**4. 五维雷达是哪五个维度？评分公式？**

**答：**

| 场景 | 五维名称 |
|------|----------|
| 车队 | 容量保持率、功率保持率、内阻增长、温升特性、**均衡度** |
| 单包 | 前四维相同，第五维为 **电压稳定性** |

**公式概要（`computeRadarScores`，均 clip 到 0～100）：**
1. **容量保持率** = SOH  
2. **功率保持率** = power / 8400 × 100（8400W 为 NASA 电流×1000 后的标尺约定）  
3. **内阻增长**：相对初始 0.02Ω 的增长率分段扣分  
4. **温升特性**：`tempMax - tempMin` 温差越小分越高  
5. **均衡度/电压稳定性**：电压 CV（标准差/均值）→ `scoreBalanceFromCv`  

---

**5. 内阻、温升、均衡度如何归一化到 0～100？**

**答：**
- **内阻**：growthRate ≤0 → 100；0～0.5 线性降；0.5～1.0 继续降；>1.0 最低约 20  
- **温升**：温差 <5℃ 高分（约 90+）；10～15℃ 中等；>15℃ 快速降至 20+  
- **均衡度 CV**：CV ≤0.01 → 100；0.01～0.03、0.03～0.05、0.05～0.1 分段降分；无效 CV 默认 80  
- 最终 `roundScore` 保留一位小数  

---

**6. 告警规则设计？阈值为何 70%、85%、55℃？**

**答（`evaluateAlarm`）：**

| 条件 | alarm_status |
|------|----------------|
| SOH < 70% | 严重退化 |
| 70% ≤ SOH < 85% | 健康衰减 |
| tempMax > 55℃ | 温度异常（与 SOH 规则并行判断，严重退化优先） |
| 否则 | 正常 |

**阈值依据（工程经验 + 演示需要，非标准强制）：**
- **70%**：常见退役/重点关注 SOH 线，与 RUL 外推目标一致  
- **85%**：轻度衰减预警，对应雷达/分布「预警区间」  
- **55℃**：锂电安全工作温度上限附近，超过则热风险显著  

生产环境应从 `alert-config` 读配置；当前部分逻辑写死在 Service。

---

**7. 告警触发流程？**

**答：**
```
CSV 上传 → parse → insert history
    → updateRealtimeData（每包最新行）
    → evaluateAlarm(realtime)
    → 写 realtime.alarm_status
    → 若非「正常」且 alarm_record 无同 pack + 同 label + resolved=0
        → insert alarm_record
```

---

**8. RUL 线性回归原理？如何预测到 70%？**

**答：**
- 输入：`GET /history` 返回的 **soh 数组**  
- x = 采样序号 0,1,2…；y = SOH  
- 最小二乘求 `y = slope·x + intercept`  
- slope ≥ 0 → 「趋势异常」  
- 否则解 `70 = slope·x + intercept` 得 targetX，**剩余采样点数** = floor(targetX - 当前点数)  
- **纯前端计算**，非循环寿命认证  

---

**9. 电池对比分析逻辑？**

**答：**
1. 前端选 2～6 个 packCode → `POST /battery/compare`  
2. 后端查各包历史：currentSoh、avg/min/max SOH、sohDeclineRate（首末 SOH 差/天数）、健康等级  
3. 前端并行 `getPackHealthRadar` 叠加雷达  
4. `diagnoseCompareFleet()` 生成车队摘要 + 每包折叠诊断  

---

**10. 健康报告如何生成、预览与导出？**

**答：**
1. **ReportView.vue** 根据选项调用 detail / list / radar / soh 分布 API  
2. **`batteryDiagnosis.js`** 生成诊断章节  
3. 组装 `reportData.sections`（概述、基本信息、雷达、诊断、建议）  
4. 页面预览渲染；导出调用 **`reportDownload.js`**：HTML Blob 下载、CSV+BOM、或 `window.print()` 另存 PDF  

---

### 四、系统设计与测试类

**1. 三层架构各自职责？**

**答：** 见本文「问题 3」。前端负责展示与交互；服务层负责业务规则与 API；数据层负责持久化与约束。

---

**2. E-R 图实体与关系？**

**答：**
```
user（独立）

battery_pack ──1:N── battery_history
battery_pack ──1:1── battery_realtime（业务）
battery_pack ──1:N── alarm_record
```

---

**3. 功能测试用例与异常场景？**

**答（可口述示例）：**

| 用例 | 预期 |
|------|------|
| 正确 CSV 上传 | successCount>0，列表 SOH 更新 |
| 空文件/非 CSV | 后端返回错误提示 |
| 字段不足行 | 该行 fail，其他行成功 |
| 未登录访问 `/` | 跳转登录 |
| user 访问数据上传 | 权限拦截 |
| 对比选 1 包 | 前端提示至少 2 包 |
| 无历史数据详情 | 后端 mock 曲线或空图 |

异常：Network 失败 → `ElMessage.error`；解析 NaN → 默认值；雷达 API 失败 → 空分数占位。

---

**4. 性能测试指标？**

**答（诚实口径）：**
- 毕设以**功能验证**为主，未做正式压测报告  
- 开发环境主观观察：列表/仪表盘接口通常 **<500ms**（本地 MySQL、数据量小）  
- 已知瓶颈：`getBatteryList` 对每包查 realtime 存在 **N+1**（见问题 8）  
- 可改进：批量 IN 查询、history 分页、索引优化  

---

**5. 创新点？相比传统系统？**

**答：**
1. **Web 化集中监控**：多包 SOH 分布 + 五维雷达 + 对比 + 报告一体  
2. **可解释规则引擎**：雷达/诊断非黑盒 ML，便于运维理解  
3. **NASA 公开数据一键接入**：演示真实老化形态  
4. **前后端分离 + 统一 CSV 管道**：本地/NASA 同源入库  

---

**6. 不足与后续优化？**

**答：**
1. RUL 为线性外推示意，x 为采样序号  
2. NASA SOC/SOH 为估算，非车载 BMS  
3. 列表 N+1、历史逐条 insert 可优化  
4. 安全：开发环境 permitAll，生产需收紧  
5. 报告 PDF 未嵌入图表截图  
6. 后续：真实 BMS 对接、非线性 SOH 模型、Redis 缓存、WebSocket 实时推送  

---

### 五、CSV / 导出专属提问

**1. `convertToCSV` 为何固定表头顺序？如何处理逗号、空值？**

**答：**
- 后端 `split(",")` 按**固定列序**解析；若用 `Object.keys` 顺序不稳定会导致 **soc/soh 字段错位**（历史 NASA 上传 bug）  
- 固定顺序：`pack_code,soc,soh,voltage,current,record_time,temp_max,temp_min,internal_resistance`  
- `null/undefined` → 空字符串；含逗号的值 → 双引号包裹；首尾 `trim()`  

**使用场景：** 仅 NASA 一键导入（内存对象 → CSV 字符串）；用户本地 CSV 直接上传，不经过此函数。

---

**2. 导出 CSV 为何加 `\uFEFF`？不加会怎样？**

**答：**
- `\uFEFF` 是 **UTF-8 BOM**，写在文件最开头  
- **Excel 在 Windows 上** 打开无 BOM 的 UTF-8 CSV 时，常把中文列**乱码**或错误分列  
- 加 BOM 后 Excel 识别为 UTF-8，中文正常  
- `reportDownload.js` 的 `downloadReportAsExcelCsv` 使用 `BOM + csv`  

---

**3. CSV 字符串转 Blob、File 原理？下载流程？**

**答：**
1. **字符串 → Blob**：`new Blob([csvContent], { type: 'text/csv' })`  
2. **Blob → File**（上传用）：`new File([blob], 'nasa_xxx.csv', { type: 'text/csv' })`  
3. **下载**：`URL.createObjectURL(blob)` → `<a href download>` → 编程触发 click → `revokeObjectURL`  
4. **上传**：`FormData.append('file', file)` → POST multipart  

---

**4. 后端 CSV 格式错误、字段缺失如何容错？**

**答：**
- 表头行跳过；空行跳过  
- 字段 `<6`：该行异常，记入 errors  
- 数值：`parseDouble` 空/非法 → 0.0；NaN/Infinity → 0.0  
- 时间 parse 失败：该行失败  
- temp/内阻可选：缺省默认值  
- 单行失败**不中断**整个文件，返回 successCount / failCount / errors 列表  

---

## 总结

系统当前具备：

- 电池包实时监控与历史趋势（90 点窗口、相对时间轴）
- **车队 / 单包**五维规则评分雷达（非随机、非纯 SOH 映射）
- 车队 SOH 分布（含 &lt;70% 桶、每包最新 SOH）
- **规则诊断**（报告、对比、导出文案）
- 报告生成（含雷达图与诊断章节）、多包五维叠加对比
- NASA / CSV 数据导入与告警评估

- 开发过程中的问题排查见上文「开发过程中遇到的主要问题」；**答辩问答见「答辩常见问题与参考答案」**；**实现细节以「功能实现细节」与「核心功能技术实现说明」为准**。
