import { existsSync, readdirSync } from 'node:fs';
import { requiredPages } from './requirements';

// Cobertura adicional dos HTML que chegarem após a migração. Nenhuma página
// gerada pode substituir um item independente da lista obrigatória.
const required = new Set(requiredPages.map((entry) => entry.path));
export const additionalNewsPages = existsSync('.test-dist')
  ? readdirSync('.test-dist', { recursive: true, encoding: 'utf8' })
      .map((file) => file.replaceAll('\\', '/'))
      .filter((file) => /^(pt\/noticias|en\/news)\/.+\/index\.html$/.test(file))
      .map((file) => '/' + file.slice(0, -'index.html'.length))
      .filter((path) => !required.has(path))
      .sort()
  : [];
