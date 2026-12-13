import { log } from 'node:console';
import {
  cpSync,
  existsSync,
  lstatSync,
  mkdirSync,
  mkdtempSync,
  readdirSync,
  renameSync,
  rmSync,
} from 'node:fs';
import { dirname, join, resolve } from 'node:path';

/** @param {string[]} args */
function takeOutputFlag(args) {
  const index = args.findIndex((arg) => /^--out-?[dD]ir(?:=|$)/.test(arg));
  if (index < 0) return;
  const flag = args.splice(index, 1)[0];
  const path = flag.includes('=')
    ? flag.slice(flag.indexOf('=') + 1)
    : args.splice(index, 1)[0];
  if (
    !path ||
    path.startsWith('-') ||
    args.some((arg) => /^--out-?[dD]ir(?:=|$)/.test(arg))
  ) {
    throw new Error('Informe uma única pasta de saída com --outDir.');
  }
  return resolve(path);
}

/** @param {string} path @param {boolean} custom */
function checkOutput(path, custom) {
  const entry = lstatSync(path, { throwIfNoEntry: false });
  if (
    entry &&
    (!entry.isDirectory() || (custom && readdirSync(path).length > 0))
  ) {
    throw new Error(
      'Escolha uma pasta de saída nova ou vazia, sem links simbólicos. Verifique ' +
        path,
    );
  }
}

/** @param {string} output @param {string} stage @param {string} backup */
function replaceOutput(output, stage, backup) {
  if (existsSync(output)) renameSync(output, backup);
  try {
    renameSync(stage, output);
  } catch (cause) {
    if (existsSync(backup)) renameSync(backup, output);
    throw cause;
  }
}

/**
 * Somente as duas saídas do projeto podem ser substituídas. A saída externa
 * dos testes recebe uma cópia, sem apagar ou renomear a pasta fornecida.
 * @param {'dist' | '.test-dist'} name
 * @param {string[]} flags
 * @param {(args: string[]) => number} run
 */
export function buildOutput(name, flags, run) {
  const args = [...flags];
  const custom = takeOutputFlag(args);
  const output = custom ?? resolve(name);
  checkOutput(output, Boolean(custom));
  const parent = dirname(output);
  mkdirSync(parent, { recursive: true });
  const temp = mkdtempSync(join(parent, '.c4ai-'));
  const stage = join(temp, 'novo');
  const backup = join(temp, 'anterior');
  let installed = false;
  try {
    const status = run(['--force', '--outDir', stage, ...args]);
    if (status !== 0) return status;
    if (!existsSync(join(stage, 'index.html'))) {
      throw new Error('A geração terminou sem a página inicial (index.html).');
    }
    if (custom) {
      cpSync(stage, output, {
        recursive: true,
        force: false,
        errorOnExist: true,
      });
    } else {
      replaceOutput(output, stage, backup);
    }
    installed = true;
    log('Site gerado em ' + output + '.');
    return 0;
  } finally {
    // Nunca apague a versão anterior se a restauração também falhar.
    if (installed || !existsSync(backup))
      rmSync(temp, { recursive: true, force: true });
  }
}
