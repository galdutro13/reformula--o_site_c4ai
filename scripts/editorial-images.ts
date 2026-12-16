import { hash } from 'node:crypto';
import { lstat, readFile, realpath } from 'node:fs/promises';
import { resolve } from 'node:path';
import { imageMetadata } from 'astro/assets/utils';
import sharp from 'sharp';
import { imageFolder } from '../src/content/publication.ts';

export const editorialImageName = /^[a-z0-9_-]+\.(?:jpe?g|png|webp)$/;

async function imageBytes(name: string) {
  if (!editorialImageName.test(name)) {
    throw new Error(
      `Nome de imagem inválido “${name}”. Use letras minúsculas sem acentos, números, hífen ou sublinhado e a extensão .jpg, .jpeg, .png ou .webp.`,
    );
  }
  const file = resolve(imageFolder, name);
  try {
    // Não publique arquivos externos referenciados por links simbólicos.
    if ((await realpath(file)) !== file || !(await lstat(file)).isFile()) {
      throw new Error('Arquivo inválido');
    }
    return await readFile(file);
  } catch (cause) {
    throw new Error(
      `Não foi possível ler “${imageFolder}/${name}”. Copie a imagem para essa pasta e confira o nome do arquivo.`,
      { cause },
    );
  }
}

// A mesma foto pode aparecer na capa, no texto e na tradução. Validar pelo
// conteúdo permite conferir uma nova cópia mesmo que o nome não mude.
const decoded = new Set<string>();

async function validatePixels(bytes: Buffer, name: string) {
  const digest = hash('sha256', bytes);
  if (decoded.has(digest)) return;
  try {
    // stats() percorre os pixels de todos os quadros sem recodificar a foto.
    await sharp(bytes, { failOn: 'warning', pages: -1 }).stats();
  } catch (cause) {
    throw new Error(
      `A imagem “${imageFolder}/${name}” está incompleta ou danificada. Salve uma nova cópia e tente novamente.`,
      { cause },
    );
  }
  decoded.add(digest);
}

export async function readEditorialImage(name: string) {
  const bytes = await imageBytes(name);
  const { width, height, format } = await imageMetadata(bytes, name).catch(
    (cause) => {
      throw new Error(
        `Imagem inválida “${name}”. Salve uma nova cópia em JPEG, PNG ou WebP.`,
        { cause },
      );
    },
  );
  const extension = name.split('.')[1];
  const expected = extension === 'jpeg' ? 'jpg' : extension;
  if (format !== expected || width <= 0 || height <= 0) {
    throw new Error(
      `Verifique o formato e as dimensões de “${name}”. A extensão deve corresponder ao formato da imagem.`,
    );
  }
  await validatePixels(bytes, name);
  return {
    width,
    height,
    mime: 'image/' + (format === 'jpg' ? 'jpeg' : format),
    bytes,
  };
}

// Apenas o HTML produzido pelo Markdown do Astro, sem HTML livre do autor.
const imageTags = /<img\s(?:[^">]|"[^"]*")*>/g;

function nameFromTag(tag: string) {
  const name = /\ssrc="\/media\/noticias\/([^"]+)"/.exec(tag)?.[1];
  if (!name || !editorialImageName.test(name) || !/\salt="/.test(tag)) {
    throw new Error(
      'Confira a imagem no texto. Use ![Descrição da imagem](/media/noticias/foto.jpg) e salve o arquivo em ' +
        imageFolder +
        '/.',
    );
  }
  return name;
}

export function editorialImageNames(html: string): string[] {
  return [...new Set((html.match(imageTags) ?? []).map(nameFromTag))];
}

export async function enrichEditorialImages(html: string): Promise<string> {
  const attributes = new Map<string, string>();
  for (const name of editorialImageNames(html)) {
    const { width, height } = await readEditorialImage(name);
    attributes.set(
      name,
      `class="editorial-image" width="${width}" height="${height}" loading="lazy"`,
    );
  }
  return html.replace(imageTags, (tag) =>
    tag.replace('<img', '<img ' + attributes.get(nameFromTag(tag))),
  );
}
