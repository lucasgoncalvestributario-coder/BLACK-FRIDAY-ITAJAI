import React, {forwardRef} from 'react';
import {
  Award,
  BedDouble,
  Briefcase,
  CalendarCheck,
  CalendarDays,
  CheckCircle2,
  Clock,
  Coffee,
  FileCheck,
  FileText,
  Flame,
  Layers,
  Tractor,
  Utensils,
} from 'lucide-react';
import {
  CAMPAIGN_CONFIG,
  COURSE_BENEFITS,
  CourseBenefitItem,
  VSL_CONFIG,
  buildWhatsAppUrl,
} from '../config/campaign';
import {BrandMark, InstagramIcon, WhatsAppIcon} from './BrandMark';

function BenefitIcon({name}: {name: CourseBenefitItem['icon']}) {
  const cls = 'w-4 h-4 sm:w-5 sm:h-5 text-[#111214] shrink-0';
  switch (name) {
    case 'tractor':
      return <Tractor className={cls} aria-hidden="true" />;
    case 'award':
      return <Award className={cls} aria-hidden="true" />;
    case 'clock':
      return <Clock className={cls} aria-hidden="true" />;
    case 'file-text':
      return <FileText className={cls} aria-hidden="true" />;
    case 'file-check':
      return <FileCheck className={cls} aria-hidden="true" />;
    case 'briefcase':
      return <Briefcase className={cls} aria-hidden="true" />;
    case 'layers':
      return <Layers className={cls} aria-hidden="true" />;
    case 'bed-double':
      return <BedDouble className={cls} aria-hidden="true" />;
    case 'coffee':
      return <Coffee className={cls} aria-hidden="true" />;
    case 'utensils':
      return <Utensils className={cls} aria-hidden="true" />;
    case 'flame':
      return <Flame className={cls} aria-hidden="true" />;
    case 'calendar-days':
      return <CalendarDays className={cls} aria-hidden="true" />;
  }
}

