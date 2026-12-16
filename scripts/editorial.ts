import { readFile, readdir } from 'node:fs/promises';
import { relative, sep } from 'node:path';
import { parseFrontmatter } from 'astro/markdown';
import { z } from 'astro/zod';
import {
  draftFolder,
  editorialPath,
  imageFolder,
  eventGroups,
  fileStem,
  inspectMarkdown,
  newsSchema,
  recordSchema,
} from '../src/content/publication.ts';
import { readEditorialImage } from './editorial-images.ts';

const locations: Record<string, string[]> = {
  noticias: ['pt', 'en'],
  eventos: Object.keys(eventGroups),
  imprensa: [''],
};

function issueMessage(issue: z.core.$ZodIssue) {
  if (issue.code === 'unrecognized_keys')
    return (
      'Confira os campos desconhecidos: ' +
      issue.keys.join(', ') +
      '. Use os nomes indicados no modelo.'
    );
  const field = String(issue.path[0]);
  if (field === 'data')
    return 'Preencha data com uma data real no formato AAAA-MM-DD.';
  if (field === 'rascunho')
    return 'Use rascunho: true ou rascunho: false, sem aspas.';
  if (field === 'link' || field === 'fonte')
    return (
      'Informe em ' +
      field +
      ' um endereço completo iniciado por https:// ou http://.'
    );
  if (issue.code === 'custom') return issue.message;
  return 'Preencha ' + field + ' com texto. Coloque o valor entre aspas.';
}

function prepareSource(source: string, markdown: boolean) {
  const clean = source.replace(/^\uFEFF/, '').replaceAll('\r\n', '\n');
  if (markdown && !/^---[ \t]*\n[\s\S]*?\n---[ \t]*(?:\n|$)/.test(clean))
    throw new Error(
      'Coloque os campos entre duas linhas com --- e o texto da notícia abaixo delas.',
    );
  const yaml = markdown ? clean : clean.replace(/^---[ \t]*\n/, '');
  if (!markdown && /^(?:---|\.\.\.)/m.test(yaml))
    throw new Error('Use um registro por arquivo YAML, sem separadores ---.');
  return markdown ? yaml : '---\n' + yaml + '\n---';
}
function parseFile(source: string, markdown: boolean) {
  const prepared = prepareSource(source, markdown);
  try {
    return parseFrontmatter(prepared);
  } catch (error) {
    const line = (error as { mark?: { line: number } }).mark?.line;
    const where =
      line === undefined
        ? ''
        : ' perto da linha ' + (line + (markdown ? 1 : 0));
    throw new Error(
      'Corrija a sintaxe YAML' +
        where +
        '. Confira os dois-pontos, as aspas e o recuo de cada campo.',
      { cause: error },
    );
  }
}

async function checkImages(
  cover: unknown,
  images: Set<string>,
  problems: string[],
) {
  const names = new Set<string>();
  if (typeof cover === 'string' && cover.trim()) names.add(cover.trim());
  for (const image of images) {
    if (!image.startsWith('/media/noticias/')) {
      problems.push(
        'Use ![Descrição](/media/noticias/foto.jpg) para imagens no texto.',
      );
    } else names.add(image.slice('/media/noticias/'.length));
  }
  for (const name of names) {
    try {
      await readEditorialImage(name);
    } catch (error) {
      problems.push((error as Error).message);
    }
  }
}

async function checkFields(
  source: string,
  markdown: boolean,
  allowDrafts: boolean,
  problems: string[],
) {
  const { frontmatter, content, rawFrontmatter } = parseFile(source, markdown);
  const schema = markdown ? newsSchema : recordSchema;
  const parsed = schema.safeParse(frontmatter);
  if (!parsed.success) {
    problems.push(...parsed.error.issues.map(issueMessage));
    if (
      !markdown &&
      !frontmatter.titulo &&
      !frontmatter.titulo_en &&
      !problems.some((p) => p.includes('titulo_en'))
    )
      problems.push('Preencha titulo em português ou titulo_en em inglês.');
  }
  checkDate(frontmatter.data, rawFrontmatter, problems);
  if (frontmatter.rascunho === true && !allowDrafts)
    problems.unshift(
      'Este arquivo ainda é um rascunho. Após revisar o conteúdo, altere rascunho para false ou remova o campo. Para guardar o texto sem publicá-lo, mova o arquivo para ' +
        draftFolder +
        '/.',
    );
  if (markdown) {
    const report = inspectMarkdown(content);
    problems.push(...report.problems);
    await checkImages(frontmatter.imagem, report.images, problems);
  }
}

