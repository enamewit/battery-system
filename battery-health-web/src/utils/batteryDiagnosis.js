/** 电池健康诊断文案（报告、对比页共用） */

const LEVEL_LABEL = {
  critical: '严重',
  warning: '较重',
  info: '轻度',
  normal: '正常'
}

const LEVEL_ORDER = { critical: 3, warning: 2, info: 1, normal: 0 }

function maxLevel(a, b) {
  return LEVEL_ORDER[a] >= LEVEL_ORDER[b] ? a : b
}

function round1(n) {
  return Math.round(Number(n) * 10) / 10
}

/**
 * 单包诊断
 * @param {Object} m - 指标：soh/currentSoh, soc/currentSoc, alarmStatus, temperature, sohDeclineRate, packCode 等
 */
export function diagnoseBattery(m = {}) {
  const packCode = m.packCode || m.name || '该电池包'
  const soh = Number(m.soh ?? m.currentSoh ?? 0)
  const soc = Number(m.soc ?? m.currentSoc ?? 0)
  const alarm = m.alarmStatus || '正常'
  const temp = Number(m.temperature ?? m.tempMax ?? 25)
  const declineRate = Number(m.sohDeclineRate ?? 0)

  const problems = []
  const maintenance = []
  const repair = []
  let severity = 'normal'

  if (soh > 0 && soh < 70) {
    severity = maxLevel(severity, 'critical')
    problems.push({
      level: 'critical',
      levelLabel: LEVEL_LABEL.critical,
      title: '容量严重衰减（SOH 低于 70%）',
      description: `当前 SOH 为 ${round1(soh)}%，已低于系统 70% 阈值。可用容量明显不足，继续大倍率充放电可能导致续航骤减、电压骤降，存在安全风险。`
    })
    repair.push('优先安排离线容量测试（OCV/满充满放标定），确认是否需更换模组或整包退役。')
    repair.push('在问题解决前限制快充与大电流放电，避免深度放电（建议 SOC 不低于 20%）。')
  } else if (soh > 0 && soh < 85) {
    severity = maxLevel(severity, 'warning')
    problems.push({
      level: 'warning',
      levelLabel: LEVEL_LABEL.warning,
      title: '健康度衰减（SOH 处于 70%～85%）',
      description: `当前 SOH 为 ${round1(soh)}%，已进入衰减期。容量与峰值功率较新电池下降，长期高负荷会加速老化。`
    })
    maintenance.push('建议每月查看 SOH 趋势，若连续下降加快，提前安排保养或抽检。')
    repair.push('优化充放电策略：避免长期满充存放，减少 90% 以上高 SOC 静置时间。')
  } else if (soh >= 85) {
    maintenance.push('SOH 处于可接受范围，保持现有充放电与热管理策略即可。')
  }

  if (alarm && alarm !== '正常' && alarm !== '无数据') {
    if (alarm.includes('严重') || alarm.includes('退化')) {
      severity = maxLevel(severity, 'critical')
    } else {
      severity = maxLevel(severity, 'warning')
    }
    problems.push({
      level: alarm.includes('严重') ? 'critical' : 'warning',
      levelLabel: alarm.includes('严重') ? LEVEL_LABEL.critical : LEVEL_LABEL.warning,
      title: `系统告警：${alarm}`,
      description: `平台根据 SOH、温度等规则判定为「${alarm}」。请结合历史曲线与现场工况复核，不宜仅凭单次采样忽视。`
    })
  }

  if (declineRate < -0.3) {
    severity = maxLevel(severity, declineRate < -0.8 ? 'critical' : 'warning')
    problems.push({
      level: declineRate < -0.8 ? 'critical' : 'warning',
      levelLabel: declineRate < -0.8 ? LEVEL_LABEL.critical : LEVEL_LABEL.warning,
      title: 'SOH 下降偏快',
      description: `历史窗口内 SOH 平均约 ${round1(declineRate)}%/天（负值表示下降）。若持续该趋势，预计在较短时间内接近 70% 运维阈值。注：基于历史数据线性估算，仅供参考。`
    })
    maintenance.push('排查是否长期高温运行、过充过放或均衡不良，必要时缩短巡检周期。')
  } else if (declineRate < 0 && declineRate >= -0.3) {
    severity = maxLevel(severity, 'info')
    problems.push({
      level: 'info',
      levelLabel: LEVEL_LABEL.info,
      title: 'SOH 缓慢下降',
      description: `SOH 日均变化约 ${round1(declineRate)}%，属正常老化范畴，建议持续监测。`
    })
  }

  if (temp >= 55) {
    severity = maxLevel(severity, 'critical')
    problems.push({
      level: 'critical',
      levelLabel: LEVEL_LABEL.critical,
      title: '温度过高',
      description: `监测最高温度约 ${round1(temp)}℃，超过 55℃ 风险线，可能触发热失控前兆，需立即检查散热与负载。`
    })
    repair.push('检查冷却液/风道/风扇，降低充放电倍率，确认环境温度与连接器温升。')
  } else if (temp >= 45) {
    severity = maxLevel(severity, 'warning')
    problems.push({
      level: 'warning',
      levelLabel: LEVEL_LABEL.warning,
      title: '温度偏高',
      description: `最高温度约 ${round1(temp)}℃，高于 45℃ 建议关注线，长期高温会加速容量衰减。`
    })
    maintenance.push('清洁散热器、检查温控策略，避免阳光直射或密闭舱内堆积热量。')
  }

  if (soc > 0 && soc < 15) {
    severity = maxLevel(severity, 'warning')
    problems.push({
      level: 'warning',
      levelLabel: LEVEL_LABEL.warning,
      title: 'SOC 过低',
      description: `当前 SOC 约 ${round1(soc)}%，处于低电量状态，深度放电会损伤电芯并加速老化。`
    })
    maintenance.push('尽快安排补电至 20% 以上；长期存放建议维持 40%～60% SOC。')
  }

  if (problems.length === 0) {
    problems.push({
      level: 'normal',
      levelLabel: LEVEL_LABEL.normal,
      title: '未发现明显异常',
      description: `${packCode} 当前关键指标在系统阈值内，未发现需立即处置的严重问题。`
    })
  }

  if (maintenance.length === 0) {
    maintenance.push('按运维计划进行目视检查、连接紧固与绝缘检测。')
    maintenance.push('保持 BMS 数据上传完整，便于持续跟踪 SOH/SOC 趋势。')
  }
  if (repair.length === 0 && severity !== 'normal') {
    repair.push('若指标持续恶化，联系厂家或专业维保单位进行深度检测。')
  }
  if (repair.length === 0 && severity === 'normal') {
    repair.push('暂无紧急维修项；出现告警后再启动针对性检修流程。')
  }

  const severityLabel = LEVEL_LABEL[severity]
  const summary = buildDiagnosisSummary(packCode, soh, severity, severityLabel, problems.length)

  return {
    severity,
    severityLabel,
    summary,
    problems,
    maintenance,
    repair,
    toReportParagraphs() {
      return diagnosisToParagraphs(this)
    }
  }
}

