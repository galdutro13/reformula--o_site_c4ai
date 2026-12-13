import { spawnSync } from 'node:child_process';
import { error, log } from 'node:console';
import process from 'node:process';
import { fileURLToPath, URL } from 'node:url';
import { buildOutput } from './build-output.mjs';
import { validateEditorial } from './editorial.ts';
import { basePath, productionOrigin } from './publication.mjs';

const [request, kind, ...args] = process.argv.slice(2);
const visual = request === 'visualizar';
const command = visual ? 'dev' : request;
const cli = fileURLToPath(
  new URL('../node_modules/astro/bin/astro.mjs', import.meta.url),
);

/** @param {string[]} flags */
function runAstro(flags) {
  const result = spawnSync(process.execPath, [cli, command, ...flags], {
    stdio: 'inherit',
    env: {
      ...process.env,
      C4AI_BUILD_KIND: kind,
      ASTRO_TELEMETRY_DISABLED: '1',
      ...(visual ? { BASE_PATH: '/', ASTRO_DEV_BACKGROUND: '1' } : {}),
    },
  });
  if (result.error) throw result.error;
  return result.status ?? 1;
}

function validateConfig() {
  basePath(visual ? '/' : process.env.BASE_PATH);
  if (kind !== 'production') return;
  try {
    productionOrigin(process.env.SITE_URL);
  } catch (cause) {
    const reason =
      cause instanceof Error && !(cause instanceof TypeError)
        ? cause.message
        : 'SITE_URL inválida.';
    throw new Error(
      reason +
        ' Confira a origem HTTPS em .env. Use BASE_PATH para o subdiretório.',
      { cause },
    );
  }
}

function isUtilityCommand() {
  return (
    args.includes('--help') ||
    args.includes('-h') ||
    (command === 'dev' && ['stop', 'status', 'logs'].includes(args[0]))
  );
}

async function main() {
  if (
    !['dev', 'check', 'build', 'preview'].includes(command) ||
    !['local', 'production'].includes(kind)
  ) {
    throw new Error(
      'Uso: node scripts/astro.mjs <dev|check|build|preview> <local|production>',
    );
  }
  if (isUtilityCommand()) return runAstro(args);
  if (command !== 'preview') {
    await validateEditorial({ allowDrafts: command === 'dev' });
  }
  validateConfig();
  if (visual) {
    log(
      'Prévia local com rascunhos em http://127.0.0.1:4322/ — se a porta estiver ocupada, use o endereço indicado pelo Astro. Para encerrar, pressione Ctrl+C.',
    );
    return runAstro(['--host', '127.0.0.1', '--port', '4322', ...args]);
  }
  if (command === 'build') {
    return buildOutput(
      kind === 'production' ? 'dist' : '.test-dist',
      args,
      runAstro,
    );
  }
  return runAstro(args);
}

try {
  process.exitCode = await main();
} catch (cause) {
  error(cause instanceof Error ? cause.message : String(cause));
  process.exitCode = 1;
}
if (command === 'build' && process.exitCode !== 0) {
  error(
    'A geração do site falhou. Não publique os arquivos. Corrija o problema indicado acima e gere o site novamente.',
  );
}
