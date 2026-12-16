import { getCollection, type CollectionEntry } from 'astro:content';
import { routes, type PageId, type Translations } from '../i18n/routes';
import { locales, type Locale } from '../i18n/ui';
import { labels } from '../i18n/navigation';
import { blockSchema, type NewsArchive } from './model';
import {
  draftFolder,
  editorialPath,
  eventGroups,
  inspectMarkdown,
  validDestination,
  fileCount,
  type Source,
} from './publication';
import { editorialImageNames } from '../../scripts/editorial-images.ts';
export type Editorial = CollectionEntry<'pages'>['data'];
export async function getPage(id: PageId, locale: Locale): Promise<Editorial> {
  const entries = await getCollection('pages');
  const challenges = await getCollection('challenges');
  for (const challenge of [
    'nlp2',
    'proindl',
    'keml',
    'harpia',
    'oceanml',
    'mclimate',
    'obia',
    'ai-health',
    'agribio',
  ])
    for (const lang of locales) {
      if (
        challenges.filter(
          (e) => e.data.translationId === challenge && e.data.locale === lang,
        ).length !== 1
      )
        throw new Error(
          `Desafio obrigatório ausente ou duplicado: ${challenge}/${lang}`,
        );
    }
  for (const pageId of Object.keys(routes) as PageId[]) {
    for (const lang of locales) {
      const matches = entries.filter(
        (e) => e.data.translationId === pageId && e.data.locale === lang,
      );
      if (matches.length !== 1)
        throw new Error(
          `Página obrigatória ausente ou duplicada: ${pageId}/${lang}`,
        );
    }
  }
  const entry = entries.find(
    (e) => e.data.translationId === id && e.data.locale === locale,
  )!.data;
  if (id === 'research') {
    const expected = [
      'oceanml',
      'mclimate',
      'ai-health',
      'agribio',
      'keml',
    ].map((group) => `${group}-${locale}`);
    const actual = entry.blocks.map((block) =>
      block.type === 'challenge' ? block.ref : '',
    );
    if (actual.join(',') !== expected.join(','))
      throw new Error(`Histórico de pesquisas inválido: ${locale}`);
  }
  return entry;
}
const counts = new Map<Source, number>();
async function editorialEntries<T extends Source>(
  source: T,
): Promise<CollectionEntry<T>[]> {
  const count = counts.get(source) ?? fileCount(source);
  if (!import.meta.env.DEV) counts.set(source, count);
  if (!count) return [];
  const entries = await getCollection(source);
  if (!import.meta.env.DEV && entries.length !== count)
    throw new Error(
      'Confira os nomes dos arquivos em ' +
        editorialPath(source) +
        '/. O site leu ' +
        entries.length +
        ' de ' +
        count +
        ' publicações.',
    );
  return entries;
}

export type Article = Pick<
  Editorial,
  | 'id'
  | 'locale'
  | 'path'
  | 'translationId'
  | 'title'
  | 'description'
  | 'blocks'
  | 'image'
  | 'author'
  | 'authorUrl'
  | 'date'
  | 'categories'
  | 'sourceOrder'
> & {
  source?: string;
  markdown?: boolean;
  imageAlt?: string;
};

function validateStatus(draft: boolean, file?: string) {
  if (draft && !import.meta.env.DEV)
    throw new Error(
      file +
        ': revise o rascunho e altere rascunho para false ou mova o arquivo para ' +
        draftFolder +
        '/.',
    );
}

// BaseLayout e NewsSearch já usam esses IDs. Preserve as demais âncoras
// geradas pelo Astro, inclusive as de subtítulos repetidos.
const layoutIds = ['main', 'news-query'];

function articleAnchors(html: string) {
  const used = new Set(
    Array.from(html.matchAll(/<h[2-6] id="([^"]+)"/g), ([, id]) => id),
  );
  const replacements = new Map<string, string>();
  for (const id of layoutIds) {
    if (!used.has(id)) continue;
    let target = 'article-' + id;
    let suffix = 1;
    while (used.has(target)) target = 'article-' + id + '-' + suffix++;
    replacements.set(id, target);
  }
  if (!replacements.size) return html;
  // Apenas subtítulos e links de fragmento do próprio corpo da notícia.
  return html.replace(
    /(<h[2-6] id="|<a href="#)([^"]+)"/g,
    (attribute, prefix: string, id: string) =>
      replacements.has(id) ? prefix + replacements.get(id) + '"' : attribute,
  );
}

function checkBody(entry: CollectionEntry<'noticias'>) {
  const { problems } = inspectMarkdown(entry.body ?? '');
  if (problems.length) throw new Error(problems.join(' '));
  const html = entry.rendered?.html;
  if (!html || !/[\p{L}\p{N}]/u.test(html.replace(/<[^>]*>/g, '')))
    throw new Error('Inclua texto visível na notícia.');
  if (/<h1\b/i.test(html)) throw new Error('Use ## para subtítulos.');
  for (const [, href] of html.matchAll(/<a href="([^"]*)"/gi)) {
    if (!validDestination(href))
      throw new Error(
        'Use um link completo ou um caminho local iniciado por uma barra: ' +
          href,
      );
  }
  editorialImageNames(html);
  return blockSchema.parse({
    type: 'html',
    html: articleAnchors(html),
  });
}

function displayTitle(title: string, locale: Locale, draft: boolean) {
  if (!draft) return title;
  return (locale === 'pt' ? '[Rascunho] ' : '[Draft] ') + title;
}