function buildDiagnosisSummary(packCode, soh, severity, severityLabel, problemCount) {
  const sohText = soh > 0 ? `当前 SOH ${round1(soh)}%` : 'SOH 数据不足'
  if (severity === 'critical') {
    return `【${severityLabel}】${packCode}：${sohText}。共识别 ${problemCount} 项问题，建议尽快停机评估并安排检修，避免带故障运行。`
  }
  if (severity === 'warning') {
    return `【${severityLabel}】${packCode}：${sohText}。存在需关注的衰减或告警信号，建议加强巡检并在 1～2 周内复测。`
  }
  if (severity === 'info') {
    return `【${severityLabel}】${packCode}：${sohText}。整体可运行，个别指标需持续观察。`
  }
  return `【${severityLabel}】${packCode}：${sohText}。运行状态良好，按日常维护计划执行即可。`
}

/** 转为报告纯文本段落（导出用） */
export function diagnosisToParagraphs(diagnosis) {
  if (!diagnosis) return []
  const lines = [diagnosis.summary, '']
  lines.push('【发现的问题】')
  diagnosis.problems.forEach((p, i) => {
    lines.push(`${i + 1}. [${p.levelLabel}] ${p.title}：${p.description}`)
  })
  lines.push('')
  lines.push('【维护建议】')
  diagnosis.maintenance.forEach((t, i) => lines.push(`${i + 1}. ${t}`))
  lines.push('')
  lines.push('【检修与处置】')
  diagnosis.repair.forEach((t, i) => lines.push(`${i + 1}. ${t}`))
  return lines
}

