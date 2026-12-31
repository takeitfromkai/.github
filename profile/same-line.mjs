// Node.js (tested on 26). One changed source line. A V8 function entry can still miss a branch.
import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { mkdtempSync, mkdirSync, readFileSync, realpathSync, readdirSync, rmSync, writeFileSync } from 'node:fs'
import { resolve, join } from 'node:path'
import { pathToFileURL } from 'node:url'

// The range comparison and selection below are taken directly from my coverage reader.
const before = (a, b) => a[0] - b[0] || a[1] - b[1]
const within = (g, f) => before(g.start, f.start) >= 0 && before(f.end, g.end) >= 0 && (before(g.start, f.start) || before(f.end, g.end))

/** What the changed `lines` needed and did not get. `functions` hold start and end ([line from 1, column])
 *  and whether they ran; one function seen by several processes ran when any of them ran it. Every
 *  innermost function on a changed line must have run, so two functions on one line never stand in for
 *  each other. A changed line no function touches is module code. */
function neededOf(functions, lines) {
  const byStart = new Map()
  for (const f of functions) {
    const key = `${f.start[0]}:${f.start[1]}`
    const seen = byStart.get(key)
    if (!seen) byStart.set(key, { ...f })
    else { seen.ran ||= f.ran; if (before(seen.end, f.end) < 0) seen.end = f.end }
  }
  const all = [...byStart.values()]
  const missing = new Map()
  let moduleCode = false
  for (const line of lines) {
    const touching = all.filter(f => f.start[0] <= line && line <= f.end[0])
    if (!touching.length) { moduleCode = true; continue }
    for (const f of touching) {
      if (!f.ran && !touching.some(g => g !== f && within(g, f))) missing.set(`${f.start[0]}:${f.start[1]}`, `${f.name} (line ${f.start[0]})`)
    }
  }
  return { missing: [...missing.values()], moduleCode }
}

// Fixed, one-line input. The patch changed the negative branch from 2 to 3.
const source = 'export function a() { return 1 } export function b(x) { return x < 0 ? 3 : 2 }'
const cases = [
  ['a()', 'assert.equal(a(), 1)', ['b (line 1)']],
  ['a(), b(1)', 'assert.equal(a(), 1); assert.equal(b(1), 2)', []],
  ['a(), b(-1)', 'assert.equal(a(), 1); assert.equal(b(-1), 3)', []],
]
for (const [label, check, expected] of cases) {
  const dir = realpathSync(mkdtempSync(resolve('.line-')))
  try {
    const file = join(dir, 'pair.mjs')
    const coverage = join(dir, 'v8')
    mkdirSync(coverage)
    writeFileSync(file, source)
    writeFileSync(join(dir, 'test.mjs'),
      "import assert from 'node:assert/strict'\nimport { a, b } from './pair.mjs'\n" + check + '\n')
    const child = spawnSync(process.execPath, ['test.mjs'], {
      cwd: dir, env: { NODE_V8_COVERAGE: coverage, TMPDIR: dir }, encoding: 'utf8', timeout: 15_000,
    })
    if (child.error) throw child.error
    assert.equal(child.status, 0, child.stderr)
    const scripts = readdirSync(coverage).filter(f => f.endsWith('.json')).flatMap(f =>
      JSON.parse(readFileSync(join(coverage, f), 'utf8')).result)
    const script = scripts.find(s => s.url === pathToFileURL(file).href)
    assert.ok(script, 'missing file coverage')
    const functions = script.functions.filter(f => f.functionName).map(f => {
      const { startOffset, endOffset, count } = f.ranges[0]
      return { name: f.functionName, start: [1, startOffset], end: [1, endOffset - 1], ran: count > 0 }
    })
    assert.deepEqual(functions.map(f => f.name).sort(), ['a', 'b'])
    const { missing } = neededOf(functions, [1])
    assert.deepEqual(missing, expected)
    console.log(label.padEnd(15) + 'test passed    missing: ' + (missing.join(', ') || 'none'))
  } finally {
    rmSync(dir, { recursive: true, force: true })
  }
}
