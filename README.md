# 动力电池健康管理系统

面向多电池包场景的 **Web 监控与健康管理平台**：支持 CSV / NASA 数据导入、实时状态监测、历史趋势分析、车队与单包五维健康雷达、规则化诊断报告、多包横向对比与告警管理。适用于毕业设计答辩演示、实验室电池数据管理与运维决策参考。

---

## 目录

- [1. 项目简介](#1-项目简介)
- [2. 仓库结构](#2-仓库结构)
- [3. 技术架构](#3-技术架构)
- [4. 功能模块详解](#4-功能模块详解)
- [5. 数据库设计](#5-数据库设计)
- [6. 环境要求与安装启动](#6-环境要求与安装启动)
- [7. 配置说明](#7-配置说明)
- [8. API 接口手册](#8-api-接口手册)
- [9. 核心算法与业务规则](#9-核心算法与业务规则)
- [10. 前端工程说明](#10-前端工程说明)
- [11. 后端工程说明](#11-后端工程说明)
- [12. 典型业务流程](#12-典型业务流程)
- [13. 答辩演示建议](#13-答辩演示建议)
- [14. 生产部署](#14-生产部署)
- [15. 常见问题](#15-常见问题)
- [16. 系统局限与改进方向](#16-系统局限与改进方向)
- [17. 相关文档](#17-相关文档)

---

## 1. 项目简介

### 1.1 背景与目标

随着动力电池在储能站、实验平台、测试车队等场景中的广泛应用，需要对多块电池的健康状态（SOH）、运行参数（电压、电流、温度）进行集中监测，并在容量衰减、温度异常时给出可读的告警与维护建议。

本系统提供：

- **可视化监控**：仪表盘、详情曲线、雷达图、分布图  
- **可解释评估**：五维规则评分 + 文本诊断（非黑盒模型）  
- **运维辅助**：对比分析、报告导出、告警记录  

### 1.2 核心指标说明

| 指标 | 含义 | 典型范围 | 在本系统中的来源 |
|------|------|----------|------------------|
| **SOC** | 荷电状态，当前电量占比 | 0～100% | CSV 字段；NASA 路径为充放电进度 + 电压修正估算 |
| **SOH** | 健康状态，容量保持能力 | 常 60～100% | CSV 字段；NASA 路径来自放电记录 SOH 或插值 |
| **告警状态** | 规则引擎输出的文字标签 | 正常 / 健康衰减 / 严重退化 / 温度异常 | 上传或更新实时数据时后端计算 |

### 1.3 重要声明（答辩建议口述）

1. **五维雷达、SOH 分布、诊断报告** 均为 **规则引擎 + 统计**，未训练机器学习模型。  
2. **SOH 趋势预测 / RUL** 为基于历史点的 **线性回归示意**，自变量为采样序号，非循环次数认证。  
3. **NASA 数据集** 用于演示真实老化曲线形态；SOC/SOH 为转换估算，不等同车载 BMS。  
4. 开发环境 Spring Security 为 **`permitAll`**，生产需收紧鉴权。

---

## 2. 仓库结构

```
batterysystem/
├── README.md                      # 本文件：全项目总览（前后端）
├── battery.code-workspace         # 多根工作区配置（可选）
│
├── battery/                       # 后端 Spring Boot 工程
│   ├── src/main/java/...          # 业务代码
│   ├── src/main/resources/
│   │   └── application.yml       # 端口、数据库等
│   ├── database.sql              # 建表 + 示例数据
│   ├── clear_and_reset.bat       # 清空 battery_db 业务表（Windows）
│   └── pom.xml
│
└── battery-health-web/            # 前端 Vue 3 工程
    ├── public/
    │   └── NASA-Battery-Dataset/ # NASA 原始/转换用 CSV（需自行放置）
    ├── src/
    │   ├── views/                # 页面
    │   ├── api/                  # 接口封装
    │   ├── stores/               # Pinia 状态
    │   ├── utils/                # 雷达、诊断、报告导出等
    │   ├── services/             # NASA 数据拉取与转换
    │   └── router/               # 路由与权限
    ├── Introduce.md              # 实现细节、历史问题、答辩笔记
    ├── vite.config.js            # 开发代理 /api → 8081
    └── package.json
```

| 子项目 | 技术栈 | 默认端口 |
|--------|--------|----------|
| `battery` | Spring Boot 2.7.18、Java 17、MyBatis Plus、MySQL | **8081** |
| `battery-health-web` | Vue 3.5、Vite 7、Element Plus、ECharts 6、Pinia、Axios | **5173** |

---

## 3. 技术架构

### 3.1 总体架构

```mermaid
flowchart TB
  subgraph client [浏览器]
    UI[Vue 3 页面]
    Pinia[Pinia auth]
    ECharts[ECharts 图表]
  end

  subgraph dev [开发环境]
    Vite[Vite :5173]
  end

  subgraph server [后端]
    Ctrl[Controller 层]
    Svc[Service 层]
    Mapper[MyBatis Plus]
  end

  DB[(MySQL)]

  UI --> Pinia
  UI --> ECharts
  UI -->|/api/*| Vite
  Vite -->|去掉 /api 前缀| Ctrl
  Ctrl --> Svc --> Mapper --> DB
```

### 3.2 请求代理规则

前端 `src/utils/request.js` 设置 `baseURL: '/api'`。  
`vite.config.js` 将 `/api` 代理到 `http://localhost:8081`，并 **rewrite 去掉 `/api` 前缀**。

| 浏览器请求 | 实际到达后端 |
|------------|----------------|
| `GET http://localhost:5173/api/batteries` | `GET http://localhost:8081/batteries` |
| `POST http://localhost:5173/api/data/upload` | `POST http://localhost:8081/data/upload` |

### 3.3 统一响应格式

后端所有接口返回 `Result<T>`：

```json
{
  "code": 200,
  "message": "success",
  "data": { }
}
```

失败时 `code` 常为 `500`，`message` 为错误说明。前端在 `request.js` 响应拦截器中直接返回 `response.data`（即整个 Result 对象），页面内判断 `res.code === 200`。

### 3.4 数据流（端到端）

```text
┌─────────────┐     POST /data/upload      ┌──────────────────┐
│ CSV / NASA  │ ─────────────────────────► │ battery_history  │
└─────────────┘                            └────────┬─────────┘
                                                    │ 按 pack_id 分组
                                                    │ 取 max(record_time)
                                                    ▼
                                           ┌──────────────────┐
                                           │ battery_realtime │ + alarm_status
                                           └────────┬─────────┘
                                                    │
        ┌──────────────────────────────────────────┼──────────────────────────┐
        ▼                    ▼                     ▼                          ▼
   GET /batteries      statistics/soh        statistics/health          /{id}/history
   列表/详情            车队分布柱图           车队五维雷达                 详情曲线
```

---

## 4. 功能模块详解

### 4.1 仪表盘 `/`

| 功能 | 接口 | 说明 |
|------|------|------|
| 车队 SOH 分布 | `GET /batteries/statistics/soh` | 区间：`<70`、`70-75`…`95-100`；每包取实时表最新 SOH |
| 车队五维雷达 | `GET /batteries/statistics/health` | 五维：容量、功率、内阻、温升、**均衡度**（包间电压 CV） |
| 进入详情 | `GET /batteries` | 列表展示 packCode、SOH、告警等 |

### 4.2 电池详情 `/battery/:id`

| 功能 | 接口 | 说明 |
|------|------|------|
| 基本信息卡 | `GET /batteries/{id}` | SOC/SOH/电压/电流/功率/温度/告警；健康等级：优/良/可关注 |
| SOH/SOC 曲线 | `GET /batteries/{id}/history?points=90` | 固定最近 **90 条**；横轴为相对首点的小时数 |
| 功率曲线 | 同上 | 前端对功率序列再按约 **30 天**窗口筛选 |
| 单包五维雷达 | `GET /batteries/{id}/health-radar` | 第五维为 **电压稳定性**（本包历史电压 CV） |
| RUL 提示 | 前端计算 | 对 SOH 序列线性回归，外推至 70%（示意） |

> 详情页 **无** SOH/SOC 的 30/60/90 天切换器（已移除）。

### 4.3 电池对比 `/compare`

| 功能 | 接口 | 说明 |
|------|------|------|
| 对比计算 | `POST /battery/compare` | body: `{ "packCodes": ["B0005","B0006"] }`，2～6 个 |
| 对比表 | 同上返回 | 含 currentSoh、avg/min/max、sohDeclineRate、健康等级等 |
| 五维叠加 | 多次 `GET .../health-radar` | 每个 packCode 映射到 id 后并行请求 |
| 诊断面板 | 前端 `diagnoseCompareFleet` | 车队摘要 + 每包折叠诊断 |

### 4.4 报告生成 `/report`

报告由 **前端组装**，无单独「生成报告」必调后端（后端另有 `/api/report/*` 接口，当前页面主要不用）。

| 模式 | 触发条件 | 调用的接口组合 |
|------|----------|----------------|
| 单包报告 | 表单仅选 **1** 个电池 | `getDetail` + `getPackHealthRadar` + `batteryDiagnosis` 生成章节 |
| 车队报告 | 未选或多选 | `getList` + `getHealthRadar` + `getSOHDistribution` + 车队诊断章节 |

导出（`reportDownload.js`）：

- **HTML**：完整章节 + 诊断文字  
- **CSV**：表格化章节（Excel 可打开）  
- **PDF**：浏览器打印对话框另存为 PDF（图表未嵌入截图，有文字说明）

报告章节示例（单包）：概述 → 基本信息 → **五维健康评估（雷达图）** → 健康分析 → 诊断结论 → 维护检修建议。

### 4.5 数据上传 `/data-upload`（管理员）

| 方式 | 路径 | 说明 |
|------|------|------|
| CSV 上传 | `POST /api/data/upload` | `multipart/form-data`，字段名 `file` |
| NASA 一键导入 | 前端 `dataFetcher.js` | 读取 `public/NASA-Battery-Dataset/*.csv`，转换后 POST 同上 |

上传记录列表存于浏览器 **localStorage**（`uploadHistory`），非数据库表。

### 4.6 电池包管理 `/battery-management`（管理员）

增删改电池包：`POST/PUT/DELETE /batteries`，创建时同步插入一条 `battery_realtime`。

### 4.7 告警 `/alarms` 与配置 `/alert-config`

| 功能 | 说明 |
|------|------|
| 告警列表 | `GET /alarms` |
| 清空告警 | `DELETE /alarms` |
| 告警产生时机 | CSV 上传更新实时数据时，若 `evaluateAlarm` 非「正常」且不存在同标签未解决记录，则插入 `alarm_record` |
| 告警配置 | `GET/POST /config`（阈值等，管理员） |

### 4.8 认证与权限

| 角色 | 能力摘要 |
|------|----------|
| **admin** | 全部页面 + 上传 + 电池管理 + 告警配置 + 清空告警 |
| **user** | 仪表盘、详情、告警查看 |

路由守卫：`router/index.js` + `stores/auth.js`（`PERMISSIONS` / `ROLE_PERMISSIONS`）。  
请求头：`Authorization: Bearer <token>`（`request.js` 从 localStorage 读取）。

---

## 5. 数据库设计

### 5.1 ER 关系（逻辑）

```text
battery_pack (1) ──< (N) battery_history
        │
        ├──< (1) battery_realtime   # 每包一条最新状态（业务上按最新 record_time 更新）
        └──< (N) alarm_record

user                              # 登录账号，独立
```

### 5.2 表说明

#### `battery_pack` 电池包

| 字段 | 说明 |
|------|------|
| id | 主键 |
| pack_code | 唯一编号，CSV 第一列、对比与展示用 |
| pack_type | 类型，默认 pack |
| total_capacity / initial_soh | 标称容量与初始 SOH |

#### `battery_realtime` 实时数据

每个电池包在业务上维护 **当前最新** 一条记录（上传后按 `record_time` 取 max 覆盖更新）。

| 字段 | 说明 |
|------|------|
| soc, soh, voltage, current, power | 运行参数 |
| temp_max, temp_min | 温度 |
| internal_resistance | 内阻（Ω，小数） |
| alarm_status | 正常 / 健康衰减 / 严重退化 / 温度异常 |
| record_time | 对应历史最新时刻 |

#### `battery_history` 历史数据

每次上传/插入一条时间序列点，供曲线与单包电压 CV 使用。

#### `alarm_record` 告警记录

| 字段 | 说明 |
|------|------|
| alarm_level | critical / warning 等 |
| alarm_label | 与 alarm_status 文案对应 |
| resolved | 0 未解决，1 已解决 |

#### `user` 用户

密码 BCrypt 存储；`database.sql` 预置 admin / user。

### 5.3 库名对齐（必读）

| 来源 | 库名 |
|------|------|
| `application.yml`（当前后端） | **`battery_db`** |
| `database.sql` 脚本 CREATE DATABASE | **`battery_health_system`** |
| `clear_and_reset.bat` | **`battery_db`** |

**任选一种对齐方式：**

```sql
-- 方式 A：改脚本库名后导入
CREATE DATABASE battery_db ...
USE battery_db;
-- 执行建表语句

-- 方式 B：改 application.yml
spring.datasource.url: jdbc:mysql://localhost:3306/battery_health_system?...
```

---

## 6. 环境要求与安装启动

### 6.1 环境清单

| 软件 | 版本建议 |
|------|----------|
| JDK | 17+ |
| Maven | 3.6+ |
| Node.js | 20.19+ 或 22.12+ |
| npm | 随 Node 安装 |
| MySQL | 5.7+ / 8.0 |
| Git | 可选 |

### 6.2 第一次运行（推荐顺序）

#### 步骤 1：MySQL

```bash
# 登录 MySQL 后执行（请先统一库名为 battery_db 或改 yml）
mysql -u root -p < battery/database.sql
```

修改 `battery/src/main/resources/application.yml`：

```yaml
spring:
  datasource:
    url: jdbc:mysql://localhost:3306/battery_db?useSSL=false&serverTimezone=Asia/Shanghai&characterEncoding=utf-8
    username: root
    password: <你的密码>
server:
  port: 8081
```

#### 步骤 2：后端

```bash
cd battery
mvn spring-boot:run
```

看到 Spring Boot 启动日志且无数据库报错即成功。可访问：`http://localhost:8081/batteries`（返回 JSON 需带 Accept，或用前端访问）。

#### 步骤 3：前端

```bash
cd battery-health-web
npm install
npm run dev
```

浏览器打开：**http://localhost:5173**  
使用 `admin` / `admin123` 登录（须与 `database.sql` 中用户一致）。

#### 步骤 4：导入演示数据（可选）

- 管理员进入 **数据上传**，上传符合格式的 CSV；或  
- 使用 **从 NASA 数据集上传**（需 `public/NASA-Battery-Dataset/` 下有 B0005、B0006、B0007、B0018 等文件）。

### 6.3 预置账号

| 用户名 | 密码 | 角色 |
|--------|------|------|
| admin | admin123 | 管理员 |
| user | user123 | 普通用户 |

### 6.4 清空业务数据（Windows）

```bat
battery\clear_and_reset.bat
```

脚本内 MySQL 密码为 `123456`，库名为 `battery_db`；若不一致请编辑 bat 文件。

---

## 7. 配置说明

### 7.1 后端 `application.yml`

| 配置项 | 含义 |
|--------|------|
| `server.port` | 默认 8081 |
| `spring.datasource.*` | MySQL 连接 |
| `spring.servlet.multipart.max-file-size` | 上传大小限制 10MB |

### 7.2 前端 `vite.config.js`

| 配置项 | 含义 |
|--------|------|
| `server.port` | 5173 |
| `server.proxy['/api']` | 转发到后端并去掉 `/api` |

### 7.3 前端 Mock 开关

`src/api/battery.js` 中 `USE_MOCK = false` 时使用真实后端；改为 `true` 可离线演示（无数据库）。

---

## 8. API 接口手册

> 下列为 **后端路径**；浏览器请求 = `/api` + 路径。

### 8.1 认证 `/auth`

| 方法 | 路径 | 请求体 / 参数 | 说明 |
|------|------|---------------|------|
| POST | `/auth/login` | `{ "username","password" }` | 返回 token + user |
| POST | `/auth/register` | 用户信息 | 注册 |
| GET | `/auth/current` | Header: Bearer token | 当前用户 |
| PUT | `/auth/password` | 旧密码、新密码 | 修改密码 |
| POST | `/auth/logout` | — | 登出 |

### 8.2 电池 `/batteries`

| 方法 | 路径 | 说明 |
|------|------|------|
| GET | `/batteries` | 列表项：id, packCode, soc, soh, voltage, current, temperature, alarmStatus |
| GET | `/batteries/{id}` | 详情 + healthLevel（优/良/可关注） |
| GET | `/batteries/{id}/realtime` | 与详情类似，强调实时 |
| GET | `/batteries/{id}/history?points=90` | `{ times[], soc[], soh[], power[] }`，times 为相对小时 |
| GET | `/batteries/{id}/health-radar` | `{ indicators[], scores[] }`，五维 0～100 |
| GET | `/batteries/statistics/soh` | `{ ranges[], counts[], minSOH, maxSOH, avgSOH }` |
| GET | `/batteries/statistics/health` | 车队雷达 indicators + scores |
| POST | `/batteries` | 创建电池包 + 初始实时记录 |
| PUT | `/batteries/{id}` | 更新 |
| DELETE | `/batteries/{id}` | 删除（级联由库表外键决定） |

**health-radar 响应示例：**

```json
{
  "code": 200,
  "data": {
    "indicators": ["容量保持率", "功率保持率", "内阻增长", "温升特性", "电压稳定性"],
    "scores": [92.3, 78.5, 85.0, 88.0, 76.2]
  }
}
```

### 8.3 对比 `/battery`

**请求：**

```http
POST /battery/compare
Content-Type: application/json

{
  "packCodes": ["NASA_B0005", "NASA_B0006"]
}
```

**响应要点：** `batteries[]`（每包统计）、`summary`（bestBattery、worstBattery、avgAllSoh、sohDifference、recommendation）。

> 注意：`summary.bestBattery` / `worstBattery` 字段来自后端 `Collections.min/max` 按 SOH 选取，阅读 UI「最佳/最差」时请对照表格 `currentSoh` 数值。

### 8.4 数据 `/data`

```http
POST /data/upload
Content-Type: multipart/form-data

file: <csv文件>
```

**响应：** `UploadResultDTO`（fileName、successCount、failCount、errors[]）。

### 8.5 告警 `/alarms`

| 方法 | 路径 | 说明 |
|------|------|------|
| GET | `/alarms` | 告警列表 |
| DELETE | `/alarms` | 清空 / 标记解决（以实现为准） |

### 8.6 配置 `/config`

| 方法 | 路径 | 说明 |
|------|------|------|
| GET | `/config` | 读取告警阈值配置 |
| POST | `/config` | 保存配置 |

### 8.7 报告 `/api/report`（后端预留）

| 方法 | 路径 | 说明 |
|------|------|------|
| POST | `/api/report/generate` | 服务端生成报告（当前前端 ReportView 主要用本地组装） |
| GET | `/api/report/history` | 报告历史 |

### 8.8 用浏览器调试 API

1. 运行项目，F12 → **Network（网络）**（不是 Console）。  
2. 勾选 **Preserve log**。  
3. 操作页面，筛选 `batteries`、`upload`、`compare` 等关键字。  
4. 查看 **Request URL**、**Response** JSON。

Console 中可能出现 `发送请求: /batteries/...`（来自 `request.js`），仅作辅助。

---

## 9. 核心算法与业务规则

### 9.1 后端告警规则 `evaluateAlarm`

| 条件 | alarm_status |
|------|----------------|
| SOH < 70% | 严重退化 |
| SOH < 85% | 健康衰减 |
| temp_max > 55℃ | 温度异常 |
| 否则 | 正常 |

### 9.2 车队 SOH 分布 `getSOHDistribution`

- 遍历所有 `battery_pack`，每包查 `battery_realtime` 最新一条（`order by record_time desc limit 1`）。  
- 分桶：`<70`、`70-75`、`75-80`、`80-85`、`85-90`、`90-95`、`95-100`（100% 归入末档）。  

### 9.3 五维评分 `computeRadarScores`

实现类：`BatteryServiceImpl.java`。

| 维度 | 计算要点 | 分数范围 |
|------|----------|----------|
| 容量保持率 | `clip(soh, 0, 100)` | 0～100 |
| 功率保持率 | `power / 8400 * 100`（8400W 为 NASA 电流量纲下的演示标尺） | 0～100，无效时 50 |
| 内阻增长 | 相对 0.02Ω 的增长率分段线性扣分 | 约 20～100 |
| 温升特性 | `temp_max - temp_min`，温差越小分越高 | 约 20～100 |
| 均衡度/电压稳定性 | `scoreBalanceFromCv(CV)`，CV=σ/μ | 约 30～100，无效默认 80 |

**车队第五维 CV：** 各包 **当前电压** 的标准差/均值（至少 2 包）。  
**单包第五维 CV：** 该包 **全部 history 电压** 的标准差/均值（至少 2 个点）。

### 9.4 前端规则诊断 `batteryDiagnosis.js`

| 严重程度 | 典型触发 |
|----------|----------|
| critical | SOH<70%；温度≥55℃；SOH 日降率很慢但极低等 |
| warning | SOH 70～85%；温度 45～55℃；SOC<15% 等 |
| info / normal | 缓慢衰减或无明显问题 |

输出结构：`problems[]`、`maintenance[]`、`repair[]`、`summary`，供报告与对比页展示。

### 9.5 SOH 趋势与 RUL（前端 `BatteryDetail.vue`）

- 对 SOH 数组下标 `0..n-1` 做 **最小二乘线性回归**。  
- 斜率 ≥ 0 → 显示「趋势异常」。  
- 否则求 SOH=70 对应下标，与当前长度差作为 **剩余点数示意**（文案可能为「N 次」实为点序号差）。  
- 预测曲线延伸 20 个点，横轴标签为相对最后实测点的 `+Nh` / `+Nd`。

### 9.6 NASA 数据转换 `dataFetcher.js`（摘要）

| 步骤 | 说明 |
|------|------|
| 读取 | `fetch('/NASA-Battery-Dataset/B0005.csv')` 等 |
| 主序列 | 优先 charge 记录，约采样 100 点 |
| SOH | 放电记录 SOH 或按进度插值 |
| SOC | 充放电进度 + 电压 bonus，clip 5～100% |
| 电流 | ×1000 写入（影响功率与 8400W 标尺） |
| 输出 CSV 行 | pack_code=`NASA_B0005` 等，再 POST upload |

---

## 10. 前端工程说明

### 10.1 目录与职责

```
src/
├── views/
│   ├── Dashboard.vue          # 车队 SOH + 车队雷达
│   ├── BatteryDetail.vue      # 曲线 + 单包雷达 + RUL
│   ├── BatteryCompare.vue     # 对比 + 叠加雷达 + 诊断
│   ├── ReportView.vue         # 报告生成与导出
│   ├── DataUpload.vue         # CSV / NASA 上传
│   ├── BatteryManagement.vue  # CRUD
│   ├── AlarmView.vue
│   ├── AlertConfig.vue
│   ├── LoginView.vue / RegisterView.vue
│   └── AboutView.vue
├── api/
│   ├── battery.js             # 电池与统计 API
│   ├── auth.js
│   ├── alarm.js
│   └── config.js
├── utils/
│   ├── request.js             # Axios + JWT 头
│   ├── radarChart.js          # 五维 ECharts 配置复用
│   ├── batteryDiagnosis.js    # 规则诊断与报告章节
│   └── reportDownload.js      # HTML/CSV/PDF 导出
├── services/
│   └── dataFetcher.js         # NASA 转换
└── stores/
    └── auth.js                # 登录态与权限
```

### 10.2 关键依赖版本（见 package.json）

- vue ^3.5、vue-router ^5、pinia ^3  
- element-plus ^2.13、echarts ^6、axios ^1.14  
- vite ^7  

### 10.3 常用命令

```bash
npm run dev      # 开发 http://localhost:5173
npm run build    # 构建 dist/
npm run preview  # 预览构建结果
npm run lint     # ESLint + oxlint
```

---

## 11. 后端工程说明

### 11.1 分层结构

```
com.example.battery
├── controller/      # REST 入口，@CrossOrigin 允许跨域
├── service/         # 业务接口
│   └── impl/        # BatteryServiceImpl、DataUploadServiceImpl 等
├── mapper/          # MyBatis Plus BaseMapper
├── entity/          # 与表对应
├── dto/             # 前后端传输对象
├── config/          # SecurityConfig（当前 permitAll）
└── utils/           # JWTUtils 等
```

### 11.2 主要 Service

| 类 | 职责 |
|----|------|
| `BatteryServiceImpl` | 列表、详情、历史、SOH 分布、车队/单包雷达 |
| `DataUploadServiceImpl` | CSV 解析、历史入库、实时同步、告警插入 |
| `BatteryCompareServiceImpl` | 多包对比统计与 summary |
| `AlarmServiceImpl` | 告警查询与处理 |
| `UserServiceImpl` | 登录注册 JWT |

### 11.3 常用命令

```bash
cd battery
mvn clean package -DskipTests
java -jar target/battery-health-system-0.0.1-SNAPSHOT.jar
mvn spring-boot:run
```

---

## 12. 典型业务流程

### 12.1 CSV 上传更新全库状态

```mermaid
sequenceDiagram
  participant U as 用户
  participant F as DataUpload.vue
  participant B as DataController
  participant S as DataUploadServiceImpl
  participant DB as MySQL

  U->>F: 选择 CSV
  F->>B: POST /api/data/upload
  B->>S: processCSV
  S->>DB: insert battery_history
  S->>S: 按 pack 取最新记录
  S->>DB: update battery_realtime
  S->>S: evaluateAlarm
  S->>DB: 可选 insert alarm_record
  B-->>F: UploadResultDTO
  F-->>U: 成功/失败行提示
```

### 12.2 单包报告生成

```text
用户选 1 个 pack → getDetail(id) + getPackHealthRadar(id)
                → buildSingleBatteryReportSections()
                → 渲染 radar-chart-{index}、诊断面板
                → 可选 downloadReportByFormat(html/csv/pdf)
```

### 12.3 答辩推荐演示路径（约 8 分钟）

1. 登录 admin → 仪表盘（车队分布 + 雷达）  
2. 进入 SOH 较低或 NASA 包详情 → 曲线 + 单包雷达 + RUL 一句带过  
3. 对比页选 2～3 个 NASA 包 → 表格 + 叠加雷达 + 诊断折叠  
4. 报告页选单包生成 → 展示诊断章节 → 导出 HTML  
5. 数据上传页说明 CSV 格式与 NASA 来源（30 秒）  
6. 口述局限：规则评分、NASA 估算、RUL 示意  

---

## 13. 答辩演示建议

### 13.1 三分钟项目介绍模板

> 本系统是针对多电池包的健康管理平台，后端 Spring Boot + MySQL，前端 Vue3 + ECharts。数据通过 CSV 或 NASA 老化数据集导入，历史数据入库后同步每包最新状态。系统提供车队 SOH 分布与五维健康雷达，单包详情可看趋势与电压稳定性评分，并支持多包对比、规则引擎生成诊断报告。五维评分和告警基于可解释规则，便于运维理解；SOH 预测为线性趋势示意。后续可对接真实 BMS 与国标告警体系。

### 13.2 高频追问简答

| 问题 | 简答方向 |
|------|----------|
| 和机器学习关系？ | 主流程规则引擎；仅 SOH 趋势用线性回归示意 |
| 五维怎么算的？ | 见 README 9.3 或 Introduce.md |
| 车队和单包雷达区别？ | 第五维：均衡度 vs 电压稳定性 |
| 数据从哪来？ | CSV 实测字段；NASA 为公开数据集转换 |
| 8400W？ | NASA 导入电流量纲下的演示归一化标尺 |

---

## 14. 生产部署

### 14.1 前端

```bash
cd battery-health-web
npm run build
# 将 dist/ 部署至 Nginx root
```

Nginx 示例：

```nginx
location / {
  root /var/www/battery-health-web/dist;
  try_files $uri $uri/ /index.html;
}
location /api/ {
  proxy_pass http://127.0.0.1:8081/;
}
```

### 14.2 后端

```bash
cd battery
mvn clean package -DskipTests
java -jar target/*.jar --spring.config.location=application-prod.yml
```

生产务必：修改数据库密码、收紧 `SecurityConfig`、关闭 SQL stdout 日志。

---

## 15. 常见问题

| 现象 | 可能原因 | 处理 |
|------|----------|------|
| 前端 404 | 后端未启或端口不对 | 确认 8081、Vite proxy |
| 401 / 登录失败 | 用户未导入或密码错 | 执行 database.sql |
| 数据库连接失败 | 库名/账号不一致 | 对齐 battery_db 与 yml |
| NASA 无数据 | public 下无 CSV | 解压 NASA 数据到 `public/NASA-Battery-Dataset/` |
| 雷达全 0 | 无 realtime | 先上传 CSV |
| 曲线很直/点少 | 历史不足 90 条 | 多上传一些行 |
| 对比无某包 | packCode 与库中不一致 | 用列表里显示的 packCode |
| CORS 错误 | 生产未配 Nginx 同源代理 | 前后端同域或配 CORS |
| clear_and_reset 失败 | bat 内密码/库名不对 | 编辑 bat 或手动 SQL 删除 |

---

## 16. 系统局限与改进方向

| 局限 | 说明 |
|------|------|
| 规则评分 | 阈值与公式为演示设定，未对标国标或厂商 BMS |
| NASA SOC/SOH | 估算值，不宜作安全认证依据 |
| RUL | 采样序号回归，非循环寿命模型 |
| 列表查询 | 仍存在按包循环查实时的 N+1，大数据量需优化 |
| 安全 | 开发环境接口全开放，生产需 JWT 校验链 |
| 报告 PDF | 无服务端渲染图表，PDF 为打印方案 |

**可扩展方向：** 对接真实 BMS 协议、引入 LSTM/随机森林 RUL、Redis 缓存统计、批量实时查询、报告 PDF 含图、移动端适配。

---

## 17. 相关文档

| 文档 | 说明 |
|------|------|
| [battery-health-web/Introduce.md](battery-health-web/Introduce.md) | 实现细节、历史 Bug、NASA、答辩笔记（与代码同步维护） |
| [battery-health-web/README.md](battery-health-web/README.md) | 前端长文档（含大量代码摘录） |
| [battery/database.sql](battery/database.sql) | 建表与示例数据 |
| [battery/HELP.md](battery/HELP.md) | Spring 官方链接 |

---

## 许可证与数据声明

- 项目代码用于教学与毕业设计演示。  
- **NASA Ames Prognostics Center of Excellence** 锂电池老化数据集版权归原机构所有；论文与答辩中请注明来源、引用方式及非商业演示用途。  

---

**文档维护**：修改接口、算法或页面流程后，请同步更新本 README 与 `Introduce.md`，避免答辩材料与运行行为不一致。
