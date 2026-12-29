import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const read = (relative) => fs.readFileSync(path.join(root, relative), 'utf8')
const exists = (relative) => fs.existsSync(path.join(root, relative))
let failed = false

function check(condition, message) {
  if (condition) return
  failed = true
  console.error(`FAIL: ${message}`)
}

const requiredFiles = [
  'package.json',
  'cordis.patch.yml',
  'index.js',
  'client.js',
  'icon.svg',
  'locale/zh.json',
  'locale/en.json',
  'docs/DETAIL.md',
  'README.md',
  'CHANGELOG.md',
  '.gitignore',
  '.gitattributes',
]
for (const file of requiredFiles) check(exists(file), `missing repository file: ${file}`)

const pkg = JSON.parse(read('package.json'))
check(pkg.name === 'dsh-task-board', `package name must be dsh-task-board, got ${pkg.name}`)
check(/^\d+\.\d+\.\d+/.test(pkg.version || ''), 'package version must be semver')
check(pkg.type === 'module', 'package type must be module')
check(pkg.dsh?.bundle?.patch === './cordis.patch.yml', 'dsh.bundle.patch must point to cordis.patch.yml')
check(pkg.dsh?.client?.platform === 'web', 'dsh.client.platform must be web')
check(pkg.exports?.['.'] === './index.js', 'exports["."] must point to index.js')
check(pkg.exports?.['./client'] === './client.js', 'exports["./client"] must point to client.js')
check(pkg.exports?.['./locale/*.json'] === './locale/*.json', 'locale export missing')
check(pkg.exports?.['./icon'] === './icon.svg', 'icon export missing')
check(pkg.exports?.['./package.json'] === './package.json', 'package.json export missing')

const patch = read('cordis.patch.yml')
check(/^\s*-\s*insert:/m.test(patch), 'cordis.patch.yml must insert a plugin entry')
check(/\bid:\s*['"]?dsh-task-board['"]?/.test(patch), 'entry id must be dsh-task-board')
check(/\bname:\s*['"]?dsh-task-board['"]?/.test(patch), 'cordis.patch.yml must reference package dsh-task-board')

const client = read('client.js')
check(/id:\s*['"]dsh-task-board['"]/.test(client), 'client loader id must be dsh-task-board')
check(client.includes("const NS = 'dshTaskBoard'"), 'locale namespace must be dshTaskBoard')
check(client.includes("const BOARD_API_ROUTE = 'api/dsh-task-board/board'"), 'client must use the dsh-task-board storage route')
check(/id:\s*'dsh-task-board'/.test(client) && /key:\s*'dsh-task-board'/.test(client), 'sidebar and main slots must use dsh-task-board')
check(!client.includes('remote:settings'), 'client must not read card data from plugin settings')
check(!client.includes('remote.settings'), 'client must not call settings.describe/mutate')
check(!client.includes('localStorage'), 'client must not keep task cards in localStorage')

const index = read('index.js')
check(index.includes("const BOARD_ROUTE = '/api/dsh-task-board/board'"), 'Host must register the dsh-task-board board route')
check(index.includes("const STORAGE_DOMAIN = 'dsh_task_board'"), 'Host must use the dsh_task_board storage domain')
check(index.includes('connection.fetch.register') && index.includes("methods: ['GET', 'POST']"), 'Host must register authenticated GET/POST board route')
check(index.includes('storageDomain.open') && index.includes('domain.global.set'), 'Host must persist the board through DSH storageDomain')
check(!index.includes('Config =') && !index.includes('volatile()') && !index.includes('settings.configure'), 'Host config must not carry task-card data')

for (const language of ['zh', 'en']) {
  const locale = JSON.parse(read(`locale/${language}.json`))
  check(typeof locale.meta?.title === 'string' && locale.meta.title.length > 0, `${language}.json meta.title is required`)
  check(typeof locale.meta?.description === 'string' && locale.meta.description.length > 0, `${language}.json meta.description is required`)
  const detail = locale.meta?.detail
  check(typeof detail === 'string' && exists(detail), `${language}.json meta.detail must reference an existing file`)
}
check(JSON.parse(read('locale/zh.json')).meta?.title === '任务面板', 'Chinese display title must be 任务面板')
check(JSON.parse(read('locale/en.json')).meta?.title === 'dsh-task-board', 'English display title must be dsh-task-board')

function translationKeys(name) {
  const match = client.match(new RegExp(`const ${name} = \\{([\\s\\S]*?)\\n    \\}`))
  if (!match) return null
  return new Set(Array.from(match[1].matchAll(/'([^']+)':/g), (entry) => entry[1]))
}

const zhKeys = translationKeys('ZH')
const enKeys = translationKeys('EN')
check(zhKeys !== null && enKeys !== null, 'client.js must define ZH and EN dictionaries')
if (zhKeys && enKeys) {
  check(zhKeys.size === enKeys.size, `ZH/EN dictionary size differs: ${zhKeys.size} vs ${enKeys.size}`)
  const missing = [...zhKeys].filter((key) => !enKeys.has(key))
  const extra = [...enKeys].filter((key) => !zhKeys.has(key))
  check(missing.length === 0 && extra.length === 0, `ZH/EN dictionary keys differ: missing=${missing.join(',')} extra=${extra.join(',')}`)
}

const sourceFiles = [
  'package.json',
  'cordis.patch.yml',
  'index.js',
  'client.js',
  'README.md',
  'CHANGELOG.md',
  'docs/DETAIL.md',
  'locale/zh.json',
  'locale/en.json',
]
const localPath = /(?:\/Users\/|\/home\/|(?<![A-Za-z0-9_])[A-Za-z]:\\)/
for (const file of sourceFiles) {
  check(!localPath.test(read(file)), `${file} contains a local absolute path`)
}
const legacyIdentifiers = ['session-board', 'sessionBoard', '@local/dsh-session-board']
for (const file of sourceFiles) {
  const text = read(file)
  for (const legacy of legacyIdentifiers) {
    check(!text.includes(legacy), `${file} still contains legacy identifier ${legacy}`)
  }
}

if (failed) {
  console.error('Release checks failed.')
  process.exit(1)
}

console.log(`Release checks passed: ${pkg.name}@${pkg.version} (entry id dsh-task-board, ${zhKeys?.size ?? 0} locale keys per language)`)
