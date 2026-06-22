/**
 * 文件解析工具 — 在前端从 PDF/DOCX/TXT 提取文本
 * 纯前端解析，保护用户隐私，文件不会离开浏览器
 */
import mammoth from 'mammoth'
import * as pdfjsLib from 'pdfjs-dist'

// 设置 PDF.js worker — Vite 的 ?url 导入会返回构建后的 worker 文件 URL
pdfjsLib.GlobalWorkerOptions.workerSrc = new URL(
  'pdfjs-dist/build/pdf.worker.min.mjs',
  import.meta.url
).toString()

/** 从 PDF 文件提取文本（保留换行，根据 Y 坐标判断行边界） */
export async function extractPdfText(file: File): Promise<string> {
  const arrayBuffer = await file.arrayBuffer()
  const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise
  const pages: string[] = []

  for (let i = 1; i <= pdf.numPages; i++) {
    const page = await pdf.getPage(i)
    const content = await page.getTextContent()

    // 按 Y 坐标分组，重建行结构
    const items = content.items.filter(item => 'str' in item) as unknown as {
      str: string; transform: number[]; hasEOL?: boolean
    }[]

    const lines: string[] = []
    let currentLine = ''
    let lastY: number | null = null
    // Y 坐标差异阈值：同一行内的微小浮动容忍度（pdf.js 坐标系 Y 轴向上）
    const Y_THRESHOLD = 2

    for (const item of items) {
      const y = Math.round(item.transform[5])

      if (lastY !== null && Math.abs(y - lastY) > Y_THRESHOLD) {
        // Y 变了 → 新行
        if (currentLine.trim()) lines.push(currentLine.trim())
        currentLine = item.str
      } else {
        currentLine += (currentLine ? ' ' : '') + item.str
      }
      // 有些 PDF 的文本项自带 EOL 标记，也作为行边界
      if (item.hasEOL && currentLine.trim()) {
        lines.push(currentLine.trim())
        currentLine = ''
        lastY = null
        continue
      }
      lastY = y
    }
    if (currentLine.trim()) lines.push(currentLine.trim())

    // 过滤水印、页码等噪声行
    const cleanLines = lines.filter(l => {
      if (/^\d{1,3}\s*$/.test(l)) return false      // 纯数字（页码）
      if (/微信扫码|购买正版课程/.test(l)) return false // 水印广告
      return true
    })
    if (cleanLines.length > 0) pages.push(cleanLines.join('\n'))
  }

  const text = pages.join('\n')
  if (!text.trim()) {
    throw new Error('未能从 PDF 中提取到文字（可能是扫描件或图片型 PDF）')
  }
  return text
}

/** 从 DOCX 文件提取文本 */
export async function extractDocxText(file: File): Promise<string> {
  const arrayBuffer = await file.arrayBuffer()
  const result = await mammoth.extractRawText({ arrayBuffer })
  if (!result.value.trim()) {
    throw new Error('未能从 DOCX 中提取到文字（文档可能为空）')
  }
  return result.value
}

/** 根据文件扩展名自动选择解析方式 */
export async function extractFileText(file: File): Promise<string> {
  const ext = file.name.split('.').pop()?.toLowerCase()

  if (ext === 'txt') {
    return file.text()
  }
  if (ext === 'pdf') {
    return extractPdfText(file)
  }
  if (ext === 'docx' || ext === 'doc') {
    return extractDocxText(file)
  }

  throw new Error(`不支持的文件格式: .${ext}，请上传 .txt / .docx / .pdf 文件`)
}

/** 将提取的文本包装为 File 对象，模拟 .txt 上传，后端无需改动 */
export function textToFile(text: string, originalName: string): File {
  const txtName = originalName.replace(/\.[^.]+$/, '') + '.txt'
  return new File([text], txtName, { type: 'text/plain' })
}
