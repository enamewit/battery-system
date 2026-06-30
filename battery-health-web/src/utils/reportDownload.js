/**
 * 报告下载：HTML、CSV（Excel 可打开）、PDF（通过浏览器打印另存为）
 */

function escapeHtml(text) {
  if (text == null) return ''
  const s = String(text)
  return s
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
}

function escapeCsvCell(value) {
  if (value == null) return ''
  const s = String(value)
  if (/[",\r\n]/.test(s)) return `"${s.replace(/"/g, '""')}"`
  return s
}

function sanitizeFileBase(name) {
  return String(name || 'report')
    .replace(/[/\\?%*:|"<>]/g, '_')
    .replace(/\s+/g, '_')
    .slice(0, 80)
}

function triggerBlobDownload(content, filename, mimeType) {
  const blob = new Blob([content], { type: mimeType })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  link.click()
  URL.revokeObjectURL(url)
}

function buildReportDocumentHtml(reportData, reportForm) {
  const title = escapeHtml(reportData.title)
  const meta = [
    ['生成时间', reportData.generatedAt],
    ['报告类型', reportData.typeName],
    ['时间范围', reportData.timeRange],
    ['导出格式', (reportForm.format || 'html').toUpperCase()]
  ]

  let sectionsHtml = ''
  if (reportData.sections && Array.isArray(reportData.sections)) {
    for (const section of reportData.sections) {
      sectionsHtml += `<section class="sec"><h2>${escapeHtml(section.title)}</h2>`
      if (section.diagnosis) {
        const d = section.diagnosis
        sectionsHtml += `<p class="diag-sev"><strong>综合严重程度：${escapeHtml(d.severityLabel)}</strong></p>`
        sectionsHtml += `<p>${escapeHtml(d.summary)}</p>`
        sectionsHtml += '<h3>发现的问题</h3><ul class="diag-list">'
        for (const p of d.problems || []) {
          sectionsHtml += `<li><strong>[${escapeHtml(p.levelLabel)}] ${escapeHtml(p.title)}</strong>：${escapeHtml(p.description)}</li>`
        }
        sectionsHtml += '</ul><h3>维护建议</h3><ul class="diag-list">'
        for (const t of d.maintenance || []) {
          sectionsHtml += `<li>${escapeHtml(t)}</li>`
        }
        sectionsHtml += '</ul><h3>检修与处置</h3><ul class="diag-list">'
        for (const t of d.repair || []) {
          sectionsHtml += `<li>${escapeHtml(t)}</li>`
        }
        sectionsHtml += '</ul>'
      }
      if (section.content && Array.isArray(section.content)) {
        for (const p of section.content) {
          sectionsHtml += `<p>${escapeHtml(p)}</p>`
        }
      }
      if (section.table && section.table.columns && section.table.data) {
        sectionsHtml += '<table><thead><tr>'
        for (const col of section.table.columns) {
          sectionsHtml += `<th>${escapeHtml(col)}</th>`
        }
        sectionsHtml += '</tr></thead><tbody>'
        for (const row of section.table.data) {
          sectionsHtml += '<tr>'
          for (const col of section.table.columns) {
            const cell = row[col] != null ? row[col] : ''
            sectionsHtml += `<td>${escapeHtml(cell)}</td>`
          }
          sectionsHtml += '</tr>'
        }
        sectionsHtml += '</tbody></table>'
      }
      if (reportForm.includeCharts && (section.chartType === 'soh' || section.chartType === 'radar')) {
        sectionsHtml +=
          '<p class="note">（图表为页面动态渲染，导出文件中未嵌入图表截图；如需含图请使用系统截图或后续扩展 PDF 导出。）</p>'
      }
      sectionsHtml += '</section>'
    }
  }

  const style = `
    body { font-family: "Microsoft YaHei", "PingFang SC", sans-serif; padding: 24px; color: #222; line-height: 1.6; }
    h1 { font-size: 22px; border-bottom: 2px solid #0ac; padding-bottom: 12px; }
    .meta { margin: 16px 0; color: #555; font-size: 14px; }
    .meta span { margin-right: 24px; }
    .sec { margin-top: 28px; }
    .sec h2 { font-size: 16px; color: #0ac; margin-bottom: 12px; }
    .sec h3 { font-size: 14px; color: #333; margin: 14px 0 8px; }
    .sec p { text-indent: 2em; margin: 8px 0; }
    .sec .diag-sev { text-indent: 0; }
    .diag-list { margin: 8px 0 16px 1.5em; line-height: 1.7; }
    .sec .note { text-indent: 0; font-size: 12px; color: #888; }
    table { border-collapse: collapse; width: 100%; margin: 12px 0; font-size: 13px; }
    th, td { border: 1px solid #ccc; padding: 8px 10px; text-align: left; }
    th { background: #f0f9ff; }
  `

  const metaRows = meta.map(([k, v]) => `<span><strong>${escapeHtml(k)}：</strong>${escapeHtml(v)}</span>`).join(' ')

  return `<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${title}</title>
  <style>${style}</style>
</head>
<body>
  <h1>${title}</h1>
  <div class="meta">${metaRows}</div>
  ${sectionsHtml}
</body>
</html>`
}

/** 下载为 .html 文件 */
export function downloadReportAsHtml(reportData, reportForm) {
  const html = buildReportDocumentHtml(reportData, reportForm)
  const base = sanitizeFileBase(reportData.title)
  const ts = new Date().toISOString().slice(0, 19).replace(/[:T]/g, '-')
  triggerBlobDownload(html, `${base}_${ts}.html`, 'text/html;charset=utf-8')
}

/** 下载为 UTF-8 BOM CSV，可用 Excel 打开 */
export function downloadReportAsExcelCsv(reportData, reportForm) {
  const rows = []
  rows.push(['标题', reportData.title])
  rows.push(['生成时间', reportData.generatedAt])
  rows.push(['报告类型', reportData.typeName])
  rows.push(['时间范围', reportData.timeRange])
  rows.push(['包含图表', reportForm.includeCharts ? '是' : '否'])
  rows.push(['包含建议', reportForm.includeRecommendations ? '是' : '否'])
  rows.push([])

  if (reportData.sections && Array.isArray(reportData.sections)) {
    for (const section of reportData.sections) {
      rows.push([`【${section.title}】`])
      if (section.content && Array.isArray(section.content)) {
        for (const p of section.content) {
          rows.push([p])
        }
      }
      if (section.table && section.table.columns && section.table.data) {
        rows.push(section.table.columns)
        for (const item of section.table.data) {
          rows.push(section.table.columns.map((col) => item[col]))
        }
      }
      rows.push([])
    }
  }

  const csv = rows.map((r) => r.map(escapeCsvCell).join(',')).join('\r\n')
  const BOM = '\uFEFF'
  const base = sanitizeFileBase(reportData.title)
  const ts = new Date().toISOString().slice(0, 19).replace(/[:T]/g, '-')
  triggerBlobDownload(BOM + csv, `${base}_${ts}.csv`, 'text/csv;charset=utf-8')
}

/** 打开新窗口并触发打印（用户可选择「另存为 PDF」） */
export function printReportAsPdf(reportData, reportForm) {
  const html = buildReportDocumentHtml(reportData, reportForm)
  const win = window.open('', '_blank')
  if (!win) {
    return false
  }
  win.document.write(html)
  win.document.close()
  win.focus()
  setTimeout(() => {
    win.print()
  }, 300)
  return true
}

/** 根据表单格式执行下载 */
export function downloadReportByFormat(reportData, reportForm) {
  const fmt = (reportForm.format || 'html').toLowerCase()
  if (fmt === 'html') {
    downloadReportAsHtml(reportData, reportForm)
    return 'html'
  }
  if (fmt === 'excel') {
    downloadReportAsExcelCsv(reportData, reportForm)
    return 'excel'
  }
  if (fmt === 'pdf') {
    const ok = printReportAsPdf(reportData, reportForm)
    return ok ? 'pdf' : 'pdf-blocked'
  }
  downloadReportAsHtml(reportData, reportForm)
  return 'html'
}

const HISTORY_FORMAT_MAP = { PDF: 'pdf', Excel: 'excel', HTML: 'html' }

/** 历史表格演示行：导出简要说明文件（与当前预览同套逻辑） */
export function downloadHistoryReportFile(report) {
  const fmt = (HISTORY_FORMAT_MAP[report.format] || 'html').toLowerCase()
  const reportData = {
    title: report.name || '历史报告',
    generatedAt: report.generatedAt || '',
    typeName: report.type || '',
    timeRange: '（历史记录条目）',
    sections: [
      {
        title: '说明',
        content: [
          '此条为界面中的演示历史记录；完整报告请在上方选择参数后点击「生成报告」，再使用「下载报告」。'
        ]
      }
    ]
  }
  const reportForm = { format: fmt, includeCharts: false, includeRecommendations: true }
  return downloadReportByFormat(reportData, reportForm)
}
