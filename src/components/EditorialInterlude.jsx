import { useEffect, useState } from 'react';
import { ArrowDown, Check, Download, Sparkles } from 'lucide-react';
import { INITIAL_CAPSULES, PILLARS_2027 } from '../config/experience';
import { pad2, useCountdown } from '../hooks/useCountdown';

const STORAGE_KEY = 'odyssey_2027_capsules_v1';

function downloadKeepsakeCard(capsule) {
  const canvas = document.createElement('canvas');
  canvas.width = 1200;
  canvas.height = 1500;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  // Deep obsidian luxury backdrop
  const bg = ctx.createLinearGradient(0, 0, 1200, 1500);
  bg.addColorStop(0, '#0C0C10');
  bg.addColorStop(0.55, '#131116');
  bg.addColorStop(1, '#1A140D');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 1200, 1500);

  // Warm gold radial glow
  const glow = ctx.createRadialGradient(600, 420, 40, 600, 420, 620);
  glow.addColorStop(0, 'rgba(231, 198, 135, 0.22)');
  glow.addColorStop(1, 'rgba(231, 198, 135, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, 1200, 1500);

  // Hairline architectural border
  ctx.strokeStyle = 'rgba(231, 198, 135, 0.45)';
  ctx.lineWidth = 2;
  ctx.strokeRect(56, 56, 1088, 1388);
  ctx.strokeStyle = 'rgba(231, 198, 135, 0.18)';
  ctx.strokeRect(72, 72, 1056, 1356);

  // Header
  ctx.fillStyle = '#E7C687';
  ctx.font = '600 22px Inter, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('ODYSSEY 2027 · TIME CAPSULE', 600, 170);

  ctx.fillStyle = '#F5F1EA';
  ctx.font = '700 84px Syne, sans-serif';
  ctx.fillText('2027', 600, 290);

  ctx.fillStyle = 'rgba(231, 198, 135, 0.85)';
  ctx.font = 'italic 36px Georgia, serif';
  ctx.fillText(`Pillar of ${capsule.pillar}`, 600, 360);

  // Divider
  ctx.strokeStyle = 'rgba(231, 198, 135, 0.4)';
  ctx.beginPath();
  ctx.moveTo(480, 420);
  ctx.lineTo(720, 420);
  ctx.stroke();

  // Wrapped wish text
  ctx.fillStyle = '#F8F4EC';
  ctx.font = '400 44px Georgia, serif';
  const words = `"${capsule.wish}"`.split(' ');
  const lines = [];
  let line = '';
  const maxWidth = 860;

  for (const word of words) {
    const test = line ? `${line} ${word}` : word;
    if (ctx.measureText(test).width > maxWidth && line) {
      lines.push(line);
      line = word;
    } else {
      line = test;
    }
  }
  if (line) lines.push(line);

  const lineHeight = 68;
  const startY = Math.max(540, 740 - (lines.length * lineHeight) / 2);
  lines.slice(0, 8).forEach((l, i) => {
    ctx.fillText(l, 600, startY + i * lineHeight);
  });

  // Footer Signature
  ctx.fillStyle = '#E7C687';
  ctx.font = '600 26px Inter, sans-serif';
  ctx.fillText(`— ${capsule.author.toUpperCase()}`, 600, 1260);

  ctx.fillStyle = 'rgba(245, 241, 234, 0.5)';
  ctx.font = '400 20px Inter, sans-serif';
  ctx.fillText(`SEALED ${capsule.date} · FROM TWILIGHT TO DAWN`, 600, 1320);

  const link = document.createElement('a');
  link.download = `odyssey-2027-capsule-${capsule.author.toLowerCase().replace(/\s+/g, '-') || 'wish'}.png`;
  link.href = canvas.toDataURL('image/png');
  link.click();
}

