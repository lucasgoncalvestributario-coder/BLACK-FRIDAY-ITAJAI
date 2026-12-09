import React, {useCallback, useEffect, useRef, useState} from 'react';
import {Calendar, MapPin, Star} from 'lucide-react';
import {CAMPAIGN_CONFIG, VSL_CONFIG} from './config/campaign';
import {BrandMark} from './components/BrandMark';
import {VSLPlayer} from './components/VSLPlayer';
import {OfferSection} from './components/OfferSection';
import {playOfferPlimSound} from './utils/offerChime';

export default function App() {
  const [isOfferReleased, setIsOfferReleased] = useState(false);
  const offerRef = useRef<HTMLElement | null>(null);

  const handleOfferRelease = useCallback(() => {
    playOfferPlimSound();
    setIsOfferReleased(true);
  }, []);

  // Rolagem discreta e suave apenas se o início da oferta estiver fora da área visível,
  // mantendo o vídeo em reprodução visível sem saltos bruscos
  useEffect(() => {
    if (!isOfferReleased || !VSL_CONFIG.scrollToOfferOnRelease) {
      return;
    }

    const timer = window.setTimeout(() => {
      const el = offerRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      if (rect.top > window.innerHeight * 0.78) {
        const delta = Math.min(220, rect.top - window.innerHeight * 0.68);
        if (delta > 16) {
          window.scrollBy({top: delta, behavior: 'smooth'});
        }
      }
    }, 280);

    return () => window.clearTimeout(timer);
  }, [isOfferReleased]);

  return (
    <div className="min-h-dvh w-full industrial-surface text-[#111214] flex flex-col">
      {/* Barra Superior Horizontal: Logo à esquerda, frase no centro e 5 estrelas douradas menores à direita */}
      <header className="w-full bg-[#111214] text-white sticky top-0 z-40 shadow-md">
        <div className="max-w-5xl mx-auto px-3 sm:px-6 h-14 sm:h-16 grid grid-cols-[auto_1fr_auto] items-center gap-2 sm:gap-4">
          <BrandMark compact className="h-9 sm:h-12" />

          <p className="font-cursive text-[19px] sm:text-2xl md:text-[26px] font-bold tracking-normal text-[#FDE047] text-center leading-none whitespace-nowrap">
            A escola cinco estrelas!
          </p>

          {/* Cinco estrelas douradas um pouco menores no canto direito */}
          <div
            className="flex items-center gap-0.5 sm:gap-1 shrink-0 justify-self-end star-gold-glow"
            aria-label="Cinco estrelas"
          >
            {[0, 1, 2, 3, 4].map((index) => (
              <Star
                key={index}
                className="w-3 h-3 sm:w-3.5 sm:h-3.5 fill-[#FDE047] text-[#FACC15]"
                aria-hidden="true"
              />
            ))}
          </div>
        </div>
        {/* Faixa de sinalização industrial preta e amarela */}
        <div className="h-1.5 w-full hazard-stripe" aria-hidden="true" />
      </header>

      {/* Primeira Parte — Título Forte, Local, Data e Player VSL */}
      <main className="flex-1 w-full">
        <section
          aria-label="Apresentação do curso e vídeo"
          className="max-w-4xl mx-auto px-4 sm:px-6 pt-6 pb-10 sm:pt-9 sm:pb-14 flex flex-col items-center text-center gap-5 sm:gap-7"
        >
          {/* Título e informações essenciais */}
          <div className="space-y-2.5 max-w-2xl">
            <h1 className="font-display text-[38px] sm:text-5xl md:text-6xl font-extrabold tracking-tight leading-[0.95] text-[#111214] text-balance">
              {CAMPAIGN_CONFIG.courseTitle}
            </h1>

            <div className="inline-block bg-[#FACC15] border border-[#111214] px-3.5 py-1 rounded">
              <p className="font-display text-base sm:text-xl font-extrabold tracking-wider text-[#111214] leading-none">
                {CAMPAIGN_CONFIG.courseFormat}
              </p>
            </div>

            <div className="pt-1 flex flex-col sm:flex-row items-center justify-center gap-1.5 sm:gap-5 text-xs sm:text-base font-bold tracking-wide text-[#1F2226]">
              <span className="inline-flex items-center gap-1.5">
                <MapPin className="w-4 h-4 text-[#D97706] shrink-0" aria-hidden="true" />
                <span>{CAMPAIGN_CONFIG.cityAndState}</span>
              </span>
              <span className="hidden sm:inline text-zinc-400" aria-hidden="true">
                ·
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Calendar className="w-4 h-4 text-[#D97706] shrink-0" aria-hidden="true" />
                <span>{CAMPAIGN_CONFIG.turmaDate}</span>
              </span>
            </div>
          </div>

          {/* Player de Vídeo Integrado ao Visual Industrial */}
          <div className="w-full max-w-3xl">
            <VSLPlayer
              isOfferReleased={isOfferReleased}
              onOfferRelease={handleOfferRelease}
            />
          </div>
        </section>

        {/* Segunda Parte — Revelada Gradualmente 20 segundos antes do término */}
        {isOfferReleased && <OfferSection ref={offerRef} />}
      </main>
    </div>
  );
}
