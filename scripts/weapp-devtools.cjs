const fs = require('fs')
const os = require('os')
const path = require('path')
const { spawnSync } = require('child_process')

const projectRoot = path.resolve(__dirname, '..')
const distProjectRoot = path.join(projectRoot, 'dist')
const distProjectConfigPath = path.join(distProjectRoot, 'project.config.json')
const distAppConfigPath = path.join(distProjectRoot, 'app.json')
const configDir = path.join(os.homedir(), '.weapp-ide-cli')
const configPath = path.join(configDir, 'config.json')

function readConfig() {
  if (!fs.existsSync(configPath)) return {}
  try {
    return JSON.parse(fs.readFileSync(configPath, 'utf8'))
  } catch {
    return {}
  }
}

function normalizeCliPath(input) {
  if (!input) return ''
  return path.resolve(input)
}

function preferStableCliPath(input) {
  const normalized = normalizeCliPath(input)
  if (!normalized) return ''

  const stableCandidate = path.join(path.dirname(normalized), 'wechatidecli.cmd')
  if (fs.existsSync(stableCandidate)) {
    return stableCandidate
  }

  return normalized
}

function scanCliPath(baseDir) {
  if (!baseDir || !fs.existsSync(baseDir)) return ''

  const queue = [baseDir]
  while (queue.length) {
    const current = queue.shift()
    let entries = []

    try {
      entries = fs.readdirSync(current, { withFileTypes: true })
    } catch {
      continue
    }

    for (const entry of entries) {
      const fullPath = path.join(current, entry.name)
      if (
        entry.isFile() &&
        (entry.name.toLowerCase() === 'wechatidecli.cmd' || entry.name.toLowerCase() === 'cli.bat')
      ) {
        return fullPath
      }

      if (!entry.isDirectory()) continue

      const looksRelevant = /微信|devtools|developer|web开发者工具/i.test(entry.name)
      if (looksRelevant) {
        queue.unshift(fullPath)
      }
    }
  }

  return ''
}

function findCliPath() {
  const existingConfig = readConfig()
  const directCandidates = [
    preferStableCliPath(process.env.WECHAT_DEVTOOLS_CLI),
    preferStableCliPath(existingConfig.cliPath),
    'D:\\微信web开发者工具\\wechatidecli.cmd',
    'D:\\微信web开发者工具\\cli.bat',
    'C:\\Program Files (x86)\\Tencent\\微信web开发者工具\\cli.bat',
    'C:\\Program Files\\Tencent\\微信web开发者工具\\cli.bat',
  ]

  for (const candidate of directCandidates) {
    const cliPath = preferStableCliPath(candidate)
    if (cliPath && fs.existsSync(cliPath)) {
      return cliPath
    }
  }

  for (const baseDir of ['D:\\', 'C:\\Program Files (x86)\\Tencent', 'C:\\Program Files\\Tencent']) {
    const cliPath = scanCliPath(baseDir)
    if (cliPath) return cliPath
  }

  return ''
}

function ensureConfig() {
  const cliPath = findCliPath()
  if (!cliPath) {
    console.error('[weapp-devtools] WeChat DevTools CLI was not found.')
    console.error('[weapp-devtools] Set WECHAT_DEVTOOLS_CLI or install WeChat DevTools first.')
    process.exit(1)
  }

  fs.mkdirSync(configDir, { recursive: true })
  fs.writeFileSync(
    configPath,
    JSON.stringify(
      {
        cliPath,
        locale: 'zh',
        autoBootstrapDevtools: true,
        autoTrustProject: true,
      },
      null,
      2
    )
  )

  return cliPath
}

function getDefaultProjectPath() {
  return fs.existsSync(distProjectConfigPath) ? distProjectRoot : projectRoot
}

function runWeapp(args) {
  const cliPath = ensureConfig()
  const result = spawnSync(cliPath, args, {
    cwd: projectRoot,
    stdio: 'inherit',
    env: process.env,
    shell: process.platform === 'win32',
  })

  return typeof result.status === 'number' ? result.status : 1
}

