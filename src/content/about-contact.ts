import type { Locale } from '../i18n/ui';

export const contactEmail = 'c4ai@usp.br';
export const contactPhone = '+55 11 2648-1695';
export const contactStreet = 'Av. Prof. Lúcio Martins Rodrigues, 370';
export const postalCode = '05508-020';
export const directionsUrl =
  'https://www.google.com/maps/dir/?api=1&destination=' +
  encodeURIComponent(
    `Centro de Inteligência Artificial C4AI, ${contactStreet}, São Paulo, SP, Brasil`,
  );

export function campusMapUrl(locale: Locale): string {
  const language = locale === 'pt' ? 'pt-BR' : 'en';
  return `https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3657.3086507557664!2d-46.7298293238391!3d-23.557355761446694!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x94ce577101e1b9f3%3A0xa0747cf8b7a130f2!2sCenter%20for%20Artificial%20Intelligence%20(C4AI)!5e0!3m2!1s${language}!2sbr!4v1693488572013!5m2!1s${language}!2sbr`;
}

export const aboutContactContent = {
  pt: {
    outreachId: 'difusao',
    outreach: 'Difusão',
    education: 'Educação e disseminação',
    paragraphs: [
      'O C4AI organiza e apoia encontros e eventos científicos para compartilhar conhecimento sobre inteligência artificial com pesquisadores e com a sociedade.',
      'A equipe também trabalha com a imprensa e com jornalistas científicos e dialoga com o público nas redes sociais.',
    ],
    contactTeam: 'Falar com a equipe do C4AI',
    viewProfile: 'Ver perfil',
    contact: 'Contato',
    address: 'Endereço',
    institution: 'Centro de Inteligência Artificial — C4AI',
    building: 'Edifício InovaUSP · Campus Butantã da USP',
    city: 'Butantã, São Paulo – SP · CEP',
    countrySuffix: '',
    phone: 'Telefone',
    email: 'E-mail',
    campus: 'Campus Butantã',
    directions: 'Como chegar',
    privacyId: 'privacidade',
    privacy: 'Privacidade e proteção de dados',
    notice:
      'O C4AI tem o compromisso de preservar os dados pessoais e a privacidade de usuários e parceiros e de seguir as diretrizes da Lei Geral de Proteção de Dados (LGPD).',
    ask: 'Falar sobre privacidade',
  },
  en: {
    outreachId: 'outreach',
    outreach: 'Outreach',
    education: 'Education and dissemination',
    paragraphs: [
      'C4AI organizes and supports scientific meetings and events to share knowledge about artificial intelligence with researchers and the wider public.',
      'The team also works with the press and science journalists and engages with the public on social media.',
    ],
    contactTeam: 'Contact the C4AI team',
    viewProfile: 'View profile',
    contact: 'Contact',
    address: 'Address',
    institution: 'Center for Artificial Intelligence — C4AI',
    building: 'InovaUSP Building · USP Butantã campus',
    city: 'Butantã, São Paulo – SP,',
    countrySuffix: ', Brazil',
    phone: 'Phone',
    email: 'Email',
    campus: 'Butantã campus',
    directions: 'Get directions',
    privacyId: 'privacy',
    privacy: 'Privacy and data protection',
    notice:
      'C4AI is committed to protecting the personal data and privacy of its users and partners and to following Brazil’s General Data Protection Law (LGPD).',
    ask: 'Ask about privacy',
  },
} as const;
