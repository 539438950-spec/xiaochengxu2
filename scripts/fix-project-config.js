/**
 * Keep the generated WeChat project inside dist/ usable for DevTools.
 * Taro may rewrite dist/project.config.json on rebuild, so we normalize it
 * and mirror project.private.config.json after every build and during watch.
 */
const fs = require('fs')
const path = require('path')

const projectRoot = path.resolve(__dirname, '..')
const distDir = path.join(projectRoot, 'dist')
const distProjectConfigPath = path.join(distDir, 'project.config.json')
const distPrivateConfigPath = path.join(distDir, 'project.private.config.json')
const rootPrivateConfigPath = path.join(projectRoot, 'project.private.config.json')

function readJson(filePath) {
  return JSON.parse(fs.readFileSync(filePath, 'utf8'))
}

function writeJsonIfChanged(filePath, nextValue) {
  const nextContent = `${JSON.stringify(nextValue, null, 2)}\n`
  const currentContent = fs.existsSync(filePath) ? fs.readFileSync(filePath, 'utf8') : ''

  if (currentContent === nextContent) {
    return false
  }

  fs.mkdirSync(path.dirname(filePath), { recursive: true })
  fs.writeFileSync(filePath, nextContent, 'utf8')
  return true
}

function ensureDistProjectConfig() {
  if (!fs.existsSync(distProjectConfigPath)) {
    return false
  }

  const config = readJson(distProjectConfigPath)
  config.miniprogramRoot = './'
  config.packOptions = config.packOptions || {}
  config.packOptions.ignore = []
  config.packOptions.include = [{ value: './assets/tabbar', type: 'folder' }]

  const changed = writeJsonIfChanged(distProjectConfigPath, config)
  if (changed) {
    console.log('[fix-config] dist/project.config.json synced')
  }
  return changed
}

function ensureDistPrivateConfig() {
  if (!fs.existsSync(rootPrivateConfigPath)) {
    return false
  }

  const rootPrivateConfig = readJson(rootPrivateConfigPath)
  const changed = writeJsonIfChanged(distPrivateConfigPath, rootPrivateConfig)
  if (changed) {
    console.log('[fix-config] dist/project.private.config.json synced')
  }
  return changed
}

function syncConfigs() {
  let changed = false

  try {
    changed = ensureDistProjectConfig() || changed
    changed = ensureDistPrivateConfig() || changed
  } catch (error) {
    console.error('[fix-config] Error:', error.message)
    process.exitCode = 1
    return
  }

  if (!changed) {
    console.log('[fix-config] No changes needed')
  }
}

function startWatchMode() {
  let timer = null
  const scheduleSync = () => {
    if (timer) clearTimeout(timer)
    timer = setTimeout(syncConfigs, 120)
  }

  console.log('[fix-config] Watch mode: monitoring dist/project.config.json and project.private.config.json')
  fs.watch(projectRoot, { recursive: true }, (_, filename) => {
    const normalized = String(filename || '').replace(/\\/g, '/')
    if (
      normalized === 'dist/project.config.json' ||
      normalized === 'project.private.config.json'
    ) {
      scheduleSync()
    }
  })
}

syncConfigs()

if (process.argv.includes('--watch')) {
  startWatchMode()
}
