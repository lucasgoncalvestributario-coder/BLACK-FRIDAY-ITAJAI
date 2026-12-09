import React, {useCallback, useEffect, useRef, useState} from 'react';
import {AlertCircle, RotateCcw} from 'lucide-react';
import {VSL_CONFIG, getActiveVslVideoUrl} from '../config/campaign';
import {unlockOfferChimeAudio} from '../utils/offerChime';

interface VSLPlayerProps {
  onOfferRelease: () => void;
  isOfferReleased: boolean;
}

/**
 * Calcula o instante exato (em segundos) em que a oferta deve ser liberada
 * com base na duração do vídeo e em VSL_CONFIG.releaseSecondsBeforeEnd.
 */
export function computeOfferReleaseTime(
  duration: number,
  releaseSecondsBeforeEnd: number
): number | null {
  if (!Number.isFinite(duration) || duration <= 0) {
    return null;
  }

  const safeOffset = Math.max(0, releaseSecondsBeforeEnd);
  if (duration > safeOffset) {
    return duration - safeOffset;
  }

  return Math.max(0.5, duration * 0.85);
}

/**
 * Curva visual desacelerada para a barra amarela:
 * começa perceptivelmente mais rápida no início e desacelera suavemente perto do final.
 */
export function computeEasedProgressRatio(currentTime: number, duration: number): number {
  if (!Number.isFinite(duration) || duration <= 0) {
    return 0;
  }
  const linear = Math.max(0, Math.min(1, currentTime / duration));
  return Math.min(1, Math.max(0, 1 - Math.pow(1 - linear, 2.4)));
}

