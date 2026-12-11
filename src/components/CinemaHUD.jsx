import { Sparkles, Volume2, VolumeX } from 'lucide-react';
import { SCENES } from '../config/experience';
import { pad2, useCountdown } from '../hooks/useCountdown';

export default function CinemaHUD({
  activeChapter,
  scrollProgress,
  isLightSurface,
  audioEnabled,
  onToggleAudio,
  onJumpToChapter,
  onJumpToCapsule,
}) {
  const { days, hours, minutes, seconds, isNewYear } = useCountdown();
  const current = SCENES[activeChapter] || SCENES[0];

  const textTone = isLightSurface ? 'text-[#141210]' : 'text-[#F5F1EA]';
  const mutedTone = isLightSurface ? 'text-[#141210]/60' : 'text-[#F5F1EA]/65';
  const pillBg = isLightSurface
    ? 'bg-[#141210]/6 border-[#141210]/15 text-[#141210]'
    : 'bg-[#070709]/45 border-[#F5F1EA]/15 text-[#F5F1EA]';

  return (
    <>
      {/* Top Cinematic Header */}
      <header
        className={`pointer-events-none fixed inset-x-0 top-0 z-40 flex items-center justify-between px-6 py-5 transition-colors duration-500 md:px-10 md:py-6 ${textTone}`}
      >
        {/* Left: Brand Monogram + Live Chapter */}
        <div className="pointer-events-auto flex items-center gap-4">
          <button
            type="button"
            onClick={() => onJumpToChapter(0)}
            className="group flex items-center gap-2.5 text-left"
          >
            <span className="flex h-7 w-7 items-center justify-center rounded-full border border-[#E7C687]/60 bg-[#E7C687]/10 text-[10px] font-semibold tracking-widest text-[#E7C687] transition-transform duration-300 group-hover:scale-105">
              27
            </span>
            <div className="flex flex-col">
              <span className="font-display text-xs font-bold tracking-[0.26em] uppercase">
                ODYSSEY 2027
              </span>
              <span className={`text-[10px] tracking-[0.18em] uppercase ${mutedTone}`}>
                {current.chapter} / 06 · {current.label}
              </span>
            </div>
          </button>
        </div>

        {/* Right: Live Countdown Pill + Time Capsule Shortcut + Audio Toggle */}
        <div className="pointer-events-auto flex items-center gap-2.5">
          <button
            type="button"
            onClick={onJumpToCapsule}
            className={`hidden items-center gap-2 rounded-full border px-3.5 py-1.5 text-[11px] tracking-[0.16em] uppercase backdrop-blur-md transition-all hover:border-[#E7C687]/60 sm:flex ${pillBg}`}
          >
            <Sparkles className="h-3 w-3 text-[#E7C687]" />
            <span>Time Capsule</span>
          </button>

          <div
            className={`hidden items-center gap-2 rounded-full border px-3.5 py-1.5 text-[11px] font-medium tracking-[0.14em] backdrop-blur-md tabular-nums-strict md:flex ${pillBg}`}
          >
            <span className="h-1.5 w-1.5 rounded-full bg-[#E7C687] shadow-[0_0_8px_#E7C687]" />
            {isNewYear ? (
              <span className="text-[#E7C687]">HAPPY NEW YEAR 2027</span>
            ) : (
              <span>
                {pad2(days)}D : {pad2(hours)}H : {pad2(minutes)}M : {pad2(seconds)}S
              </span>
            )}
          </div>

          <button
            type="button"
            data-music-control="true"
            onClick={onToggleAudio}
            aria-label={audioEnabled ? 'Matikan audio sinematik' : 'Nyalakan audio sinematik'}
            className={`flex h-9 w-9 items-center justify-center rounded-full border backdrop-blur-md transition-all hover:border-[#E7C687]/70 ${pillBg}`}
          >
            {audioEnabled ? (
              <Volume2 className="h-4 w-4 text-[#E7C687]" />
            ) : (
              <VolumeX className="h-4 w-4 opacity-75" />
            )}
          </button>
        </div>
      </header>

      {/* Right Edge: Chapter Navigation Rail */}
      <nav
        aria-label="Chapter progress"
        className="fixed right-5 top-1/2 z-40 hidden -translate-y-1/2 flex-col items-end gap-3.5 md:flex"
      >
        {SCENES.map((scene, idx) => {
          const isActive = idx === activeChapter && !isLightSurface;
          return (
            <button
              key={scene.id}
              type="button"
              onClick={() => onJumpToChapter(idx)}
              className="group flex items-center gap-3 py-0.5 focus:outline-none"
            >
              <span
                className={`text-[10px] tracking-[0.2em] uppercase transition-all duration-300 ${
                  isActive
                    ? 'translate-x-0 opacity-100 text-[#E7C687]'
                    : `translate-x-1 opacity-0 group-hover:translate-x-0 group-hover:opacity-100 ${textTone}`
                }`}
              >
                {scene.chapter} · {scene.label}
              </span>
              <span
                className={`block h-[2px] rounded-full transition-all duration-300 ${
                  isActive
                    ? 'w-7 bg-[#E7C687] shadow-[0_0_10px_rgba(231,198,135,0.85)]'
                    : isLightSurface
                      ? 'w-2.5 bg-[#141210]/30 group-hover:w-5 group-hover:bg-[#141210]'
                      : 'w-2.5 bg-[#F5F1EA]/35 group-hover:w-5 group-hover:bg-[#F5F1EA]'
                }`}
              />
            </button>
          );
        })}
      </nav>

      {/* Bottom Thin Cinematic Progress Line */}
      <div className="pointer-events-none fixed inset-x-0 bottom-0 z-40 h-[2px] bg-white/10">
        <div
          className="h-full bg-gradient-to-r from-[#D49A4A] via-[#F4D99E] to-[#FFFFFF] transition-transform duration-100 origin-left"
          style={{ transform: `scaleX(${Math.max(0, Math.min(1, scrollProgress))})` }}
        />
      </div>
    </>
  );
}