export default function EditorialInterlude({ onContinueToFinale }) {
  const { days, hours, minutes, seconds, yearProgressPct, isNewYear } = useCountdown();

  const [capsules, setCapsules] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch {
      // ignore storage access issues
    }
    return INITIAL_CAPSULES;
  });

  const [selectedPillar, setSelectedPillar] = useState('Clarity');
  const [author, setAuthor] = useState('');
  const [wish, setWish] = useState('');
  const [justSealedId, setJustSealedId] = useState(null);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(capsules));
    } catch {
      // ignore
    }
  }, [capsules]);

  const handleSubmit = (e) => {
    e.preventDefault();
    const trimmed = wish.trim();
    if (!trimmed) return;

    const newCapsule = {
      id: `capsule-${Date.now()}`,
      author: author.trim() || 'Penjelajah 2027',
      pillar: selectedPillar,
      wish: trimmed,
      date: 'DEC 2026',
    };

    setCapsules((prev) => [newCapsule, ...prev]);
    setJustSealedId(newCapsule.id);
    setAuthor('');
    setWish('');
    setTimeout(() => setJustSealedId(null), 3500);
  };

  return (
    <section
      id="editorial-interlude"
      className="relative z-30 bg-[#F5F1EA] text-[#141210] shadow-[0_-40px_120px_rgba(7,7,9,0.85)]"
    >
      {/* Top Hairline Editorial Meta Bar */}
      <div className="border-b border-[#141210]/10 px-6 py-5 md:px-14">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 text-[11px] tracking-[0.22em] text-[#6E675D] uppercase">
          <span>INTERLUDE · REFLECTION & PROMISE</span>
          <span>2026 PROGRESS — {yearProgressPct}% COMPLETE</span>
        </div>
      </div>

      <div className="mx-auto max-w-7xl px-6 py-20 md:px-14 md:py-28">
        {/* 1. Grand Live Countdown to 2027 */}
        <div className="grid gap-10 border-b border-[#141210]/12 pb-20 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-5">
            <p className="text-[11px] font-medium tracking-[0.26em] text-[#9A7130] uppercase">
              LIVE CHRONOMETER
            </p>
            <h2 className="mt-3 font-display text-4xl font-extrabold leading-[0.98] tracking-[-0.03em] text-[#141210] uppercase sm:text-5xl">
              COUNTING DOWN
              <span className="block font-serif-editorial text-4xl font-normal italic tracking-normal text-[#7B6443] lowercase sm:text-5xl">
                to the first light of 2027
              </span>
            </h2>
          </div>

          <div className="lg:col-span-7">
            {isNewYear ? (
              <div className="rounded-2xl border border-[#141210]/12 bg-white/70 p-8 text-center">
                <p className="font-display text-3xl font-extrabold tracking-tight text-[#141210] uppercase md:text-5xl">
                  HAPPY NEW YEAR 2027
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-4 gap-3 sm:gap-5">
                {[
                  { label: 'Hari', value: pad2(days) },
                  { label: 'Jam', value: pad2(hours) },
                  { label: 'Menit', value: pad2(minutes) },
                  { label: 'Detik', value: pad2(seconds) },
                ].map((unit) => (
                  <div
                    key={unit.label}
                    className="flex flex-col items-center justify-center rounded-2xl border border-[#141210]/10 bg-white/75 px-3 py-6 shadow-[0_8px_30px_rgba(20,18,16,0.04)] sm:py-8"
                  >
                    <span className="font-display text-3xl font-extrabold tracking-tight text-[#141210] tabular-nums-strict sm:text-5xl md:text-6xl">
                      {unit.value}
                    </span>
                    <span className="mt-2 text-[10px] tracking-[0.24em] text-[#6E675D] uppercase">
                      {unit.label}
                    </span>
                  </div>
                ))}
              </div>
            )}

            {/* Minimal Year Progress Bar */}
            <div className="mt-6">
              <div className="h-[3px] w-full overflow-hidden rounded-full bg-[#141210]/10">
                <div
                  className="h-full bg-gradient-to-r from-[#8E6D3B] via-[#C99E52] to-[#E7C687]"
                  style={{ width: `${yearProgressPct}%` }}
                />
              </div>
            </div>
          </div>
        </div>

        {/* 2. Four Pillars of 2027 — Editorial 4-Column Gallery (Inspired by Reference 00:11) */}
        <div className="border-b border-[#141210]/12 py-20">
          <div className="mb-12 flex flex-col justify-between gap-4 md:flex-row md:items-end">
            <div>
              <p className="text-[11px] font-medium tracking-[0.26em] text-[#9A7130] uppercase">
                FOUR CHAPTERS OF 2027
              </p>
              <h3 className="mt-2 font-display text-3xl font-extrabold tracking-[-0.025em] uppercase md:text-4xl">
                PILIH KOMPAS TAHUN BARUMU
              </h3>
            </div>
            <p className="max-w-md text-sm leading-relaxed text-[#6E675D]">
              Klik salah satu pilar di bawah ini untuk menjadikannya segel kapsul harapan 2027 Anda.
            </p>
          </div>

          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {PILLARS_2027.map((pillar) => {
              const isSelected = selectedPillar === pillar.title;
              return (
                <button
                  key={pillar.id}
                  type="button"
                  onClick={() => setSelectedPillar(pillar.title)}
                  className={`group flex flex-col overflow-hidden rounded-2xl border text-left transition-all duration-300 ${
                    isSelected
                      ? 'border-[#9A7130] bg-white shadow-[0_18px_40px_rgba(154,113,48,0.14)] -translate-y-1'
                      : 'border-[#141210]/10 bg-white/60 hover:border-[#141210]/25 hover:bg-white hover:-translate-y-1'
                  }`}
                >
                  <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#141210]">
                    <img
                      src={pillar.image}
                      alt={pillar.title}
                      className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-110"
                      loading="lazy"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#141210]/70 via-transparent to-transparent" />
                    <span className="absolute left-4 top-4 rounded-full bg-[#070709]/65 px-2.5 py-1 text-[10px] font-medium tracking-[0.22em] text-[#E7C687] backdrop-blur-sm">
                      {pillar.number}
                    </span>
                    {isSelected && (
                      <span className="absolute right-4 top-4 flex h-6 w-6 items-center justify-center rounded-full bg-[#E7C687] text-[#141210]">
                        <Check className="h-3.5 w-3.5" />
                      </span>
                    )}
                  </div>

                  <div className="flex flex-1 flex-col p-5">
                    <div className="flex items-baseline justify-between">
                      <h4 className="font-display text-xl font-bold tracking-tight text-[#141210] uppercase">
                        {pillar.title}
                      </h4>
                      <span className="font-serif-editorial text-sm italic text-[#8E6D3B]">
                        {pillar.subtitle}
                      </span>
                    </div>
                    <p className="mt-3 text-xs leading-relaxed text-[#6E675D]">
                      {pillar.description}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* 3. Interactive 2027 Time Capsule (Wish Wall + Downloadable Keepsake Card) */}
        <div id="time-capsule" className="pt-20">
          <div className="grid gap-12 lg:grid-cols-12">
            {/* Composer Form */}
            <div className="lg:col-span-5">
              <p className="text-[11px] font-medium tracking-[0.26em] text-[#9A7130] uppercase">
                2027 TIME CAPSULE
              </p>
              <h3 className="mt-2 font-display text-3xl font-extrabold tracking-[-0.025em] uppercase">
                SEGEL HARAPAN 2027
              </h3>
              <p className="mt-3 text-sm leading-relaxed text-[#6E675D]">
                Tuliskan satu resolusi, doa, atau niat terbaikmu untuk 2027. Kamu juga bisa
                mengunduhnya sebagai kartu kenangan (*Keepsake Card*).
              </p>

              <form
                onSubmit={handleSubmit}
                className="mt-7 space-y-4 rounded-2xl border border-[#141210]/10 bg-white p-6 shadow-[0_12px_36px_rgba(20,18,16,0.05)]"
              >
                <div>
                  <label
                    htmlFor="capsule-author"
                    className="block text-[10px] font-semibold tracking-[0.2em] text-[#6E675D] uppercase"
                  >
                    Nama (Opsional)
                  </label>
                  <input
                    id="capsule-author"
                    type="text"
                    maxLength={40}
                    value={author}
                    onChange={(e) => setAuthor(e.target.value)}
                    placeholder="Misal: Budi Santoso"
                    className="mt-1.5 w-full rounded-xl border border-[#141210]/15 bg-[#FAF8F4] px-4 py-2.5 text-sm text-[#141210] placeholder:text-[#6E675D]/50 focus:border-[#9A7130] focus:outline-none"
                  />
                </div>

                <div>
                  <span className="block text-[10px] font-semibold tracking-[0.2em] text-[#6E675D] uppercase">
                    Segel Pilar 2027
                  </span>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {PILLARS_2027.map((p) => (
                      <button
                        key={p.id}
                        type="button"
                        onClick={() => setSelectedPillar(p.title)}
                        className={`rounded-full px-3.5 py-1.5 text-[11px] font-medium tracking-[0.12em] uppercase transition-all ${
                          selectedPillar === p.title
                            ? 'bg-[#141210] text-[#E7C687]'
                            : 'bg-[#141210]/6 text-[#6E675D] hover:bg-[#141210]/12'
                        }`}
                      >
                        {p.title}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="capsule-wish"
                    className="block text-[10px] font-semibold tracking-[0.2em] text-[#6E675D] uppercase"
                  >
                    Harapan / Resolusi 2027
                  </label>
                  <textarea
                    id="capsule-wish"
                    rows={3}
                    maxLength={220}
                    required
                    value={wish}
                    onChange={(e) => setWish(e.target.value)}
                    placeholder="Di tahun 2027, saya ingin..."
                    className="mt-1.5 w-full resize-none rounded-xl border border-[#141210]/15 bg-[#FAF8F4] px-4 py-3 text-sm text-[#141210] placeholder:text-[#6E675D]/50 focus:border-[#9A7130] focus:outline-none"
                  />
                </div>

                <button
                  type="submit"
                  className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#141210] px-6 py-3.5 text-xs font-semibold tracking-[0.2em] text-[#F5F1EA] uppercase transition-all hover:bg-[#2A251F]"
                >
                  <Sparkles className="h-4 w-4 text-[#E7C687]" />
                  <span>Segel ke Dinding 2027</span>
                </button>
              </form>
            </div>

            {/* Curated Keepsake Wall */}
            <div className="lg:col-span-7">
              <div className="mb-4 flex items-center justify-between">
                <span className="text-[11px] font-semibold tracking-[0.22em] text-[#6E675D] uppercase">
                  KEEPSAKE WALL ({capsules.length})
                </span>
                <span className="text-xs text-[#6E675D]">Tersimpan otomatis di browser Anda</span>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                {capsules.map((cap) => {
                  const isNew = cap.id === justSealedId;
                  return (
                    <article
                      key={cap.id}
                      className={`flex flex-col justify-between rounded-2xl border p-6 transition-all duration-500 ${
                        isNew
                          ? 'border-[#9A7130] bg-[#FFFDF8] shadow-[0_14px_38px_rgba(154,113,48,0.18)]'
                          : 'border-[#141210]/10 bg-white/75 hover:bg-white'
                      }`}
                    >
                      <div>
                        <div className="flex items-center justify-between gap-2">
                          <span className="rounded-full bg-[#9A7130]/12 px-3 py-1 text-[10px] font-semibold tracking-[0.18em] text-[#8E6D3B] uppercase">
                            {cap.pillar}
                          </span>
                          <span className="text-[10px] tracking-[0.16em] text-[#6E675D]">
                            {cap.date}
                          </span>
                        </div>
                        <p className="mt-4 font-serif-editorial text-xl leading-snug text-[#141210]">
                          “{cap.wish}”
                        </p>
                      </div>

                      <div className="mt-6 flex items-center justify-between border-t border-[#141210]/8 pt-4">
                        <span className="text-xs font-medium tracking-[0.1em] text-[#141210]/80 uppercase">
                          — {cap.author}
                        </span>
                        <button
                          type="button"
                          onClick={() => downloadKeepsakeCard(cap)}
                          title="Unduh Kartu Kenangan PNG"
                          className="inline-flex items-center gap-1.5 rounded-full border border-[#141210]/15 px-3 py-1 text-[10px] font-medium tracking-[0.14em] text-[#141210]/80 uppercase transition-colors hover:border-[#141210] hover:bg-[#141210] hover:text-[#F5F1EA]"
                        >
                          <Download className="h-3 w-3" />
                          <span>Kartu PNG</span>
                        </button>
                      </div>
                    </article>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Seamless Prompt Back Into Act II Fireworks */}
          <div className="mt-20 flex flex-col items-center border-t border-[#141210]/10 pt-14 text-center">
            <p className="text-[11px] tracking-[0.26em] text-[#6E675D] uppercase">
              ACT II · MIDNIGHT IGNITION
            </p>
            <button
              type="button"
              onClick={onContinueToFinale}
              className="group mt-4 inline-flex items-center gap-3 font-display text-lg font-bold tracking-[0.14em] text-[#141210] uppercase transition-colors hover:text-[#9A7130]"
            >
              <span>Lanjut ke Kembang Api & Fajar 2027</span>
              <span className="flex h-9 w-9 items-center justify-center rounded-full border border-[#141210]/20 transition-transform group-hover:translate-y-1 group-hover:border-[#9A7130]">
                <ArrowDown className="h-4 w-4" />
              </span>
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
