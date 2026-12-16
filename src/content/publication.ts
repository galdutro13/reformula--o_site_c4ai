import { globSync } from 'node:fs';
import { z } from 'astro/zod';
import { markdownToHast, type HastNode } from 'satteri';

// Caminhos de arquivos relativos à raiz do projeto. As URLs públicas são independentes.
export function editorialPath(path: string) {
  return 'publicacoes/' + path;
}

export const imageFolder = editorialPath('noticias/imagens');
export const draftFolder = editorialPath('rascunhos');

// Coleções vazias são normais entre a instalação e o primeiro cadastro.
// O inventário também detecta entradas perdidas durante a compilação.
export const sources = {
  noticias: '{pt,en}/*.md',
  eventos: '*/*.{yaml,yml}',
  imprensa: '*.{yaml,yml}',
} as const;
export type Source = keyof typeof sources;

export function fileCount(source: Source) {
  return globSync(sources[source], { cwd: editorialPath(source) }).length;
}

export const eventGroups = {
  seminarios: { pt: 'seminar_port', en: 'seminar' },
  'mesas-redondas': { pt: 'mesaRedonda', en: 'roundTable' },
  'tech-law': { pt: 'techLaw_port', en: 'techLaw' },
  encontros: { pt: '05_port', en: '05' },
  chatgpt: { pt: 'chat_port', en: 'chat' },
} as const;

// YAML converte datas sem aspas para Date. O comando também confere o
// literal original para não aceitar datas normalizadas, como 30 de fevereiro.
const date = z.union([
  z.iso.date(),
  z.date().transform((d) => d.toISOString().slice(0, 10)),
]);
const text = z.string().trim().min(1);
const link = z
  .httpUrl()
  .refine(
    (value) => /^https?:\/\//i.test(value) && !/[\s\\]/.test(value),
    'Use um endereço completo, sem espaços.',
  );
const optional = (schema: z.ZodType<string>) =>
  z.preprocess(
    (value) => (value === null || value === '' ? undefined : value),
    schema.optional(),
  );
const common = {
  data: date,
  rascunho: z.boolean().default(false),
};

export const newsSchema = z
  .strictObject({
    ...common,
    titulo: text,
    resumo: text,
    autor: optional(text),
    imagem: optional(text),
    imagem_alt: optional(text),
    fonte: optional(link),
  })
  .refine((entry) => !entry.imagem_alt || entry.imagem, {
    path: ['imagem_alt'],
    message: 'Informe a imagem da capa ou retire imagem_alt.',
  });

export const recordSchema = z
  .strictObject({
    ...common,
    titulo: optional(text),
    titulo_en: optional(text),
    link,
    creditos: optional(text),
    creditos_en: optional(text),
  })
  .refine((entry) => entry.titulo || entry.titulo_en, {
    path: ['titulo'],
    message: 'Preencha titulo em português ou titulo_en em inglês.',
  });

export function validDestination(href: string) {
  return (
    /^(?:mailto:|tel:|#|\/(?![/\\]))/i.test(href) ||
    link.safeParse(href).success
  );
}

export const fileStem = /^[a-z0-9]+(?:[-_][a-z0-9]+)*$/;

// Use a árvore do processador do Astro antes da compilação. Dentro de um
// exemplo de código, títulos, links e imagens são apenas texto.
export function inspectMarkdown(body: string) {
  const problems = new Set<string>();
  const images = new Set<string>();
  let hasText = false;

  function inspectElement(node: Extract<HastNode, { type: 'element' }>) {
    if (node.tagName === 'h1')
      problems.add('O título já aparece na página. Use ## para os subtítulos.');
    if (node.tagName === 'img') images.add(String(node.properties.src ?? ''));
    if (node.tagName === 'a') {
      const href = String(node.properties.href ?? '');
      if (!validDestination(href))
        problems.add(
          'Confira o destino do link “' +
            href +
            '”. Use um endereço completo ou um caminho iniciado por /.',
        );
    }
  }

  function visit(node: HastNode) {
    if (node.type === 'text') hasText ||= /[\p{L}\p{N}]/u.test(node.value);
    if (node.type === 'raw')
      problems.add(
        'Retire as tags HTML. Use Markdown para títulos, imagens e links.',
      );
    if (node.type === 'element') inspectElement(node);
    if ('children' in node) node.children.forEach(visit);
  }

  visit(
    markdownToHast(body, {
      features: { smartPunctuation: true },
      position: false,
    }),
  );
  if (!hasText)
    problems.add(
      'Escreva o texto da notícia depois do segundo delimitador ---.',
    );
  return { problems: [...problems], images };
}
