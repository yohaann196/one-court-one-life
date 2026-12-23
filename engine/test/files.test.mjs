// Every file has to be readable as a module, and everything it asks for has to exist.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync, existsSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
const root = fileURLToPath(new URL('../../', import.meta.url)), files = ['engine', 'home', 'ping-pong', 'darts', 'blade', 'too-many'].flatMap(d => readdirSync(join(root, d), { recursive: true }).map(f => join(root, d, f))).filter(f => f.endsWith('.js') && !f.includes('vendor'));
test('no file has a mistake in it that stops it loading', () => { for (const f of files) execFileSync(process.execPath, ['--input-type=module', '--check'], { input: readFileSync(f), stdio: ['pipe', 'pipe', 'pipe'] }); });
test('every import points at a file, and at something that file exports', () => {
  for (const f of files) for (const [, names, from] of readFileSync(f, 'utf8').matchAll(/import\s+(?:\{([^}]*)\}|[\w*\s]+)\s+from\s+'(\.[^']+)'/g)) {
    const p = join(dirname(f), from); assert.ok(existsSync(p), `${f}: ${from}`); if (!names || p.includes('vendor')) continue; const src = readFileSync(p, 'utf8');
    for (const n of names.split(',').map(s => s.trim().split(/\s+as\s+/)[0]).filter(Boolean)) assert.ok(new RegExp(`export[^;]*[\\s{,]${n}\\b|^export .*[ ,]${n}\\b`, 'm').test(src), `${f}: ${n} from ${from}`);
  }
});
