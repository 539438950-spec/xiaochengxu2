/**
 * 构建后清理：移除微信 WXSS 不支持的选择器和 at-rule
 * 1) ::-webkit-backdrop { ... }  /  ::-ms-backdrop { ... }
 * 2) @supports (...) { ... } 块
 * 使用深度匹配处理嵌套括号和跨行
 */
const fs = require('fs')
const path = require('path')

const distDir = path.resolve(__dirname, '..', 'dist')

/**
 * 从指定位置开始，跳过空白/换行符直到找到 '{'，然后匹配完整的 {} 块返回结束位置
 * 返回 { start, end } 或 null
 */
function findBlockBounds(content, startPos) {
  // 跳到 '{'
  let i = startPos
  while (i < content.length) {
    const ch = content[i]
    if (ch === '{') break
    if (ch === ';' || ch === '}') return null // 不是块
    i++
  }
  if (i >= content.length) return null
  const blockStart = i
  // 从 blockStart 开始匹配深度
  let depth = 0
  for (i = blockStart; i < content.length; i++) {
    if (content[i] === '{') depth++
    else if (content[i] === '}') {
      depth--
      if (depth === 0) return { start: blockStart, end: i + 1 }
    }
  }
  return null
}

function cleanContent(content) {
  const before = content.length
  const patterns = [
    /::-webkit-backdrop/g,
    /::-ms-backdrop/g,
    /@supports\s*\(/g,
  ]
  
  let result = content
  
  for (const re of patterns) {
    let match
    // 重置 lastIndex
    re.lastIndex = 0
    let offset = 0
    const parts = []
    let lastEnd = 0
    
    while ((match = re.exec(result)) !== null) {
      const bounds = findBlockBounds(result, match.index + match[0].length)
      if (bounds) {
        parts.push(result.slice(lastEnd, match.index))
        lastEnd = bounds.end
        // 跳过整个块
        re.lastIndex = lastEnd
      } else {
        // 没有块体，只跳过匹配本身
        parts.push(result.slice(lastEnd, match.index))
        lastEnd = match.index + match[0].length
        re.lastIndex = lastEnd
      }
    }
    parts.push(result.slice(lastEnd))
    result = parts.join('')
  }
  
  return { content: result, stripped: before - result.length }
}

function cleanDir(dirPath) {
  if (!fs.existsSync(dirPath)) return
  const entries = fs.readdirSync(dirPath, { withFileTypes: true })
  for (const e of entries) {
    const full = path.join(dirPath, e.name)
    if (e.isDirectory()) {
      cleanDir(full)
    } else if (e.name.endsWith('.wxss')) {
      const raw = fs.readFileSync(full, 'utf8')
      const { content, stripped } = cleanContent(raw)
      if (stripped > 0) {
        fs.writeFileSync(full, content, 'utf8')
        console.log(`[clean-wxss] Stripped: ${path.relative(distDir, full)} (${stripped} bytes)`)
      }
    }
  }
}

function watchFile(filePath) {
  if (fs.existsSync(filePath)) {
    const raw = fs.readFileSync(filePath, 'utf8')
    const { content, stripped } = cleanContent(raw)
    if (stripped > 0) {
      fs.writeFileSync(filePath, content, 'utf8')
      console.log(`[clean-wxss] Stripped: ${path.relative(distDir, filePath)} (${stripped} bytes)`)
    }
  }
}

try {
  cleanDir(distDir)
  console.log('[clean-wxss] Done')
  if (process.argv.includes('--watch')) {
    console.log('[clean-wxss] Watch mode: monitoring dist/**/*.wxss')
    fs.watch(distDir, { recursive: true }, (event, filename) => {
      if (filename && filename.endsWith('.wxss')) {
        setTimeout(() => watchFile(path.join(distDir, filename)), 100)
      }
    })
  }
} catch (err) {
  console.error('[clean-wxss] Error:', err.message)
  process.exit(1)
}
