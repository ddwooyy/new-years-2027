import { ArrowDown, Music, Pause, PenLine, RotateCcw, Sparkles } from 'lucide-react';

const ALIGN_CLASSES = {
  center: 'items-center justify-center text-center',
  'bottom-left': 'items-end justify-start text-left pb-20 md:pb-24',
  'top-right': 'items-start justify-end text-right pt-28 md:pt-32',
  'center-right': 'items-center justify-end text-right',
};

export default function StoryBeat({
  scene,
  isHero = false,
  isFinale = false,
  isMusicPlaying = false,
  onToggleMusic,
  onLaunchFireworks,
  onJumpToCapsule,
  onReplay,
}) {
  const alignClass = ALIGN_CLASSES[scene.align] || ALIGN_CLASSES.center;

  return (
    <section
      id={`chapter-${scene.id}`}
      data-scene-id={scene.id}
      className={`story-beat relative z-20 flex min-h-[115vh] w-full px-7 md:px-16 ${alignClass}`}
    >
      <div
        className={`story-beat-inner max-w-2xl will-change-transform ${
          scene.align === 'center' ? 'mx-auto flex flex-col items-center' : ''
        }`}
      >
        <p className="mb-3 text-[11px] font-medium tracking-[0.3em] text-[#E7C687] uppercase cinema-text-shadow">
          {scene.eyebrow}
        </p>

        <h2 className="font-display text-4xl font-extrabold leading-[0.95] tracking-[-0.03em] text-[#FBF8F3] uppercase cinema-text-shadow sm:text-6xl md:text-7xl lg:text-[5.25rem]">
          {scene.headline.map((line, i) => (
            <span key={i} className="block">
              {line}
            </span>
          ))}
        </h2>

        <p
          className={`mt-5 max-w-md text-sm leading-relaxed text-[#F5F1EA]/85 cinema-text-shadow md:text-base ${
            scene.align === 'center'
              ? 'mx-auto'
              : scene.align.includes('right')
                ? 'ml-auto'
                : ''
          }`}
        >
          {scene.subtitle}
        </p>

        <div
          className={`mt-5 flex items-center gap-3 text-[10px] tracking-[0.24em] text-[#F5F1EA]/65 uppercase ${
            scene.align === 'center'
              ? 'justify-center'
              : scene.align.includes('right')
                ? 'justify-end'
                : 'justify-start'
          }`}
        >
          <span className="h-[1px] w-7 bg-[#E7C687]/60" />
          <span>{scene.meta}</span>
        </div>

        {/* Hero Music CTA + Scroll Cue */}
        {isHero && (
          <div className="mt-10 flex flex-col items-center gap-7 text-[#F5F1EA]/85">
            <button
              type="button"
              data-music-control="true"
              onClick={onToggleMusic}
              className={`group inline-flex items-center gap-2.5 rounded-full border px-5 py-2.5 text-[11px] font-semibold tracking-[0.18em] uppercase backdrop-blur-md transition-all ${
                isMusicPlaying
                  ? 'border-[#E7C687]/70 bg-[#E7C687]/20 text-[#F7E0AE] shadow-[0_0_24px_rgba(231,198,135,0.28)]'
                  : 'border-[#F5F1EA]/30 bg-[#070709]/45 text-[#F5F1EA] hover:border-[#E7C687] hover:bg-[#E7C687]/15 hover:text-[#E7C687]'
              }`}
            >
              {isMusicPlaying ? (
                <Pause className="h-3.5 w-3.5 text-[#E7C687]" />
              ) : (
                <Music className="h-3.5 w-3.5 text-[#E7C687] transition-transform group-hover:scale-110" />
              )}
              <span>
                {isMusicPlaying
                  ? 'Sedang Memutar · Dancing Queen'
                  : 'Putar Musik · Dancing Queen'}
              </span>
            </button>

            <div className="flex flex-col items-center gap-2.5 text-[#F5F1EA]/80">
              <span className="text-[10px] tracking-[0.28em] uppercase">Scroll to Begin</span>
              <div className="animate-scroll-cue flex h-10 w-6 items-start justify-center rounded-full border border-[#F5F1EA]/35 p-1.5 backdrop-blur-sm">
                <ArrowDown className="h-3 w-3 text-[#E7C687]" />
              </div>
            </div>
          </div>
        )}

        {/* Finale Interactive Actions */}
        {isFinale && (
          <div className="pointer-events-auto mt-9 flex flex-wrap items-center justify-center gap-3.5">
            <button
              type="button"
              onClick={onLaunchFireworks}
              className="group inline-flex items-center gap-2.5 rounded-full bg-[#E7C687] px-6 py-3.5 text-xs font-semibold tracking-[0.18em] text-[#141210] uppercase shadow-[0_0_32px_rgba(231,198,135,0.45)] transition-all hover:scale-[1.03] hover:bg-[#F3D9A6]"
            >
              <Sparkles className="h-4 w-4 transition-transform group-hover:rotate-12" />
              <span>Nyalakan Kembang Api</span>
            </button>

            <button
              type="button"
              onClick={onJumpToCapsule}
              className="inline-flex items-center gap-2 rounded-full border border-[#F5F1EA]/30 bg-[#070709]/50 px-5 py-3.5 text-xs font-medium tracking-[0.16em] text-[#F5F1EA] uppercase backdrop-blur-md transition-all hover:border-[#E7C687]/80 hover:text-[#E7C687]"
            >
              <PenLine className="h-3.5 w-3.5" />
              <span>Tulis Harapan 2027</span>
            </button>

            <button
              type="button"
              onClick={onReplay}
              className="inline-flex items-center gap-2 rounded-full border border-[#F5F1EA]/20 bg-[#070709]/35 px-5 py-3.5 text-xs font-medium tracking-[0.16em] text-[#F5F1EA]/80 uppercase backdrop-blur-md transition-all hover:border-[#F5F1EA]/50 hover:text-[#F5F1EA]"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Ulangi Perjalanan</span>
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
