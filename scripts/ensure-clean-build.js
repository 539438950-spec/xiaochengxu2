/**
 * 构建前强制清理缓存，确保 Vite/Taro 不会使用过期缓存
 * 解决：外部编辑文件后，taro build 增量构建输出旧代码的问题
 *
 * 清理目标：
 * - dist/          : 构建产物（完整重建）
 * - node_modules/.cache : Vite/esbuild 缓存
 * - .taro/         : Taro 编译器缓存（如果存在）
 */
const fs = require('fs')
const path = require('path')

const root = path.resolve(__dirname, '..')
const targets = [
  path.join(root, 'dist'),
  path.join(root, 'node_modules', '.cache'),
  path.join(root, '.taro'),
]

let cleaned = 0
for (const dir of targets) {
  if (fs.existsSync(dir)) {
    fs.rmSync(dir, { recursive: true, force: true })
    cleaned++
    console.log(`[ensure-clean-build] Removed: ${path.relative(root, dir)}`)
  }
}

if (cleaned > 0) {
  console.log(`[ensure-clean-build] Cleaned ${cleaned} cache directories`)
} else {
  console.log('[ensure-clean-build] No stale caches found')
}
