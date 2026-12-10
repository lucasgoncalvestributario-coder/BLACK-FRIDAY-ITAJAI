import React, {useCallback, useEffect, useRef, useState} from 'react';
import {AlertCircle, RotateCcw} from 'lucide-react';
import {VSL_CONFIG} from '../config/campaign';
import {unlockOfferChimeAudio} from '../utils/offerChime';

interface VSLPlayerProps {
  onOfferRelease: () => void;
  isOfferReleased: boolean;
}

/**
 * Determina se a oferta deve ser liberada com base na posição real do vídeo
 * (exatamente 107 segundos = 1 minuto e 47 segundos).
 */
export function shouldReleaseOfferAtTime(
  currentTime: number,
  releaseAtSeconds: number = VSL_CONFIG.offerReleaseSeconds
): boolean {
  if (!Number.isFinite(currentTime) || currentTime < 0) {
    return false;
  }
  return currentTime >= releaseAtSeconds;
}

/**
 * Curva ease-out progressiva: avança rápido no início e desacelera suavemente
 * conforme se aproxima do final, chegando a 100% exatamente ao término do vídeo.
 */
export function computeEaseOutProgressRatio(currentTime: number, duration: number): number {
  if (!Number.isFinite(duration) || duration <= 0 || !Number.isFinite(currentTime)) {
    return 0;
  }
  const linear = Math.max(0, Math.min(1, currentTime / duration));
  return Math.min(1, Math.max(0, 1 - Math.pow(1 - linear, 2.5)));
}

function getAudioContextCtor(): typeof AudioContext | null {
  if (typeof window === 'undefined') return null;
  const win = window as Window & {webkitAudioContext?: typeof AudioContext};
  return window.AudioContext ?? win.webkitAudioContext ?? null;
}