function checkDate(value: unknown, rawFrontmatter: string, problems: string[]) {
  if (value instanceof Date) {
    const literal =
      /^\s*["']?data["']?\s*:\s*(\d{4}-\d{2}-\d{2})[ \t]*(?:#.*)?$/m.exec(
        rawFrontmatter,
      )?.[1];
    if (!z.iso.date().safeParse(literal).success)
      problems.push('Corrija a data. Use uma data real no formato AAAA-MM-DD.');
  }
}

function checkLocation(
  root: string,
  path: string,
  used: Set<string>,
  problems: string[],
) {
  const slash = path.lastIndexOf('/');
  const folder = path.slice(editorialPath(root).length + 1, slash);
  const filename = path.slice(slash + 1);
  const id = path.replace(/\.[^./]*$/, '');
  const extension = root === 'noticias' ? '.md' : '.yaml';
  if (!locations[root].includes(folder))
    problems.push(
      root === 'imprensa'
        ? 'Mova o registro para ' + editorialPath(root) + '/, sem subpasta.'
        : 'Escolha a pasta correta dentro de ' +
            editorialPath(root) +
            '/: ' +
            locations[root].join(', ') +
            '.',
    );
  if (
    !(
      filename.endsWith(extension) ||
      (root !== 'noticias' && filename.endsWith('.yml'))
    ) ||
    !fileStem.test(id.slice(slash + 1))
  )
    problems.push(
      'Use um nome com letras minúsculas sem acentos, números, hífen ou sublinhado, como meu-texto' +
        extension +
        '.',
    );
  if (used.has(id))
    problems.push(
      'Este identificador já existe no acervo. Escolha outro nome de arquivo para evitar duplicação.',
    );
  used.add(id);
}

async function existingArticles() {
  const dir = 'src/content/articles';
  const used = new Set<string>();
  for (const file of await readdir(dir)) {
    if (!file.endsWith('.json')) continue;
    const { locale, id } = JSON.parse(await readFile(dir + '/' + file, 'utf8'));
    used.add(editorialPath('noticias/' + locale + '/' + id));
  }
  return used;
}

// Mesmo contrato das coleções. Antecipar a leitura permite mostrar todos os
// problemas de uma vez, antes de iniciar a geração ou mexer no site anterior.
export async function validateEditorial({
  allowDrafts,
}: {
  allowDrafts: boolean;
}) {
  const errors: string[] = [];
  const used = await existingArticles();
  for (const root of Object.keys(locations)) {
    const files = await readdir(editorialPath(root), {
      recursive: true,
      withFileTypes: true,
    });
    for (const file of files) {
      if (file.isDirectory() || file.name.startsWith('.')) continue;
      const path = relative('.', file.parentPath + '/' + file.name)
        .split(sep)
        .join('/');
      if (path.startsWith(imageFolder + '/')) {
        if (/\.(?:md|yaml|yml)$/i.test(path))
          errors.push(
            'Arquivo: ' +
              path +
              '\n• A pasta de imagens é exclusiva para fotos. Mova o texto para a pasta editorial correspondente.',
          );
        continue;
      }
      const problems = await checkFile(
        root,
        path,
        file.isFile(),
        used,
        allowDrafts,
      );
      if (problems.length)
        errors.push('Arquivo: ' + path + '\n• ' + problems.join('\n• '));
    }
  }
  if (errors.length)
    throw new Error(
      (allowDrafts
        ? 'Não foi possível visualizar o site.'
        : 'Não foi possível gerar o site.') +
        '\n\n' +
        errors.join('\n\n'),
    );
}

async function checkFile(
  root: string,
  path: string,
  regular: boolean,
  used: Set<string>,
  allowDrafts: boolean,
) {
  const problems: string[] = [];
  if (!regular)
    problems.push('Use um arquivo local comum, sem link simbólico.');
  else {
    checkLocation(root, path, used, problems);
    try {
      await checkFields(
        await readFile(path, 'utf8'),
        root === 'noticias',
        allowDrafts,
        problems,
      );
    } catch (error) {
      problems.push((error as Error).message);
    }
  }
  return problems;
}