/** 多包对比：逐包诊断 + 车队结论 */
export function diagnoseCompareFleet(batteries = []) {
  if (!batteries.length) {
    return { fleetSummary: ['暂无对比数据。'], perBattery: [], fleetMaintenance: [], fleetRepair: [] }
  }

  const sorted = [...batteries].sort((a, b) => (b.currentSoh || 0) - (a.currentSoh || 0))
  const best = sorted[0]
  const worst = sorted[sorted.length - 1]
  const avgSoh =
    batteries.reduce((s, b) => s + (b.currentSoh || 0), 0) / batteries.length
  const diff = round1((best.currentSoh || 0) - (worst.currentSoh || 0))
  const alarmCount = batteries.filter((b) => b.alarmStatus && b.alarmStatus !== '正常' && b.alarmStatus !== '无数据').length

  const perBattery = batteries.map((b) => ({
    packCode: b.packCode,
    diagnosis: diagnoseBattery({
      packCode: b.packCode,
      currentSoh: b.currentSoh,
      currentSoc: b.currentSoc,
      alarmStatus: b.alarmStatus,
      temperature: b.temperature,
      sohDeclineRate: b.sohDeclineRate
    })
  }))

  const fleetSummary = [
    `本次共对比 ${batteries.length} 个电池包，平均 SOH ${round1(avgSoh)}%，最优 ${best.packCode}（${round1(best.currentSoh)}%），最差 ${worst.packCode}（${round1(worst.currentSoh)}%），极差 ${diff}%。`,
    alarmCount > 0
      ? `其中 ${alarmCount} 个包存在非「正常」告警，建议优先处理健康度最低且带告警的电池。`
      : '当前对比样本均未触发系统告警，整体一致性较好。'
  ]

  if (diff > 10) {
    fleetSummary.push(
      `SOH 极差超过 10%，说明车队老化不均衡，建议对 ${worst.packCode} 单独建档跟踪，并排查使用强度、温控与充电策略差异。`
    )
  } else if (diff > 5) {
    fleetSummary.push(`SOH 存在一定分化（极差 ${diff}%），建议统一充放电规范并按月对比 SOH 曲线。`)
  } else {
    fleetSummary.push('各包 SOH 差距较小，可维持统一维护节奏，重点关注共性环境因子（温度、充电设施）。')
  }

  const fleetMaintenance = [
    '建立车队 SOH 排行榜，每月更新一次，优先巡检排名后 20% 的电池包。',
    '对高里程或高循环次数的包增加温度与内阻抽检频次。',
    '保持数据持续入库，便于对比页与报告页引用同一套历史窗口。'
  ]

  const fleetRepair = []
  if ((worst.currentSoh || 0) < 70) {
    fleetRepair.push(`${worst.packCode} 已低于 70% 阈值，建议从运营车队中降级使用或安排更换评估。`)
  }
  if (alarmCount > 0) {
    fleetRepair.push('对告警包逐一闭环：确认告警原因 → 现场处置 → 复测 SOH/温度 → 记录工单。')
  }
  if (fleetRepair.length === 0) {
    fleetRepair.push('暂无必须立即停机的电池；若个别包 SOH 持续下滑，再启动专项检修。')
  }

  return { fleetSummary, perBattery, fleetMaintenance, fleetRepair, best, worst, avgSoh, diff }
}

