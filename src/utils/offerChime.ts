let sharedAudioCtx: AudioContext | null = null;

function getAudioContextConstructor(): typeof AudioContext | null {
  if (typeof window === 'undefined') return null;
  const win = window as Window & {webkitAudioContext?: typeof AudioContext};
  return window.AudioContext ?? win.webkitAudioContext ?? null;
}

function getOrCreateAudioContext(): AudioContext | null {
  const Ctor = getAudioContextConstructor();
  if (!Ctor) return null;

  if (!sharedAudioCtx || sharedAudioCtx.state === 'closed') {
    sharedAudioCtx = new Ctor();
  }
  return sharedAudioCtx;
}

/**
 * Desbloqueia o AudioContext dentro do clique inicial ("CLIQUE AQUI")
 * para garantir que o som "plim" funcione no iOS, Android e desktop.
 */
export function unlockOfferChimeAudio(): void {
  try {
    const ctx = getOrCreateAudioContext();
    if (!ctx) return;

    if (ctx.state === 'suspended') {
      void ctx.resume();
    }

    const buffer = ctx.createBuffer(1, 1, 22050);
    const source = ctx.createBufferSource();
    source.buffer = buffer;
    source.connect(ctx.destination);
    source.start(0);
  } catch {
    // Ignora caso o navegador restrinja Web Audio
  }
}

/**
 * Reproduz um som curto, limpo e agradável estilo "plim" quando a oferta aparece.
 */
export function playOfferPlimSound(): void {
  try {
    const ctx = getOrCreateAudioContext();
    if (!ctx) return;

    const triggerChime = () => {
      const now = ctx.currentTime;

      const scheduleTone = (
        freq: number,
        startOffset: number,
        duration: number,
        peakGain: number
      ) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();

        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, now + startOffset);

        gain.gain.setValueAtTime(0.0001, now + startOffset);
        gain.gain.linearRampToValueAtTime(peakGain, now + startOffset + 0.012);
        gain.gain.exponentialRampToValueAtTime(
          0.0001,
          now + startOffset + duration
        );

        osc.connect(gain);
        gain.connect(ctx.destination);

        osc.start(now + startOffset);
        osc.stop(now + startOffset + duration + 0.02);
      };

      // "Plim" cristalino de duas notas rápidas (Dó6 -> Sol6 + harmônico sutil)
      scheduleTone(1046.5, 0, 0.24, 0.22);
      scheduleTone(1567.98, 0.065, 0.38, 0.26);
      scheduleTone(3135.96, 0.065, 0.22, 0.06);
    };

    if (ctx.state === 'suspended') {
      void ctx.resume().then(triggerChime).catch(() => {});
    } else {
      triggerChime();
    }
  } catch {
    // Falha silenciosa caso áudio não esteja disponível
  }
}
