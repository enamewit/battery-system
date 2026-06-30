/** 图表时间轴与说明文案 */

export const SOH_PREDICT_DAYS = 5
export const MAX_CHART_POINTS = 24

const pad2 = (n) => String(n).padStart(2, '0')

export function parseRecordTime(str) {
  if (!str) return null
  const normalized = str.includes('T') ? str : str.replace(' ', 'T')
  const ms = Date.parse(normalized)
  return Number.isNaN(ms) ? null : ms
}

/** 后端未返回 recordTimes 时，用相对小时推算日期（仅用于展示） */
export function inferRecordTimes(recordTimes, relativeHours) {
  if (recordTimes?.length) return recordTimes
  if (!relativeHours?.length) return []

  const spanH = relativeHours[relativeHours.length - 1] - relativeHours[0]
  const end = Date.now()
  const start = end - spanH * 3600 * 1000

  return relativeHours.map((h) => {
    const d = new Date(start + h * 3600 * 1000)
    return `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())} ${pad2(d.getHours())}:${pad2(d.getMinutes())}`
  })
}

export function formatAxisLabel(timestamp, spanHours) {
  const d = new Date(timestamp)
  if (spanHours <= 48) {
    return `${pad2(d.getMonth() + 1)}-${pad2(d.getDate())} ${pad2(d.getHours())}:00`
  }
  return `${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`
}

export function buildTimeSeries(recordTimes, values, relativeHours) {
  if (!values?.length) return []
  const times = inferRecordTimes(recordTimes, relativeHours)
  return values.map((value, i) => {
    const ts = parseRecordTime(times[i])
    if (ts != null) return [ts, value]
    return [Date.now() - (values.length - 1 - i) * 3600000, value]
  })
}

/** 绘图前降采样，避免点过密 */
export function downsampleTimeSeries(series, maxPoints = MAX_CHART_POINTS) {
  if (!series?.length || series.length <= maxPoints) return series || []
  const step = Math.ceil(series.length / maxPoints)
  const picked = []
  for (let i = 0; i < series.length; i += step) {
    picked.push(series[i])
  }
  const last = series[series.length - 1]
  if (picked[picked.length - 1][0] !== last[0]) {
    picked.push(last)
  }
  return picked
}

export function getHistorySpanHours(relativeHours) {
  if (!relativeHours?.length) return 0
  return relativeHours[relativeHours.length - 1] - relativeHours[0]
}

export function buildMeasuredSummary(recordTimes, relativeHours, valueCount) {
  const n = valueCount ?? recordTimes?.length ?? relativeHours?.length ?? 0
  if (n === 0) return ''

  const times = inferRecordTimes(recordTimes, relativeHours)
  const spanH = getHistorySpanHours(relativeHours)
  const spanD = spanH > 0 ? (spanH / 24).toFixed(1) : '—'

  if (times.length >= 2) {
    const start = times[0].slice(0, 16)
    const end = times[times.length - 1].slice(0, 16)
    return `${n} 条实测 · ${start} ~ ${end} · 约 ${spanD} 天`
  }
  return `${n} 条实测 · 约 ${spanD} 天`
}

export function buildSohChartSummary(recordTimes, relativeHours, valueCount) {
  const base = buildMeasuredSummary(recordTimes, relativeHours, valueCount)
  if (!base) return ''
  return `${base}；橙虚线为趋势参考（非实测）`
}

export function formatTooltipTime(timestamp) {
  const d = new Date(timestamp)
  return `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())} ${pad2(d.getHours())}:${pad2(d.getMinutes())}`
}

export function createAxisTooltipFormatter(unit) {
  return (params) => {
    if (!params?.length) return ''
    const p = params.find((x) => x.value != null && x.value[1] != null) || params[0]
    const ts = Array.isArray(p.value) ? p.value[0] : p.axisValue
    const timeStr = typeof ts === 'number' ? formatTooltipTime(ts) : ts
    let html = `<div style="margin-bottom:4px">${timeStr}</div>`
    params.forEach((item) => {
      if (item.value == null) return
      const v = Array.isArray(item.value) ? item.value[1] : item.value
      if (v == null || Number.isNaN(v)) return
      const line = item.marker + ' ' + item.seriesName + ': <b>' + (typeof v === 'number' ? v.toFixed(1) : v) + '</b>' + unit
      html += '<div>' + line + '</div>'
    })
    return html
  }
}
