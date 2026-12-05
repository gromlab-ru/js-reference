import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'
import test from 'node:test'

const runner = fileURLToPath(new URL('./run-jsdoc-check.sh', import.meta.url))

// Проверяем только отказ. В PATH нет ни Biome, ни Node, ни systemd-run.
for (const [args, env, reason] of [
  [['suite'], {}, /разрешение пользователя/],
  [['file', 'examples/documented.ts'], {}, /разрешение пользователя/],
  [['suite', '--confirm'], { BIOME_BINARY: 'node_modules/.bin/biome' }, /снимите BIOME_BINARY/],
  [['file', '--confirm', 'examples'], {}, /один файл/],
  [['file', '--confirm', 'examples/a.ts', 'examples/b.ts'], {}, /один файл/],
  [['format-preview', 'examples/format-compat.tsx'], {}, /разрешение пользователя/],
  [['format-preview', '--confirm', '../other.ts'], {}, /один файл/],
  [['format-preview', '--confirm', 'examples/format-compat.tsx', '--write'], {}, /один файл/],
  [['format-preview', '--confirm', 'examples/format-compat.tsx'], { BIOME_BINARY: 'bin/biome' }, /снимите BIOME_BINARY/],
]) {
  test(`защита от небезопасного запуска: ${args.join(' ')}`, { skip: process.platform !== 'linux' }, () => {
    const result = spawnSync('/bin/bash', [runner, ...args], {
      env: { PATH: '/dev/null', ...env }, encoding: 'utf8', timeout: 1000
    })
    assert.ifError(result.error)
    assert.equal(result.status, 2, result.stderr)
    assert.match(result.stderr, reason)
  })
}