export function VSLPlayer({onOfferRelease, isOfferReleased}: VSLPlayerProps) {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const progressBarRef = useRef<HTMLDivElement | null>(null);

  const maxVerifiedTimeRef = useRef(0);
  const hasReleasedRef = useRef(isOfferReleased);
  const isRestoringSeekRef = useRef(false);
  const progressRafRef = useRef<number | null>(null);

  const hasStartedRef = useRef(false);
  const hasEndedRef = useRef(false);

  const [hasStarted, setHasStarted] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [hasError, setHasError] = useState(false);

  const videoUrl = getActiveVslVideoUrl();
  const hasConfiguredVideo = videoUrl.length > 0;

  useEffect(() => {
    hasReleasedRef.current = isOfferReleased;
  }, [isOfferReleased]);

  const getEffectiveDuration = useCallback((video: HTMLVideoElement): number => {
    if (VSL_CONFIG.mode === 'demo') {
      if (Number.isFinite(video.duration) && video.duration > 0) {
        return Math.min(video.duration, VSL_CONFIG.demo.simulatedDurationSeconds);
      }
      return VSL_CONFIG.demo.simulatedDurationSeconds;
    }
    return video.duration;
  }, []);

  const applyProgressTransform = useCallback((ratio: number) => {
    if (progressBarRef.current) {
      progressBarRef.current.style.transform = `scaleX(${ratio})`;
    }
  }, []);

  // Garante reprodução contínua após o visitante clicar na capa preta (só para ao finalizar)
  const ensureContinuousPlayback = useCallback(() => {
    const video = videoRef.current;
    if (
      !video ||
      !hasStartedRef.current ||
      hasEndedRef.current ||
      video.ended ||
      hasError ||
      document.hidden
    ) {
      return;
    }

    if (!video.paused) {
      setIsPlaying(true);
      return;
    }

    video.playbackRate = 1;
    video.play().catch(() => {});
  }, [hasError]);

  // Configura webkit-playsinline para máxima compatibilidade em iOS/Android
  useEffect(() => {
    const video = videoRef.current;
    if (video) {
      video.setAttribute('webkit-playsinline', 'true');
    }
  }, [hasConfiguredVideo, hasError]);

  // Watchdog contínuo após o clique inicial: impede que o vídeo fique parado antes de finalizar
  useEffect(() => {
    if (!hasStarted || hasError) return;

    const watchdog = window.setInterval(() => {
      const video = videoRef.current;
      if (
        !video ||
        !hasStartedRef.current ||
        hasEndedRef.current ||
        video.ended ||
        document.hidden
      ) {
        return;
      }
      if (video.paused) {
        ensureContinuousPlayback();
      }
    }, 450);

    return () => window.clearInterval(watchdog);
  }, [ensureContinuousPlayback, hasError, hasStarted]);

  // Mantém reprodução contínua caso o visitante troque de aba e retorne após iniciar
  useEffect(() => {
    const handleVisibility = () => {
      if (!document.hidden && hasStartedRef.current) {
        ensureContinuousPlayback();
      }
    };
    document.addEventListener('visibilitychange', handleVisibility);
    return () => document.removeEventListener('visibilitychange', handleVisibility);
  }, [ensureContinuousPlayback]);

  // Atualização contínua da barra fina amarela a 60fps via transform: scaleX
  useEffect(() => {
    if (!isPlaying) {
      if (progressRafRef.current !== null) {
        cancelAnimationFrame(progressRafRef.current);
        progressRafRef.current = null;
      }
      return;
    }

    const updateProgressLoop = () => {
      const video = videoRef.current;
      if (video && !video.paused && !video.seeking) {
        const duration = getEffectiveDuration(video);
        const current = video.currentTime;
        if (Number.isFinite(duration) && duration > 0) {
          if (
            current <= maxVerifiedTimeRef.current + 1.5 &&
            current > maxVerifiedTimeRef.current
          ) {
            maxVerifiedTimeRef.current = current;
          }
          applyProgressTransform(
            computeEasedProgressRatio(maxVerifiedTimeRef.current, duration)
          );
        }
      }
      progressRafRef.current = requestAnimationFrame(updateProgressLoop);
    };

    progressRafRef.current = requestAnimationFrame(updateProgressLoop);
    return () => {
      if (progressRafRef.current !== null) {
        cancelAnimationFrame(progressRafRef.current);
        progressRafRef.current = null;
      }
    };
  }, [applyProgressTransform, getEffectiveDuration, isPlaying]);

  // Início síncrono com áudio 100% ativo ao clicar na capa preta "CLIQUE AQUI"
  const handleStartFromCover = useCallback(() => {
    unlockOfferChimeAudio();

    const video = videoRef.current;
    hasStartedRef.current = true;
    hasEndedRef.current = false;
    setHasStarted(true);

    if (!video) return;

    video.playbackRate = 1;
    video.playsInline = true;
    video.setAttribute('playsinline', '');
    video.setAttribute('webkit-playsinline', 'true');
    video.defaultMuted = false;
    video.muted = false;
    video.removeAttribute('muted');
    video.volume = 1;

    const playPromise = video.play();
    if (playPromise) {
      playPromise
        .then(() => {
          setIsPlaying(true);
        })
        .catch(() => {
          // Fallback silencioso apenas se WebView bloquear áudio na primeira execução
          video.defaultMuted = true;
          video.muted = true;
          video.setAttribute('muted', '');
          video
            .play()
            .then(() => setIsPlaying(true))
            .catch(() => {});
        });
    }
  }, []);

  const handlePlayerSurfaceClick = useCallback(() => {
    const video = videoRef.current;
    if (!video || !hasStartedRef.current) return;

    if (video.muted) {
      video.defaultMuted = false;
      video.muted = false;
      video.removeAttribute('muted');
      video.volume = 1;
    }

    ensureContinuousPlayback();
  }, [ensureContinuousPlayback]);

  const handleTimeUpdate = useCallback(() => {
    const video = videoRef.current;
    if (!video || !hasStartedRef.current) return;

    const duration = getEffectiveDuration(video);
    if (!Number.isFinite(duration) || duration <= 0) {
      return;
    }

    const current = video.currentTime;

    if (current > maxVerifiedTimeRef.current + 1.5) {
      isRestoringSeekRef.current = true;
      video.currentTime = maxVerifiedTimeRef.current;
      return;
    }

    if (!video.paused && !video.seeking && current > maxVerifiedTimeRef.current) {
      maxVerifiedTimeRef.current = current;
      applyProgressTransform(computeEasedProgressRatio(current, duration));
    }

    if (hasReleasedRef.current) {
      return;
    }

    const releaseAt = computeOfferReleaseTime(
      duration,
      VSL_CONFIG.releaseSecondsBeforeEnd
    );

    if (
      releaseAt !== null &&
      !video.paused &&
      !video.seeking &&
      maxVerifiedTimeRef.current >= releaseAt
    ) {
      hasReleasedRef.current = true;
      onOfferRelease();
    }
  }, [applyProgressTransform, getEffectiveDuration, onOfferRelease]);

  const handleSeeking = useCallback(() => {
    const video = videoRef.current;
    if (!video) return;

    if (isRestoringSeekRef.current) {
      isRestoringSeekRef.current = false;
      return;
    }

    if (video.currentTime > maxVerifiedTimeRef.current + 0.5) {
      isRestoringSeekRef.current = true;
      video.currentTime = maxVerifiedTimeRef.current;
    }
  }, []);

  const handleRateChange = useCallback(() => {
    const video = videoRef.current;
    if (!video) return;
    if (video.playbackRate !== 1) {
      video.playbackRate = 1;
    }
  }, []);

  // Impede pausa manual externa mantendo o fluxo contínuo enquanto não terminou
  const handlePauseSafety = useCallback(() => {
    const video = videoRef.current;
    if (
      !video ||
      !hasStartedRef.current ||
      video.ended ||
      hasEndedRef.current ||
      hasError ||
      document.hidden
    ) {
      setIsPlaying(false);
      return;
    }
    ensureContinuousPlayback();
  }, [ensureContinuousPlayback, hasError]);

  const handleEnded = useCallback(() => {
    hasEndedRef.current = true;
    setIsPlaying(false);
    applyProgressTransform(1);
    const video = videoRef.current;
    if (!video || hasReleasedRef.current) return;

    const duration = getEffectiveDuration(video);
    if (
      Number.isFinite(duration) &&
      duration > 0 &&
      maxVerifiedTimeRef.current >= Math.max(0.5, duration - 1.5)
    ) {
      hasReleasedRef.current = true;
      onOfferRelease();
    }
  }, [applyProgressTransform, getEffectiveDuration, onOfferRelease]);

  const handleKeyDown = useCallback((e: React.KeyboardEvent<HTMLDivElement>) => {
    if (
      e.key === 'ArrowRight' ||
      e.key === 'ArrowLeft' ||
      e.key === 'l' ||
      e.key === 'L' ||
      e.key === 'j' ||
      e.key === 'J' ||
      e.key === ' ' ||
      e.key === 'k' ||
      e.key === 'K' ||
      /^[0-9]$/.test(e.key)
    ) {
      e.preventDefault();
    }
  }, []);

  const handleRetry = useCallback(() => {
    maxVerifiedTimeRef.current = 0;
    hasStartedRef.current = false;
    hasEndedRef.current = false;
    setHasStarted(false);
    applyProgressTransform(0);
    setHasError(false);
  }, [applyProgressTransform]);

  return (
    <div
      onKeyDown={handleKeyDown}
      tabIndex={0}
      aria-label="Reprodutor do vídeo de apresentação da OPERA FORMAÇÃO"
      className="relative w-full rounded-2xl overflow-hidden border-2 border-[#111214] bg-black shadow-2xl shadow-zinc-900/35 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FACC15]"
    >
      {/* Detalhe industrial fino no topo do player */}
      <div className="h-1.5 w-full hazard-stripe" aria-hidden="true" />

      <div className="relative w-full aspect-video bg-black">
        {/* Caso modo produção esteja ativo sem URL configurada */}
        {!hasConfiguredVideo && (
          <div className="relative z-20 w-full h-full flex flex-col items-center justify-center text-center p-5 sm:p-8 bg-black gap-2.5">
            <AlertCircle className="w-9 h-9 text-[#FACC15]" aria-hidden="true" />
            <p className="font-display text-xl sm:text-2xl font-extrabold text-white">
              VÍDEO OFICIAL NÃO CONFIGURADO
            </p>
            <p className="text-xs sm:text-sm text-zinc-300 max-w-md leading-relaxed">
              Insira a URL da Cloudflare Stream em{' '}
              <code className="text-[#FACC15]">VSL_CONFIG.production.videoUrl</code> no arquivo{' '}
              <code className="text-zinc-200">src/config/campaign.ts</code>.
            </p>
          </div>
        )}

        {/* Erro de carregamento seguro sem liberar oferta */}
        {hasConfiguredVideo && hasError && (
          <div className="relative z-20 w-full h-full flex flex-col items-center justify-center text-center p-5 sm:p-8 bg-black gap-3">
            <AlertCircle className="w-9 h-9 text-[#FACC15]" aria-hidden="true" />
            <p className="font-display text-xl sm:text-2xl font-extrabold text-white">
              NÃO FOI POSSÍVEL CARREGAR O VÍDEO
            </p>
            <button
              type="button"
              onClick={handleRetry}
              className="min-h-[40px] px-4 py-2 rounded-xl bg-[#FACC15] hover:bg-yellow-300 text-[#111214] text-xs font-extrabold inline-flex items-center gap-2 transition-colors cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" aria-hidden="true" />
              <span>Tentar novamente</span>
            </button>
          </div>
        )}

        {/* Reprodutor limpo sem controles nem ícone de volume */}
        {hasConfiguredVideo && !hasError && (
          <div
            onClick={handlePlayerSurfaceClick}
            className="relative w-full h-full bg-black select-none"
          >
            <video
              ref={videoRef}
              src={videoUrl}
              playsInline
              preload="auto"
              disablePictureInPicture
              controlsList="nodownload noplaybackrate"
              onContextMenu={(e) => e.preventDefault()}
              onPlaying={() => setIsPlaying(true)}
              onPause={handlePauseSafety}
              onTimeUpdate={handleTimeUpdate}
              onSeeking={handleSeeking}
              onRateChange={handleRateChange}
              onEnded={handleEnded}
              onError={() => {
                setIsPlaying(false);
                setHasError(true);
              }}
              className="w-full h-full object-cover bg-black"
            />

            {/* Capa totalmente preta apenas com "CLIQUE AQUI" para iniciar com áudio ativo */}
            {!hasStarted && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  handleStartFromCover();
                }}
                aria-label="Clique aqui para iniciar o vídeo com áudio"
                className="absolute inset-0 z-30 w-full h-full bg-black flex flex-col items-center justify-center text-center p-5 cursor-pointer group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#FACC15]"
              >
                <div className="px-7 py-4 sm:px-9 sm:py-5 rounded-xl border-2 border-[#FACC15] bg-zinc-950 shadow-[0_0_32px_rgba(250,204,21,0.24)] transition-transform duration-300 group-hover:scale-[1.03] group-active:scale-[0.97]">
                  <span className="font-display text-3xl sm:text-5xl font-extrabold tracking-wider text-[#FACC15] leading-none block">
                    CLIQUE AQUI
                  </span>
                </div>
              </button>
            )}

            {/* Barra de progresso fina e amarela contínua via scaleX */}
            {hasStarted && (
              <div
                aria-hidden="true"
                className="absolute bottom-0 left-0 right-0 h-1 bg-zinc-900/90 pointer-events-none z-20 overflow-hidden"
              >
                <div
                  ref={progressBarRef}
                  className="w-full h-full bg-[#FACC15] origin-left will-change-transform"
                  style={{transform: 'scaleX(0)'}}
                />
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
