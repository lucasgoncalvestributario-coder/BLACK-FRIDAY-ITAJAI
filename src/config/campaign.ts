// ============================================================================
// CONFIGURAÇÃO CENTRAL DA VSL (MP4 CLOUDINARY DIRETO)
// ============================================================================
export const VSL_CONFIG = {
  videoSrc: 'https://res.cloudinary.com/zwwegd3p/video/upload/v1796945383/IMG_2384.mp4',

  // Duração total do vídeo: 1 minuto e 58 segundos (118s)
  videoDurationSeconds: 118,

  // Liberação automática exata em 1 minuto e 47 segundos (107s)
  offerReleaseSeconds: 107,

  // Ganho limpo via Web Audio API com limitador anti-clipping
  audioGainMultiplier: 1.45,

  // Animação suave de entrada ao revelar a oferta
  enableOfferAnimation: true,

  // Rolagem discreta e suave (sem interromper o vídeo)
  scrollToOfferOnRelease: true,
} as const;

// ============================================================================
// CONFIGURAÇÕES COMERCIAIS DA CAMPANHA
// ============================================================================
export const CAMPAIGN_CONFIG = {
  brandName: 'OPERA FORMAÇÃO',
  courseTitle: 'CURSO DE MÁQUINAS PESADAS',
  courseFormat: 'FORMAÇÃO PRESENCIAL',
  city: 'ITAJAÍ',
  state: 'SANTA CATARINA',
  cityAndState: 'ITAJAÍ – SANTA CATARINA',
  turmaDate: '05, 06 E 07 DE FEVEREIRO DE 2027',

  pricing: {
    originalPrice: 'R$ 3.199,00',
    promotionalPrice: 'R$ 1.999,00',
    enrollmentOriginalPrice: 'R$ 337,00',
    enrollmentPrice: 'R$ 249,00',
    installmentText: 'Em até 12x no CARTÃO',
    enrollmentPaymentCondition: 'A matrícula é paga no momento da inscrição.',
    coursePaymentCondition: 'O curso será pago somente no dia 5 de fevereiro de 2027.',
  },

  whatsapp: {
    number: '5547997374307',
    displayNumber: '+55 47 99737-4307',
    baseUrl: 'https://wa.me/5547997374307',
    messages: {
      garantirVaga:
        'Olá! Assisti à apresentação do curso de Máquinas Pesadas em Itajaí e quero aproveitar a condição especial de Black Friday de R$ 1.999,00. Gostaria de informações para garantir minha vaga.',
      aproveitarBlackFriday:
        'Olá! Vi a oferta especial de Black Friday de R$ 1.999,00 para o curso de Máquinas Pesadas em Itajaí (05, 06 e 07 de fevereiro de 2027) e quero aproveitar essa condição.',
      falarWhatsapp:
        'Olá! Assisti ao vídeo da Ópera Formação para a turma de Itajaí e gostaria de falar no WhatsApp com a equipe de atendimento.',
    },
  },

  instagram: {
    handle: '@escola.opera.formacao',
    url: 'https://www.instagram.com/escola.opera.formacao/',
  },
} as const;

export function buildWhatsAppUrl(message: string): string {
  const digits = CAMPAIGN_CONFIG.whatsapp.number.replace(/\D/g, '');
  if (!digits) return '#';
  return `https://wa.me/${digits}?text=${encodeURIComponent(message)}`;
}

// ============================================================================
// TODOS OS 12 BENEFÍCIOS DO CURSO
// ============================================================================
export interface CourseBenefitItem {
  id: number;
  title: string;
  subitems?: string[];
  icon:
    | 'tractor'
    | 'award'
    | 'clock'
    | 'file-text'
    | 'file-check'
    | 'briefcase'
    | 'layers'
    | 'bed-double'
    | 'coffee'
    | 'utensils'
    | 'flame'
    | 'wrench';
}

export const COURSE_BENEFITS: CourseBenefitItem[] = [
  {
    id: 1,
    title: 'Curso completo de três máquinas pesadas:',
    subitems: [
      'Mini Pá-Carregadeira',
      'Retroescavadeira',
      'Escavadeira Hidráulica',
    ],
    icon: 'tractor',
  },
  {
    id: 2,
    title: 'Certificação credenciada pelo CREA, válida em todo o território nacional.',
    icon: 'award',
  },
  {
    id: 3,
    title: 'Documentação emitida em até 24 horas após a conclusão.',
    icon: 'clock',
  },
  {
    id: 4,
    title: 'Encaminhamento de vagas de emprego.',
    icon: 'briefcase',
  },
  {
    id: 5,
    title: 'Elaboração de um currículo.',
    icon: 'file-check',
  },
  {
    id: 6,
    title: 'Carta de encaminhamento para estágio.',
    icon: 'file-text',
  },
  {
    id: 7,
    title: 'Dois cursos inclusos.',
    icon: 'layers',
  },
  {
    id: 8,
    title: 'Hospedagem.',
    icon: 'bed-double',
  },
  {
    id: 9,
    title: 'Café da manhã no sábado e no domingo.',
    icon: 'coffee',
  },
  {
    id: 10,
    title: 'Almoço no sábado e no domingo.',
    icon: 'utensils',
  },
  {
    id: 11,
    title: 'Churrasco durante o curso.',
    icon: 'flame',
  },
  {
    id: 12,
    title: 'Suporte técnico após o curso.',
    icon: 'wrench',
  },
];
