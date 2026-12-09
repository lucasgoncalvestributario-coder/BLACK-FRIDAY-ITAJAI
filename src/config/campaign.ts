// ============================================================================
// CONFIGURAÇÃO CENTRAL DA VSL (TROCA ÚNICA ENTRE DEMONSTRAÇÃO E PRODUÇÃO)
// ============================================================================
export const VSL_CONFIG = {
  // Altere entre 'demo' (vídeo temporário de 45s) e 'production' (vídeo oficial Cloudflare Stream)
  mode: 'demo' as 'demo' | 'production',

  // Configuração do Modo Demonstração (temporário para visualização)
  demo: {
    videoUrl: '/videos/demo-vsl.mp4',
    simulatedDurationSeconds: 45,
  },

  // Configuração do Modo Produção (Cloudflare Stream / Vídeo Oficial)
  production: {
    // Cole aqui a URL direta do vídeo oficial na Cloudflare Stream (MP4/HLS)
    // Quando mode === 'production', o vídeo temporário de demonstração nunca é usado.
    videoUrl: '',
  },

  // Liberação definitiva: 20 segundos antes do término real do vídeo
  releaseSecondsBeforeEnd: 20,

  // Animação suave de entrada ao revelar a oferta
  enableOfferAnimation: true,

  // Rolagem discreta e suave (sem interromper o vídeo)
  scrollToOfferOnRelease: true,
} as const;

export function getActiveVslVideoUrl(): string {
  return VSL_CONFIG.mode === 'demo'
    ? VSL_CONFIG.demo.videoUrl.trim()
    : VSL_CONFIG.production.videoUrl.trim();
}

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

  posterImage: {
    desktop: '/webp/instructor_training_cover_1796852141481.webp',
    mobile: '/webp/instructor_training_cover_1796852141481-mobile.webp',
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
    | 'calendar-days';
}

export const COURSE_BENEFITS: CourseBenefitItem[] = [
  {
    id: 1,
    title: 'Curso completo de três máquinas pesadas:',
    subitems: [
      'Mini Pá-Carregadeira.',
      'Retroescavadeira.',
      'Escavadeira Hidráulica.',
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
    title: 'Apostila em PDF e videoaulas disponibilizadas na matrícula.',
    icon: 'file-text',
  },
  {
    id: 5,
    title: 'Orientação para currículo.',
    icon: 'file-check',
  },
  {
    id: 6,
    title: 'Carta de encaminhamento para estágio.',
    icon: 'briefcase',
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
    title: 'Formação presencial de três dias:',
    subitems: [
      'Sexta-feira: conteúdo teórico.',
      'Sábado: teoria e prática.',
      'Domingo: continuidade das atividades práticas.',
    ],
    icon: 'calendar-days',
  },
];