function fromMarkdown(entry: CollectionEntry<'noticias'>): Article {
  const { data } = entry;
  const [lang, id] = entry.id.split('/');
  const locale = lang === 'pt' ? 'pt' : 'en';
  validateStatus(data.rascunho, entry.filePath);
  try {
    return {
      id,
      locale,
      markdown: true,
      title: displayTitle(data.titulo, locale, data.rascunho),
      description: data.resumo,
      date: data.data,
      path: routes.news[locale] + id + '/',
      translationId: 'markdown/' + id,
      source: data.fonte,
      author: data.autor ?? '',
      authorUrl: '',
      sourceOrder: 100,
      categories: [],
      image: data.imagem ?? '',
      imageAlt: data.imagem_alt,
      blocks: [checkBody(entry)],
    };
  } catch (error) {
    throw new Error(
      'Confira ' + entry.filePath + ': ' + (error as Error).message,
      { cause: error },
    );
  }
}

export async function newsImages() {
  const images: string[] = [];
  for (const entry of await editorialEntries('noticias')) {
    const article = fromMarkdown(entry);
    if (article.image) images.push(article.image);
    for (const block of article.blocks)
      if (block.type === 'html')
        images.push(...editorialImageNames(block.html));
  }
  return images;
}

export async function articles(locale?: Locale): Promise<Article[]> {
  const entries: Article[] = [
    ...(await getCollection('articles')).map((e) => e.data),
    ...(await editorialEntries('noticias')).map(fromMarkdown),
  ];
  const paths = new Set<string>();
  const translations = new Set<string>();
  for (const entry of entries) {
    if (paths.has(entry.path))
      throw new Error(`Artigo duplicado: ${entry.path}`);
    paths.add(entry.path);
    const prefix = routes.news[entry.locale];
    if (entry.path !== `${prefix}${entry.id}/`)
      throw new Error(`Caminho incompatível com o slug: ${entry.id}`);
    if (entry.translationId) {
      const key = entry.locale + '/' + entry.translationId;
      if (translations.has(key)) throw new Error('Tradução duplicada: ' + key);
      translations.add(key);
    }
  }
  return entries
    .filter((e) => !locale || e.locale === locale)
    .sort(
      (a, b) =>
        b.date.localeCompare(a.date) ||
        a.sourceOrder - b.sourceOrder ||
        a.id.localeCompare(b.id),
    );
}
export function articleTranslations(
  entry: Article,
  all: Article[],
): Translations {
  const translated: Translations = { [entry.locale]: entry.path };
  if (entry.translationId)
    for (const other of all.filter(
      (e) => e.translationId === entry.translationId,
    ))
      translated[other.locale] = other.path;
  return translated;
}

export const pageSize = 8;
export function isListed(article: Article) {
  return (
    article.markdown ||
    article.categories.some((c) => c.label === labels[article.locale].news)
  );
}
export async function newsPages(locale: Locale) {
  return Math.ceil((await articles(locale)).filter(isListed).length / pageSize);
}
export async function paginationPaths(locale: Locale) {
  return Array.from(
    { length: Math.max(0, (await newsPages(locale)) - 1) },
    (_, i) => ({
      params: { page: String(i + 2) },
      props: { page: i + 2 },
    }),
  );
}

type HistoricalSection = NewsArchive['press'];
type ArchiveRecord = HistoricalSection['records'][number] & {
  historicalIndex?: number;
};
type ArchiveSection = Omit<HistoricalSection, 'records'> & {
  records: ArchiveRecord[];
};
export interface PublishedArchive {
  events: ArchiveSection[];
  press: ArchiveSection;
  channels: NewsArchive['channels'];
}

type LinkEntry = CollectionEntry<'eventos'> | CollectionEntry<'imprensa'>;
function mergeSection(
  section: HistoricalSection,
  entries: LinkEntry[],
  locale: Locale,
): ArchiveSection {
  const records: ArchiveRecord[] = section.records.map(
    (row, historicalIndex) => ({ ...row, historicalIndex }),
  );
  for (const { data, filePath } of entries.sort((a, b) =>
    a.id.localeCompare(b.id),
  )) {
    validateStatus(data.rascunho, filePath);
    const title = locale === 'pt' ? data.titulo : data.titulo_en;
    if (!title) continue;
    records.push({
      title: displayTitle(title, locale, data.rascunho),
      date: data.data,
      href: data.link,
      credits:
        locale === 'pt' ? data.creditos : (data.creditos_en ?? data.creditos),
    });
  }
  records.sort((a, b) => b.date.localeCompare(a.date));
  return { ...section, records };
}

export async function publishedArchive(
  locale: Locale,
): Promise<PublishedArchive> {
  const archive = (await getPage('news', locale)).newsArchive;
  if (!archive) throw new Error('Acervo de notícias ausente: ' + locale);
  const byGroup = new Map<string, LinkEntry[]>();
  for (const entry of await editorialEntries('eventos')) {
    const folder = entry.id.split('/')[0] as keyof typeof eventGroups;
    const id = eventGroups[folder]?.[locale];
    if (!id || !archive.events.some((section) => section.id === id))
      throw new Error('Categoria de evento inválida: ' + folder);
    const rows = byGroup.get(id) ?? [];
    rows.push(entry);
    byGroup.set(id, rows);
  }
  return {
    events: archive.events.map((section) =>
      mergeSection(section, byGroup.get(section.id) ?? [], locale),
    ),
    press: mergeSection(
      archive.press,
      await editorialEntries('imprensa'),
      locale,
    ),
    channels: archive.channels,
  };
}