export function VSLPlayer({onOfferRelease, isOfferReleased}: VSLPlayerProps) {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const progressBarRef = useRef<HTMLDivElement | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const sourceNodeRef = useRef<MediaElementAudioSourceNode | null>(null);
  const connectedVideoElRef = useRef<HTMLVideoElement | null>(null);

  const hasReleasedRef = useRef(isOfferReleased);
  const onOfferReleaseRef = useRef(onOfferRelease);
  const rafIdRef = useRef<number | null>(null);

  const [hasStarted, setHasStarted] = useState(false);
  const [useCors, setUseCors] = useState(true);
  const [hasFatalError, setHasFatalError] = useState(false);
  const [reloadToken, setReloadToken] = useState(0);

  useEffect(() => {
    hasReleasedRef.current = isOfferReleased;
  }, [isOfferReleased]);

  useEffect(() => {
    onOfferReleaseRef.current = onOfferRelease;
  }, [onOfferRelease]);

  const applyProgressTransform = useCallback((ratio: number) => {
    if (progressBarRef.current) {
      progressBarRef.current.style.transform = `scaleX(${ratio})`;
    }
  }, []);

  /**
   * Atualiza sincronizadamente a barra ease-out e verifica a liberação aos 107s.
   */
  const syncWithVideoPosition = useCallback(
    (video: HTMLVideoElement | null) => {
      if (!video) return;
      const current = Number(video.currentTime);
      const rawDuration = Number(video.duration);
      const duration =
        Number.isFinite(rawDuration) && rawDuration > 0
          ? rawDuration
          : VSL_CONFIG.videoDurationSeconds;

      const ratio = video.ended ? 1 : computeEaseOutProgressRatio(current, duration);
      applyProgressTransform(ratio);

      if (!hasReleasedRef.current && shouldReleaseOfferAtTime(current)) {
        hasReleasedRef.current = true;
        onOfferReleaseRef.current();
      }
    },
    [applyProgressTransform]
  );

  /**
   * Conecta amplificação limpa via Web Audio API com limitador anti-clipping.
   * Só conecta o elemento <video> quando o AudioContext está "running".
   */
  const ensureWebAudioBoost = useCallback(async () => {
    const video = videoRef.current;
    if (!video || !useCors) return;

    if (connectedVideoElRef.current === video && sourceNodeRef.current) {
      if (audioCtxRef.current?.state === 'suspended') {
        try {
          await audioCtxRef.current.resume();
        } catch {
          // Mantém reprodução nativa sem erro
        }
      }
      return;
    }

    const Ctor = getAudioContextCtor();
    if (!Ctor) return;

    try {
      if (!audioCtxRef.current || audioCtxRef.current.state === 'closed') {
        audioCtxRef.current = new Ctor();
      }
      const ctx = audioCtxRef.current;

      if (ctx.state === 'suspended') {
        await ctx.resume();
      }

      if (ctx.state !== 'running') {
        return;
      }

      const source = ctx.createMediaElementSource(video);
      const gainNode = ctx.createGain();
      gainNode.gain.setValueAtTime(VSL_CONFIG.audioGainMultiplier, ctx.currentTime);

      // Limitador transparente para preservar a voz sem distorção ou clipping
      const limiter = ctx.createDynamicsCompressor();
      limiter.threshold.setValueAtTime(-3, ctx.currentTime);
      limiter.knee.setValueAtTime(6, ctx.currentTime);
      limiter.ratio.setValueAtTime(12, ctx.currentTime);
      limiter.attack.setValueAtTime(0.002, ctx.currentTime);
      limiter.release.setValueAtTime(0.12, ctx.currentTime);

      source.connect(gainNode);
      gainNode.connect(limiter);
      limiter.connect(ctx.destination);

      sourceNodeRef.current = source;
      connectedVideoElRef.current = video;
    } catch {
      // Fallback seguro: áudio nativo em 100%
    }
  }, [useCors]);

  /**
   * Clique inicial no quadro preto "CLIQUE AQUI":
   * remove o quadro preto imediatamente, inicia do segundo 0 com volume 100% e áudio ativo.
   */
  const handleStartFromBlackScreen = useCallback(async () => {
    const video = videoRef.current;
    setHasStarted(true);
    unlockOfferChimeAudio();

    if (!video) return;

    try {
      if (video.currentTime > 0.05) {
        video.currentTime = 0;
      }
    } catch {
      // Ignora caso seek inicial ainda não esteja pronto
    }

    video.muted = false;
    video.defaultMuted = false;
    video.volume = 1;
    applyProgressTransform(0);

    // Inicia ativação do Web Audio API dentro do próprio gesto síncrono (essencial no iOS/Safari)
    void ensureWebAudioBoost();

    try {
      await video.play();
    } catch {
      // Fallback caso algum navegador restrito bloqueie som na primeira tentativa
      try {
        video.muted = true;
        await video.play();
      } catch {
        // Ignora
      }
    }
  }, [applyProgressTransform, ensureWebAudioBoost]);

  // Loop contínuo em 60fps apenas enquanto o vídeo está reproduzindo,
  // garantindo animação ease-out fluida sem saltos e parada exata se pausar.
  useEffect(() => {
    if (!hasStarted || hasFatalError) return;

    let active = true;

    const tick = () => {
      if (!active) return;
      const video = videoRef.current;
      if (video && !video.paused && !video.ended) {
        syncWithVideoPosition(video);
      }
      rafIdRef.current = window.requestAnimationFrame(tick);
    };

    rafIdRef.current = window.requestAnimationFrame(tick);

    return () => {
      active = false;
      if (rafIdRef.current !== null) {
        window.cancelAnimationFrame(rafIdRef.current);
        rafIdRef.current = null;
      }
    };
  }, [hasFatalError, hasStarted, syncWithVideoPosition]);

  // Encerra AudioContext ao desmontar componente
  useEffect(() => {
    return () => {
      sourceNodeRef.current = null;
      connectedVideoElRef.current = null;
      if (audioCtxRef.current && audioCtxRef.current.state !== 'closed') {
        void audioCtxRef.current.close().catch(() => {});
      }
      audioCtxRef.current = null;
    };
  }, []);

  const handleVideoError = useCallback(() => {
    if (useCors) {
      setUseCors(false);
      return;
    }
    setHasFatalError(true);
  }, [useCors]);

  const handleRetry = useCallback(() => {
    applyProgressTransform(0);
    setHasStarted(false);
    setUseCors(true);
    setHasFatalError(false);
    setReloadToken((prev) => prev + 1);
  }, [applyProgressTransform]);

  return (
    <div
      aria-label="Reprodutor do vídeo de apresentação da Ópera Formação"
      className="relative w-full rounded-2xl overflow-hidden border-2 border-[#111214] bg-black shadow-2xl shadow-zinc-900/35"
    >
      {/* Detalhe industrial fino no topo do player */}
      <div className="h-1.5 w-full hazard-stripe" aria-hidden="true" />

      <div className="relative w-full aspect-video bg-black">
        {hasFatalError && (
          <div className="relative z-30 w-full h-full flex flex-col items-center justify-center text-center p-5 sm:p-8 bg-black gap-3">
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

        {!hasFatalError && (
          <>
            <video
              key={`${reloadToken}-${useCors ? 'cors' : 'direct'}`}
              ref={videoRef}
              src={VSL_CONFIG.videoSrc}
              crossOrigin={useCors ? 'anonymous' : undefined}
              playsInline
              preload="auto"
              loop={false}
              controls={false}
              disablePictureInPicture
              disableRemotePlayback
              controlsList="nodownload nofullscreen noremoteplayback"
              onContextMenu={(e) => e.preventDefault()}
              onTimeUpdate={(e) => {
                if (hasStarted) syncWithVideoPosition(e.currentTarget);
              }}
              onSeeked={(e) => {
                if (hasStarted) syncWithVideoPosition(e.currentTarget);
              }}
              onEnded={(e) => {
                if (hasStarted) syncWithVideoPosition(e.currentTarget);
              }}
              onError={handleVideoError}
              className="w-full h-full block object-contain bg-black select-none"
            />

            {/* Quadro totalmente preto com apenas a frase centralizada "CLIQUE AQUI" antes de iniciar */}
            {!hasStarted && (
              <button
                type="button"
                onClick={() => void handleStartFromBlackScreen()}
                aria-label="Clique aqui para iniciar o vídeo"
                className="absolute inset-0 z-20 w-full h-full bg-black flex items-center justify-center cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#FACC15]"
              >
                <span className="font-display text-3xl sm:text-5xl font-extrabold tracking-widest text-white uppercase select-none">
                  CLIQUE AQUI
                </span>
              </button>
            )}

            {/* Barrinha fina e amarela com preenchimento contínuo em curva ease-out */}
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
          </>
        )}
      </div>
    </div>
  );
}
