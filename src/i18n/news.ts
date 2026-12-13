import type { Locale } from './ui';

export const newsCopy = {
  pt: {
    title: 'Notícias e eventos',
    sections: 'Nesta página',
    newsId: 'noticias',
    history: 'Histórico de eventos',
    historyId: 'historico-de-eventos',
    press: 'Imprensa',
    channels: 'Canais',
    channelsId: 'canais',
    channelsHeading: 'Canais de comunicação',
    search: 'Buscar em notícias, eventos e imprensa',
    query: 'Digite um termo',
    pagination: 'Paginação de notícias',
    other: 'Outros artigos',
    index: 'Índice do acervo',
    back: 'Voltar ao índice',
  },
  en: {
    title: 'News and events',
    sections: 'On this page',
    newsId: 'news',
    history: 'Event history',
    historyId: 'event-history',
    press: 'Press',
    channels: 'Channels',
    channelsId: 'channels',
    channelsHeading: 'Communication channels',
    search: 'Search news, events and press',
    query: 'Enter a search term',
    pagination: 'News pagination',
    other: 'Other articles',
    index: 'Archive index',
    back: 'Back to index',
  },
} as const;

export function publicationDateFormatter(locale: Locale) {
  const formatter = new Intl.DateTimeFormat(
    locale === 'pt' ? 'pt-BR' : 'en-US',
    {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      timeZone: 'UTC',
    },
  );
  return (date: string) =>
    formatter.format(new Date(date)).replaceAll(' de ', ' ');
}