function withProjectArgs(baseArgs, extraArgs) {
  const hasProjectArg = extraArgs.includes('--project') || extraArgs.includes('-p')
  if (hasProjectArg) return [...baseArgs, ...extraArgs]
  return [...baseArgs, '--project', getDefaultProjectPath(), ...extraArgs]
}

function runDoctor() {
  const cliPath = findCliPath()
  const chosenProjectPath = getDefaultProjectPath()
  const checks = [
    ['CLI path', cliPath || 'NOT_FOUND'],
    ['Configured file', configPath],
    ['Project root', projectRoot],
    ['Default DevTools project', chosenProjectPath],
    ['dist/project.config.json', fs.existsSync(distProjectConfigPath) ? 'OK' : 'MISSING'],
    ['dist/app.json', fs.existsSync(distAppConfigPath) ? 'OK' : 'MISSING'],
  ]

  console.log('weapp-devtools doctor')
  console.log('')
  checks.forEach(([label, value]) => console.log(`${label}: ${value}`))
  console.log('')
  console.log('Supported CLI workflow:')
  console.log(`1. Build WeChat output into ${distProjectRoot}`)
  console.log(`2. Open ${distProjectRoot} in WeChat DevTools`)
  console.log('3. Use open / preview / auto-preview / auto / agent only')
  console.log('4. current-page / page-stack / route control / screenshot are not supported by the installed CLI build')

  if (!cliPath || !fs.existsSync(distAppConfigPath)) {
    process.exit(1)
  }
}

function printHelp() {
  console.log([
    'weapp-devtools helper',
    '',
    'Supported commands:',
    '  init-config    Initialize weapp-ide-cli config',
    '  doctor         Check CLI path and current dist project readiness',
    '  open           Open the current WeChat project',
    '  preview        Run WeChat preview',
    '  auto-preview   Run WeChat auto-preview',
    '  auto           Enable DevTools automation',
    '  agent          Pass through agent commands',
    '  cli            Pass through arbitrary raw weapp commands',
    '',
    'Unsupported in current installed CLI build:',
    '  current-page / page-stack / navigate / redirect / relaunch / switch-tab',
    '  screenshot / compare',
    '',
    'Examples:',
    '  node scripts/weapp-devtools.cjs doctor',
    '  node scripts/weapp-devtools.cjs open',
    '  node scripts/weapp-devtools.cjs preview',
    '  node scripts/weapp-devtools.cjs auto',
    '  node scripts/weapp-devtools.cjs agent --help',
  ].join('\n'))
}

function unsupportedCommand(command) {
  console.error(`[weapp-devtools] Command "${command}" is not supported by the installed WeChat DevTools CLI build.`)
  console.error('[weapp-devtools] Use open / preview / auto-preview / auto / agent, or operate the page manually inside DevTools.')
  process.exit(2)
}

const [command = 'help', ...restArgs] = process.argv.slice(2)

switch (command) {
  case 'init-config': {
    const cliPath = ensureConfig()
    console.log(`[weapp-devtools] Config written: ${cliPath}`)
    break
  }
  case 'doctor':
    runDoctor()
    break
  case 'open': {
    const exitCode = runWeapp(withProjectArgs(['open', '--trust-project'], restArgs))
    if (exitCode !== 0) {
      console.error(`[weapp-devtools] Open failed. Import this directory in WeChat DevTools manually: ${getDefaultProjectPath()}`)
    }
    process.exit(exitCode)
    break
  }
  case 'preview':
    process.exit(runWeapp(withProjectArgs(['preview'], restArgs)))
    break
  case 'auto-preview':
    process.exit(runWeapp(withProjectArgs(['auto-preview'], restArgs)))
    break
  case 'auto':
    process.exit(runWeapp(withProjectArgs(['auto', '--trust-project'], restArgs)))
    break
  case 'agent':
    process.exit(runWeapp(withProjectArgs(['agent', ...restArgs], [])))
    break
  case 'current-page':
  case 'page-stack':
  case 'navigate':
  case 'redirect':
  case 'relaunch':
  case 'switch-tab':
  case 'screenshot':
  case 'compare':
    unsupportedCommand(command)
    break
  case 'cli':
    process.exit(runWeapp(restArgs))
    break
  default:
    printHelp()
    break
}
