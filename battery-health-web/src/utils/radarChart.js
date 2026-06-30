/** ECharts 五维雷达图配置（详情 / 报告 / 对比共用） */

export const RADAR_COMPARE_COLORS = [
  { line: '#00d4ff', area: 'rgba(0, 212, 255, 0.25)', item: '#00d4ff' },
  { line: '#00ff88', area: 'rgba(0, 255, 136, 0.2)', item: '#00ff88' },
  { line: '#ffaa00', area: 'rgba(255, 170, 0, 0.18)', item: '#ffaa00' },
  { line: '#e6a23c', area: 'rgba(230, 162, 60, 0.18)', item: '#e6a23c' },
  { line: '#f56c6c', area: 'rgba(245, 108, 108, 0.15)', item: '#f56c6c' },
  { line: '#a78bfa', area: 'rgba(167, 139, 250, 0.18)', item: '#a78bfa' }
]

/**
 * @param {Object} opts
 * @param {string[]} opts.indicators
 * @param {{ name: string, values: number[], colorIndex?: number }[]} opts.series
 */
export function buildRadarChartOption({ indicators = [], series = [] }) {
  const safeIndicators = indicators?.length
    ? indicators
    : ['容量保持率', '功率保持率', '内阻增长', '温升特性', '均衡度']

  return {
    tooltip: {
      trigger: 'item',
      formatter(params) {
        let result = `${params.name}<br/>`
        const vals = params.value || []
        for (let i = 0; i < safeIndicators.length && i < vals.length; i++) {
          result += `${safeIndicators[i]}: ${Number(vals[i]).toFixed(1)} 分<br/>`
        }
        return result
      },
      backgroundColor: 'rgba(0, 20, 40, 0.9)',
      borderColor: '#00d4ff',
      textStyle: { color: '#ffffff' }
    },
    legend: series.length > 1
      ? {
          data: series.map((s) => s.name),
          textStyle: { color: 'rgba(160, 196, 232, 0.9)' },
          bottom: 0
        }
      : undefined,
    radar: {
      indicator: safeIndicators.map((name) => ({ name, max: 100, min: 0 })),
      shape: 'circle',
      center: series.length > 1 ? ['50%', '48%'] : ['50%', '52%'],
      radius: series.length > 1 ? '58%' : '62%',
      name: {
        textStyle: { color: 'rgba(160, 196, 232, 0.9)', fontSize: 11 }
      },
      splitArea: {
        areaStyle: { color: ['rgba(0, 212, 255, 0.08)', 'rgba(0, 212, 255, 0.03)'] }
      },
      axisLine: { lineStyle: { color: 'rgba(0, 212, 255, 0.3)' } },
      splitLine: { lineStyle: { color: 'rgba(0, 212, 255, 0.2)' } }
    },
    series: [
      {
        type: 'radar',
        data: series.map((item, index) => {
          const palette = RADAR_COMPARE_COLORS[item.colorIndex ?? index % RADAR_COMPARE_COLORS.length]
          return {
            value: item.values,
            name: item.name,
            areaStyle: { color: palette.area },
            lineStyle: { color: palette.line, width: 2 },
            itemStyle: { color: palette.item }
          }
        })
      }
    ]
  }
}

export function averageRadarScore(scores = []) {
  if (!scores?.length) return 0
  return Math.round((scores.reduce((a, b) => a + b, 0) / scores.length) * 10) / 10
}

export function formatRadarSummary(radarData, label = '评估对象') {
  if (!radarData?.scores?.length) return ''
  const avg = averageRadarScore(radarData.scores)
  const pairs = radarData.indicators
    .map((name, i) => `${name} ${radarData.scores[i]} 分`)
    .join('；')
  return `${label}五维综合得分 ${avg} 分（${pairs}）。`
}
