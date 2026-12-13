import assert from 'node:assert/strict';
import {
  mkdirSync,
  mkdtempSync,
  readFileSync,
  readdirSync,
  rmSync,
  statSync,
  writeFileSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import process from 'node:process';
import { test } from 'node:test';
import { buildOutput } from '../../scripts/build-output.mjs';

/** @param {string[]} flags */
function simulateBuild(flags) {
  assert.ok(flags.includes('--force'));
  assert.ok(flags.includes('--outDir'));
  const stage = flags[flags.indexOf('--outDir') + 1];
  mkdirSync(stage);
  writeFileSync(join(stage, 'index.html'), 'nova versão');
  return 0;
}

test('preserva a última versão em falhas e substitui arquivos obsoletos no sucesso', () => {
  const cwd = process.cwd();
  const root = mkdtempSync(join(tmpdir(), 'c4ai-build-'));
  try {
    process.chdir(root);
    mkdirSync('dist');
    writeFileSync('dist/antigo.html', 'versão aprovada');
    const status = buildOutput('dist', [], (flags) => {
      simulateBuild(flags);
      return 7;
    });
    assert.equal(status, 7);
    assert.throws(() => buildOutput('dist', [], () => 0), /index\.html/);
    assert.deepEqual(readdirSync(root), ['dist']);
    assert.deepEqual(readdirSync('dist'), ['antigo.html']);
    assert.equal(readFileSync('dist/antigo.html', 'utf8'), 'versão aprovada');

    assert.equal(buildOutput('dist', [], simulateBuild), 0);
    assert.deepEqual(readdirSync(root), ['dist']);
    assert.deepEqual(readdirSync('dist'), ['index.html']);
    assert.equal(readFileSync('dist/index.html', 'utf8'), 'nova versão');
  } finally {
    process.chdir(cwd);
    rmSync(root, { recursive: true, force: true });
  }
});

test('usa a pasta vazia de --outDir sem substituí-la nem apagar dados externos', () => {
  const out = mkdtempSync(join(tmpdir(), 'c4ai-output-'));
  try {
    const original = statSync(out).ino;
    assert.equal(buildOutput('dist', ['--outDir', out], simulateBuild), 0);
    assert.equal(statSync(out).ino, original);
    assert.throws(
      () => buildOutput('dist', ['--outDir=' + out], simulateBuild),
      /nova ou vazia/,
    );
    assert.equal(readFileSync(join(out, 'index.html'), 'utf8'), 'nova versão');
  } finally {
    rmSync(out, { recursive: true, force: true });
  }
});
