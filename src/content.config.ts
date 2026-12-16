import { defineCollection } from 'astro:content';
import { glob, type Loader } from 'astro/loaders';
import {
  newsSchema,
  recordSchema,
  editorialPath,
  fileCount,
  sources,
  type Source,
} from './content/publication';
import {
  editorialSchema,
  challengeSchema,
  researchLineSchema,
} from './content/model';

// O caminho é a identidade editorial, mesmo quando o título muda. Quando
// a última entrada é removida, glob pode retornar sem descartar o cache.
function editorialFiles(base: Source): Loader {
  const files = glob({
    base: editorialPath(base),
    pattern: sources[base],
    generateId: ({ entry }) => entry.replace(/\.[^.]+$/, ''),
  });
  return {
    name: files.name,
    async load(context) {
      context.store.clear();
      if (fileCount(base)) await files.load(context);
    },
  };
}

export const collections = {
  noticias: defineCollection({
    loader: editorialFiles('noticias'),
    schema: newsSchema,
  }),
  eventos: defineCollection({
    loader: editorialFiles('eventos'),
    schema: recordSchema,
  }),
  imprensa: defineCollection({
    loader: editorialFiles('imprensa'),
    schema: recordSchema,
  }),
  researchLines: defineCollection({
    loader: glob({ pattern: '*.json', base: './src/content/research-lines' }),
    schema: researchLineSchema,
  }),
  challenges: defineCollection({
    loader: glob({ pattern: '*.json', base: './src/content/challenges' }),
    schema: challengeSchema,
  }),
  pages: defineCollection({
    loader: glob({ pattern: '*.json', base: './src/content/pages' }),
    schema: editorialSchema,
  }),
  articles: defineCollection({
    loader: glob({ pattern: '*.json', base: './src/content/articles' }),
    schema: editorialSchema,
  }),
};