export function severityTagType(severity) {
  const map = { critical: 'danger', warning: 'warning', info: 'info', normal: 'success' }
  return map[severity] || 'info'
}

export function problemLevelTagType(level) {
  return severityTagType(level)
}

/** 构建单包报告 sections */
export function buildSingleBatteryReportSections(battery, opts = {}) {
  const { timeRange, typeName, healthScore, includeRecommendations = true } = opts
  const diagnosis = diagnoseBattery({
    packCode: battery.packCode || battery.name,
    soh: battery.soh,
    soc: battery.soc,
    alarmStatus: battery.alarmStatus,
    temperature: battery.temperature ?? battery.tempMax,
    sohDeclineRate: battery.sohDeclineRate
  })

  const sections = [
    {
      title: '一、报告概述',
      content: [
        `本报告为${typeName}，针对电池包 ${battery.packCode || battery.name} 的专项分析。`,
        `分析时间范围：${timeRange}。本报告基于系统监测数据与规则引擎生成，供运维与答辩展示参考。`
      ]
    },
    {
      title: '二、基本信息',
      content: [
        `电池包编号：${battery.packCode || battery.name}`,
        `当前 SOC：${Math.round(battery.soc || 0)}%`,
        `当前 SOH：${Math.round(battery.soh || 0)}%`,
        `当前电压：${battery.voltage != null ? Number(battery.voltage).toFixed(2) : '—'} V`,
        `当前电流：${battery.current != null ? Number(battery.current).toFixed(2) : '—'} A`,
        `当前功率：${battery.power != null ? Number(battery.power).toFixed(2) : '—'} W`,
        `当前温度：${battery.temperature != null ? Number(battery.temperature).toFixed(1) : '—'} ℃`,
        `告警状态：${battery.alarmStatus || '正常'}`
      ]
    },
    {
      title: '三、五维健康评估',
      content: [
        '基于本电池包实时监测数据与历史电压波动，从容量、功率、内阻、温升、电压稳定性五个维度进行规则评分（0～100 分）。'
      ],
      chartType: 'radar',
      radarMode: 'pack'
    },
    {
      title: '四、健康状态分析',
      content: [
        '通过对电压、电流、温度及 SOH 等参数的监测，评估本包容量保持与运行风险。',
        `综合健康评分（基于 SOH）：${Math.round(battery.soh || healthScore || 0)}/100，等级：${
          (battery.soh || healthScore) >= 90 ? '优秀' : (battery.soh || healthScore) >= 80 ? '良好' : (battery.soh || healthScore) >= 70 ? '一般' : '需关注'
        }。`
      ],
      chartType: 'soh'
    },
    {
      title: '五、诊断结论',
      diagnosis,
      content: diagnosis.toReportParagraphs()
    }
  ]

  if (includeRecommendations) {
    sections.push({
      title: '六、维护与检修建议',
      content: [
        '以下建议由诊断引擎根据当前指标自动生成，请结合现场工况执行。',
        ...diagnosis.maintenance.map((t, i) => `【维护 ${i + 1}】${t}`),
        ...diagnosis.repair.map((t, i) => `【检修 ${i + 1}】${t}`)
      ]
    })
  }

  return sections
}

