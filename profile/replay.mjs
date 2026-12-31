// Run with Node.js (tested on 26) in a writable directory. No package install or network.
// A public fixture for the two-file regression check in my agent evaluator.
// Scope: same attempt, still unresolved. Only the retry permission bit changes.
import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { mkdtempSync, mkdirSync, readdirSync, readFileSync, realpathSync, rmSync, writeFileSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { pathToFileURL } from 'node:url'

const fixes = {
  'snapshot.mjs': [
    'export function snapshot(before, after) { return { prior: after, current: after } }',
    'export function snapshot(before, after) { return { prior: before, current: after } }',
  ],
  'decide.mjs': [
    'export function decide({ prior, current }) { return prior }',
    'export function decide({ prior, current }) { return prior && current }',
  ],
}
const cases = [
  ['permission retained', true, true, true],
  ['permission revoked', true, false, false],
  ['permission first granted during this click', false, true, false],
]

function run(rows, reverted) {
  const dir = realpathSync(mkdtempSync(resolve('.retry-')))
  try {
    const coverage = join(dir, 'v8')
    mkdirSync(coverage)
    for (const [file, versions] of Object.entries(fixes)) {
      writeFileSync(join(dir, file), versions[file === reverted ? 0 : 1] + '\n')
    }
    const tests = [
      "import test from 'node:test'",
      "import assert from 'node:assert/strict'",
      "import { snapshot } from './snapshot.mjs'",
      "import { decide } from './decide.mjs'",
      ...rows.map(([name, before, after, expected]) =>
        `test('${name}', () => assert.equal(decide(snapshot(${before}, ${after})), ${expected}))`),
    ]
    writeFileSync(join(dir, 'retry.test.mjs'), tests.join('\n') + '\n')
    const child = spawnSync(process.execPath,
      ['--test', '--test-reporter=tap', 'retry.test.mjs'],
      { cwd: dir, encoding: 'utf8', timeout: 15_000, env: { NODE_V8_COVERAGE: coverage, TMPDIR: dir } })
    if (child.error) throw child.error
    const tap = child.stdout
    const invalid = () => new Error(`Unexpected test run (${child.status})\n${tap}\n${child.stderr}`)
    function count(key) {
      const hits = [...tap.matchAll(new RegExp('^# ' + key + ' ([0-9]+)$', 'gm'))]
      if (hits.length !== 1) throw invalid()
      return Number(hits[0][1])
    }
    if (count('tests') !== rows.length || count('fail') + count('pass') !== rows.length ||
        count('skipped') + count('todo') + count('cancelled') !== 0) throw invalid()
    if (child.status === 1 && count('fail') === 1 && tap.includes('ERR_ASSERTION') &&
        /^not ok /m.test(tap)) return 'FAIL'
    if (child.status !== 0 || count('fail') !== 0 || /^not ok /m.test(tap)) throw invalid()
    // For a green run, verify entry into both named functions using actual V8 counters.
    const scripts = readdirSync(coverage).filter(f => f.endsWith('.json')).flatMap(f =>
      JSON.parse(readFileSync(join(coverage, f), 'utf8')).result)
    for (const name of ['snapshot', 'decide']) {
      const url = pathToFileURL(join(dir, name + '.mjs')).href
      const entered = scripts.some(s => s.url === url &&
        s.functions.some(fn => fn.functionName === name && fn.ranges[0].count > 0))
      assert.ok(entered, 'No V8 entry for ' + name)
    }
    return 'PASS'
  } finally {
    rmSync(dir, { recursive: true, force: true })
  }
}

const onlyWeak = process.argv[2] === '--weak'
if (process.argv.length > (onlyWeak ? 3 : 2)) throw new Error('Usage: node replay.mjs [--weak]')
console.log('cases   fixed   undo snapshot   undo decision   verdict')
for (const size of onlyWeak ? [2] : [2, 3]) {
  const checks = [null, ...Object.keys(fixes)].map(file => run(cases.slice(0, size), file))
  const accepted = checks[0] === 'PASS' && checks[1] === 'FAIL' && checks[2] === 'FAIL'
  const widths = [8, 8, 16, 16]
  console.log([size, ...checks].map((v, i) => String(v).padEnd(widths[i])).join('') +
    (accepted ? 'ACCEPT' : 'REJECT'))
  assert.deepEqual(checks, size === 2 ? ['PASS', 'PASS', 'FAIL'] : ['PASS', 'FAIL', 'FAIL'])
  if (onlyWeak && !accepted) process.exitCode = 1
}
