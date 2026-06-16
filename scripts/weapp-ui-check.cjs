const path = require('path')
const { spawnSync } = require('child_process')

const projectRoot = path.resolve(__dirname, '..')
const helperScript = path.join(projectRoot, 'scripts', 'weapp-devtools.cjs')

function parseArgs(argv) {
  const args = { _: [] }
  for (let i = 0; i < argv.length; i += 1) {
    const token = argv[i]
    if (token.startsWith('--')) {
      const key = token.slice(2)
      const next = argv[i + 1]
      if (!next || next.startsWith('--')) {
        args[key] = true
      } else {
        args[key] = next
        i += 1
      }
    } else {
      args._.push(token)
    }
  }
  return args
}

function runNode(args) {
  const result = spawnSync('node', args, {
    cwd: projectRoot,
    stdio: 'inherit',
    env: process.env,
  })

  if (typeof result.status === 'number') {
    process.exit(result.status)
  }

  process.exit(1)
}

function printHelp() {
  console.log([
    'weapp-ui-check helper',
    '',
    'Supported command:',
    '  open      Quickly open a target page workflow entry',
    '',
    'Current limitation:',
    '  The installed WeChat DevTools CLI does not support route screenshot / compare commands.',
    '  This helper keeps only the open workflow to avoid false-positive "success".',
    '',
    'Options:',
    '  --page <route>               Page route, for example pages/index/index',
    '  --mode <relaunch|navigate|redirect|switch-tab>',
    '',
    'Example:',
    '  node scripts/weapp-ui-check.cjs open --page pages/compatibility/index --mode relaunch',
  ].join('\n'))
}

function unsupported(command) {
  console.error(`[weapp-ui-check] Command "${command}" is unavailable with the installed WeChat DevTools CLI.`)
  console.error('[weapp-ui-check] Use open for DevTools launch, then inspect or capture manually inside WeChat DevTools.')
  process.exit(2)
}

function openPage(args) {
  const page = args.page
  if (!page) {
    console.error('open requires --page')
    process.exit(1)
  }

  const mode = args.mode || 'relaunch'
  const supported = new Set(['relaunch', 'navigate', 'redirect', 'switch-tab'])
  if (!supported.has(mode)) {
    console.error(`unsupported mode: ${mode}`)
    process.exit(1)
  }

  unsupported(mode)
}

const parsed = parseArgs(process.argv.slice(2))
const [command = 'help'] = parsed._

switch (command) {
  case 'capture':
    unsupported('capture')
    break
  case 'compare':
    unsupported('compare')
    break
  case 'open':
    openPage(parsed)
    break
  default:
    printHelp()
    break
}