/** 构建车队/多包报告 sections */
export function buildFleetReportSections(ctx = {}) {
  const {
    batteries = [],
    timeRange,
    typeName,
    healthScore,
    batteryTableData,
    sohDistribution,
    includeRecommendations = true
  } = ctx

  const lowSoh = batteries.filter((b) => (b.soh || 0) < 70)
  const warnSoh = batteries.filter((b) => (b.soh || 0) >= 70 && (b.soh || 0) < 85)

  const fleetProblems = []
  if (lowSoh.length) {
    fleetProblems.push(`共 ${lowSoh.length} 个电池包 SOH 低于 70%：${lowSoh.map((b) => b.packCode || b.name).join('、')}。`)
  }
  if (warnSoh.length) {
    fleetProblems.push(`共 ${warnSoh.length} 个电池包 SOH 在 70%～85% 衰减区：${warnSoh.map((b) => b.packCode || b.name).join('、')}。`)
  }
  if (!fleetProblems.length) {
    fleetProblems.push('车队整体 SOH 分布在可接受区间，暂无批量严重退化信号。')
  }

  const sections = [
    {
      title: '一、报告概述',
      content: [
        `本报告为${typeName}，涵盖 ${timeRange} 内 ${batteries.length} 个电池包的运行与健康状况。`,
        '报告用于支撑车队级巡检决策与单包下钻分析。'
      ]
    },
    {
      title: '二、车队概况与问题摘要',
      content: [
        `系统共监测 ${batteries.length} 个电池包。`,
        ...fleetProblems,
        sohDistribution?.ranges
          ? `SOH 区间分布（各段包数）：${sohDistribution.ranges.map((r, i) => `${r}: ${sohDistribution.counts?.[i] ?? 0}`).join('；')}`
          : ''
      ].filter(Boolean),
      chartType: 'soh'
    },
    {
      title: '三、车队五维健康评估',
      content: [
        '基于全部电池包实时监测数据聚合，从容量、功率、内阻、温升、包间均衡度五个维度进行车队级规则评分（0～100 分）。',
        `车队五维综合参考得分：${healthScore}/100。`
      ],
      chartType: 'radar',
      radarMode: 'fleet'
    },
    {
      title: '四、健康状态分析',
      content: ['各电池包 SOH、告警状态等汇总如下表。'],
      table: {
        columns: ['电池包', '健康度', '循环次数', '容量', '状态'],
        data: batteryTableData
      }
    },
    {
      title: '五、车队诊断结论',
      content: [
        ...fleetProblems,
        lowSoh.length
          ? '【严重程度：高】存在低于 70% 的电池，建议立即列入更换或降级清单。'
          : warnSoh.length
            ? '【严重程度：中】部分电池进入衰减期，需加强月度跟踪。'
            : '【严重程度：低】车队整体风险可控。'
      ],
      diagnosis: {
        severity: lowSoh.length ? 'critical' : warnSoh.length ? 'warning' : 'normal',
        severityLabel: lowSoh.length ? '严重' : warnSoh.length ? '较重' : '正常',
        summary: fleetProblems[0],
        problems: fleetProblems.map((text, i) => ({
          level: lowSoh.length ? 'critical' : 'warning',
          levelLabel: lowSoh.length ? '严重' : '较重',
          title: `车队问题 ${i + 1}`,
          description: text
        })),
        maintenance: [
          '对 SOH 最低的 20% 电池包提高巡检频率',
          '统一充电规范，避免高温快充与长期满充存放',
          '确保告警闭环与数据持续上传'
        ],
        repair: lowSoh.length
          ? ['对 SOH<70% 电池安排容量复测，确认是否退役或更换', '告警包现场测温、查连接与 BMS 记录']
          : ['暂无需批量停机；持续监测衰减加速包']
      }
    }
  ]

  if (includeRecommendations) {
    sections.push({
      title: '六、维护与检修建议',
      content: [
        '【车队维护】按 SOH 排序建立重点包清单，每月复盘。',
        '【环境】检查充电区通风与高温季节温控。',
        '【检修】对告警包执行「复测—处置—销项」流程并留存记录。'
      ]
    })
  }

  return sections
}
