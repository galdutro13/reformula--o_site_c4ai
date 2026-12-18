import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import process from 'node:process';
import { test } from 'node:test';
import { parseFrontmatter } from 'astro/markdown';

const workflow = readFileSync('.github/workflows/deploy.yml', 'utf8');
const { jobs } = parseFrontmatter('---\n' + workflow + '\n---').frontmatter;
const { build, deploy } = jobs;
const artifact = { id: 42, name: 'github-pages', expired: false };
const ready = { total_count: 1, artifacts: [artifact] };
const absent = { total_count: 0, artifacts: [] };
const delays = [0, 15, 30, 60];

test('Pages só publica após validar, compilar e enviar o pacote uma vez', () => {
  assert.equal(deploy.needs, 'build');
  assert.equal(deploy.if, undefined);
  assert.equal(build['timeout-minutes'], 20);
  assert.equal(deploy['timeout-minutes'], 15);
  assert.equal(build.permissions.pages, 'read');
  assert.equal(deploy.permissions.pages, 'write');
  assert.equal(deploy.permissions['id-token'], 'write');
  assert.equal(deploy.permissions.actions, 'read');
  assert.equal(workflow.match(/npm run quality/g)?.length, 1);
  const steps = JSON.stringify(build.steps);
  assert.match(steps, /npm run quality.*npm run build.*upload-pages-artifact/);
  assert.doesNotMatch(steps, /continue-on-error/);
  assert.equal(build.steps.at(-1).with['retention-days'], 1);
  assert.equal(deploy.steps.length, 8);
  assert.doesNotMatch(
    JSON.stringify(deploy.steps),
    /npm |checkout|always\(|cancelled\(/,
  );
  for (const [index, delay] of delays.entries()) {
    const check = deploy.steps[2 * index];
    const publish = deploy.steps[2 * index + 1];
    assert.equal(check.run, deploy.steps[0].run);
    assert.equal(Number(check.env.DELAY), delay);
    if (index) {
      assert.equal(
        check.if,
        `steps.check${index}.outcome == 'success' && steps.publish${index}.outcome != 'success'`,
      );
      assert.ok(
        check.env.PREVIOUS_URL.includes(
          `steps.publish${index}.outputs.page_url`,
        ),
      );
    }
    assert.equal(publish.if, `steps.check${index + 1}.outputs.ready == 'true'`);
    assert.equal(publish.uses, 'actions/deploy-pages@v5');
    assert.equal(Boolean(publish['continue-on-error']), index < 3);
    assert.ok(
      deploy.environment.url.includes(
        'steps.' + publish.id + '.outputs.page_url',
      ),
    );
  }
});

// O processo isolado executa o mesmo código do runner. Nenhum acesso à rede ou ao disco.
const mock = `
  const replies = JSON.parse(process.env.REPLIES);
  require('node:timers/promises').setTimeout = async ms => console.log('wait', ms);
  require('node:fs').appendFileSync = (file, line) => console.log(file, line);
  global.fetch = async url => {
    console.log(url);
    const reply = replies.shift();
    if (reply === 'offline') throw Error('offline');
    return typeof reply === 'number' ? new Response(null, {status: reply}) : Response.json(reply);
  };
`;

/** @param {unknown[]} replies @param {number} [attempt] @param {Record<string,string>} [previous] */
function run(replies, attempt = 0, previous = {}) {
  const step = deploy.steps[attempt * 2];
  const result = spawnSync(process.execPath, ['-e', mock + step.run], {
    encoding: 'utf8',
    env: {
      DELAY: step.env.DELAY,
      ARTIFACT_ID: '42',
      GITHUB_OUTPUT: 'out',
      GITHUB_ENV: 'env',
      GITHUB_API_URL: 'https://example.invalid',
      GITHUB_REPOSITORY: 'owner/site',
      GITHUB_RUN_ID: '17',
      GITHUB_SHA: 'abc',
      REPLIES: JSON.stringify(replies),
      ...previous,
    },
  });
  if (result.error) throw result.error;
  return { status: result.status, log: result.stdout + result.stderr };
}

test('Pages confirma o pacote da execução e libera a primeira publicação', () => {
  const result = run([ready, { status: '' }]);
  assert.equal(result.status, 0, result.log);
  assert.match(result.log, /runs\/17\/artifacts\?name=github-pages/);
  assert.match(result.log, /env PAGES_ATTEMPTED=true/);
  assert.match(result.log, /out ready=true/);
});

test('Pages aguarda o pacote e encerra após a quarta falha transitória', () => {
  for (const [index, reply] of [absent, 'offline', 503, absent].entries()) {
    const result = run([reply], index);
    assert.equal(result.status, index === 3 ? 1 : 0, result.log);
    assert.ok(result.log.includes('wait ' + delays[index] * 1000));
    assert.doesNotMatch(result.log, /ready=true/);
    assert.match(result.log, index === 3 ? /esgotadas/ : /Nova tentativa/);
  }
  assert.match(run([ready, { status: '' }], 1).log, /ready=true/);
});

test('Pages revalida após falha sem URL e impede envio duplicado', () => {
  const previous = { PAGES_ATTEMPTED: 'true' };
  const result = run([ready, { status: 'not_found' }], 1, previous);
  assert.match(result.log, /pages\/deployments\/abc/);
  assert.match(result.log, /ready=true/);
  for (const status of [
    'deployment_in_progress',
    'succeed',
    'deployment_cancelled',
  ]) {
    const blocked = run([ready, { status }], 1, previous);
    assert.equal(blocked.status, 1);
    assert.doesNotMatch(blocked.log, /ready=true/);
  }
  const created = run([], 1, { PREVIOUS_URL: 'https://example.org' });
  assert.equal(created.status, 1);
  assert.match(created.log, /já criou/);
});

test('Pages interrompe em caso de expiração, divergência ou acesso negado', () => {
  for (const reply of [
    403,
    { total_count: 2 },
    ...[{ expired: true }, { id: 43 }, { name: 'outro' }].map((change) => ({
      total_count: 1,
      artifacts: [{ ...artifact, ...change }],
    })),
  ]) {
    const result = run([reply]);
    assert.equal(result.status, 1);
    assert.match(result.log, /403|expirou|não corresponde|único pacote/);
    assert.doesNotMatch(result.log, /ready=true/);
  }
});