export const OfferSection = forwardRef<HTMLElement>(function OfferSection(_, ref) {
  const garantirBlackFridayUrl = buildWhatsAppUrl(
    CAMPAIGN_CONFIG.whatsapp.messages.aproveitarBlackFriday
  );

  const hasOriginalPrice = CAMPAIGN_CONFIG.pricing.originalPrice.trim().length > 0;
  const hasEnrollmentOriginal =
    CAMPAIGN_CONFIG.pricing.enrollmentOriginalPrice.trim().length > 0;
  const hasEnrollmentPrice = CAMPAIGN_CONFIG.pricing.enrollmentPrice.trim().length > 0;

  return (
    <section
      ref={ref}
      id="oferta-black-friday"
      aria-label="Oferta Especial Black Friday"
      className={`w-full bg-[#F5F6F8] text-[#111214] ${
        VSL_CONFIG.enableOfferAnimation ? 'animate-offer-reveal' : ''
      }`}
    >
      {/* Divisor industrial preto e amarelo marcando a liberação da oferta */}
      <div className="h-2 w-full hazard-stripe" aria-hidden="true" />

      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8 sm:py-12 space-y-8 sm:space-y-10">
        {/* 1. Na parte de cima: somente o título BENEFÍCIOS INCLUSOS NO PACOTE */}
        <div className="text-center max-w-2xl mx-auto">
          <h2 className="font-display text-3xl sm:text-4xl md:text-5xl font-extrabold tracking-tight leading-none title-gold-sheen">
            BENEFÍCIOS INCLUSOS NO PACOTE
          </h2>
        </div>

        {/* 2. Grade de Benefícios em Duas Colunas (aparece primeiro antes dos valores) */}
        <ul className="grid grid-cols-2 gap-2.5 sm:gap-3.5">
          {COURSE_BENEFITS.map((benefit) => (
            <li
              key={benefit.id}
              className="flex flex-col sm:flex-row items-start gap-2 sm:gap-3.5 rounded-xl bg-white border border-zinc-300/90 p-3 sm:px-4 sm:py-3.5 shadow-sm min-w-0"
            >
              <span className="w-7 h-7 sm:w-9 sm:h-9 rounded-lg bg-[#FACC15] flex items-center justify-center shrink-0">
                <BenefitIcon name={benefit.icon} />
              </span>
              <div className="space-y-1 min-w-0">
                <p className="text-xs sm:text-[15px] font-bold text-[#111214] leading-snug">
                  {benefit.title}
                </p>
                {benefit.subitems && benefit.subitems.length > 0 && (
                  <ul className="space-y-0.5 pt-0.5 text-[11px] sm:text-sm font-medium text-zinc-700">
                    {benefit.subitems.map((sub, idx) => (
                      <li key={idx}>– {sub}</li>
                    ))}
                  </ul>
                )}
              </div>
            </li>
          ))}
        </ul>

        {/* 3. Na parte de baixo, acima dos valores: OFERTA ESPECIAL BLACK FRIDAY + VAGAS ENCERRANDO em vermelho */}
        <div className="space-y-5 pt-2">
          <div className="text-center max-w-2xl mx-auto space-y-2">
            <h3 className="font-display text-3xl sm:text-4xl md:text-5xl font-extrabold tracking-tight leading-none title-gold-sheen">
              OFERTA ESPECIAL BLACK FRIDAY
            </h3>

            <div className="inline-flex items-center justify-center gap-2 text-[#DC2626]">
              <span
                className="w-2.5 h-2.5 rounded-full bg-[#DC2626] shrink-0"
                aria-hidden="true"
              />
              <span className="font-display text-base sm:text-lg font-extrabold tracking-wider">
                VAGAS ENCERRANDO
              </span>
            </div>
          </div>

          <div className="max-w-xl mx-auto w-full bg-[#141619] text-white border-2 border-[#111214] rounded-2xl overflow-hidden shadow-2xl shadow-zinc-900/20">
            <div className="h-1.5 w-full hazard-stripe" aria-hidden="true" />

            <div className="p-5 sm:p-7 space-y-5">
              {/* PRIMEIRO: MATRÍCULA */}
              {hasEnrollmentPrice && (
                <div className="space-y-1.5 border-b border-zinc-800 pb-5">
                  <p className="text-xs font-extrabold tracking-wider text-zinc-300">
                    MATRÍCULA
                  </p>

                  {hasEnrollmentOriginal && (
                    <p className="text-sm sm:text-base text-zinc-400 tabular-nums">
                      <del>De {CAMPAIGN_CONFIG.pricing.enrollmentOriginalPrice}</del>
                    </p>
                  )}

                  <div className="flex items-baseline gap-2.5 pt-0.5">
                    <span className="text-sm sm:text-base font-bold text-zinc-300">Por</span>
                    <p className="font-display text-4xl sm:text-5xl font-extrabold tracking-tight text-white tabular-nums leading-none">
                      {CAMPAIGN_CONFIG.pricing.enrollmentPrice}
                    </p>
                  </div>

                  <p className="text-xs sm:text-sm font-medium text-zinc-300 pt-1">
                    {CAMPAIGN_CONFIG.pricing.installmentText}
                  </p>
                </div>
              )}

              {/* SEGUNDO: CURSO */}
              <div className="space-y-1.5 border-b border-zinc-800 pb-5">
                <p className="text-xs font-extrabold tracking-wider text-zinc-300">
                  CURSO
                </p>

                {hasOriginalPrice && (
                  <p className="text-sm sm:text-base text-zinc-400 tabular-nums">
                    <del>De {CAMPAIGN_CONFIG.pricing.originalPrice}</del>
                  </p>
                )}

                <div className="flex items-baseline gap-2.5 pt-0.5">
                  <span className="text-sm sm:text-base font-bold text-zinc-300">Por</span>
                  <p className="font-display text-5xl sm:text-6xl font-extrabold tracking-tight text-[#FACC15] tabular-nums leading-none">
                    {CAMPAIGN_CONFIG.pricing.promotionalPrice}
                  </p>
                </div>

                <p className="text-xs sm:text-sm font-medium text-zinc-300 pt-1">
                  {CAMPAIGN_CONFIG.pricing.installmentText}
                </p>
              </div>

            {/* Condições de Pagamento Claras e Separadas */}
            <div className="space-y-2.5">
              <div className="bg-zinc-900 border border-zinc-700/90 rounded-xl p-3.5 flex items-start gap-3">
                <span className="w-8 h-8 rounded-lg bg-zinc-800 text-[#FACC15] flex items-center justify-center shrink-0 mt-0.5">
                  <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                </span>
                <div className="space-y-0.5">
                  <p className="text-xs font-bold tracking-wider text-[#FACC15]">
                    MATRÍCULA ({CAMPAIGN_CONFIG.pricing.enrollmentPrice})
                  </p>
                  <p className="text-sm font-bold text-white leading-snug">
                    {CAMPAIGN_CONFIG.pricing.enrollmentPaymentCondition}
                  </p>
                </div>
              </div>

              <div className="bg-[#FACC15] text-[#111214] rounded-xl p-3.5 flex items-start gap-3">
                <span className="w-8 h-8 rounded-lg bg-[#111214] text-[#FACC15] flex items-center justify-center shrink-0 mt-0.5">
                  <CalendarCheck className="w-4 h-4" aria-hidden="true" />
                </span>
                <div className="space-y-0.5">
                  <p className="text-xs font-extrabold tracking-wider text-[#111214]/80">
                    CURSO ({CAMPAIGN_CONFIG.pricing.promotionalPrice})
                  </p>
                  <p className="font-display text-lg sm:text-xl font-extrabold tracking-wide leading-tight">
                    {CAMPAIGN_CONFIG.pricing.coursePaymentCondition}
                  </p>
                </div>
              </div>
            </div>

            {/* Botão Único abaixo do valor, brilhando */}
            <div className="pt-2">
              <a
                href={garantirBlackFridayUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="cta-glow-btn w-full min-h-[58px] px-5 py-3.5 rounded-xl bg-[#16A34A] hover:bg-[#15803D] active:scale-[0.99] text-white font-display text-xl sm:text-2xl font-extrabold tracking-wide flex items-center justify-center gap-2.5 transition-transform focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green-400"
              >
                <WhatsAppIcon className="w-6 h-6 shrink-0 relative z-10" />
                <span className="relative z-10">QUERO GARANTIR A BLACK FRIDAY</span>
              </a>
            </div>
          </div>
        </div>
        </div>
      </div>

      {/* Rodapé industrial escuro com identidade original preservada */}
      <footer className="bg-[#111214] text-zinc-300 border-t border-zinc-800">
        <div className="h-1 w-full hazard-stripe" aria-hidden="true" />
        <div className="max-w-5xl mx-auto px-4 sm:px-6 py-5 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs">
          <div className="flex flex-wrap items-center justify-center gap-2.5">
            <BrandMark compact />
            <span aria-hidden="true" className="text-zinc-600">
              ·
            </span>
            <span className="font-semibold text-zinc-300">{CAMPAIGN_CONFIG.cityAndState}</span>
          </div>

          <a
            href={CAMPAIGN_CONFIG.instagram.url}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 font-semibold text-zinc-200 hover:text-[#FACC15] transition-colors min-h-[36px]"
          >
            <InstagramIcon className="w-4 h-4 text-[#EAB308]" />
            <span>{CAMPAIGN_CONFIG.instagram.handle}</span>
          </a>
        </div>
      </footer>
    </section>
  );
});
