import { useEffect, useState } from 'react';
import {
  Play,
  Pause,
  RotateCcw,
  SkipBack,
  SkipForward,
  Repeat,
  Sparkles,
} from 'lucide-react';

const presets = [
  {
    label: 'Fokus',
    sessionTitle: 'Sesi Kerja Fokus',
    description: 'Kerjakan satu tugas utama tanpa gangguan',
    minutes: 25,
    gradient: 'from-[#f49ac2] via-[#e29be8] to-[#b59cf2]',
    glow: 'bg-[#efa0c5]/40',
    barColor: 'from-[#e582b2] to-[#b697e6]',
    badgeClass: 'bg-[#ffe6f1] text-[#c95b93]',
  },
  {
    label: 'Pendek',
    sessionTitle: 'Istirahat Singkat',
    description: 'Regangkan badan atau minum air sebentar',
    minutes: 5,
    gradient: 'from-[#8fd4b6] via-[#a9d2f0] to-[#c9b2e9]',
    glow: 'bg-[#8fd4b6]/40',
    barColor: 'from-[#6ec29c] to-[#9ab8e8]',
    badgeClass: 'bg-[#e7f7ef] text-[#3f8f6b]',
  },
  {
    label: 'Panjang',
    sessionTitle: 'Istirahat Panjang',
    description: 'Jeda lebih lama untuk memulihkan energi',
    minutes: 15,
    gradient: 'from-[#ffd194] via-[#f7a8b8] to-[#c9b2e9]',
    glow: 'bg-[#f7a8b8]/40',
    barColor: 'from-[#f29cb5] to-[#c9b2e9]',
    badgeClass: 'bg-[#fff2e2] text-[#b56b38]',
  },
];

export default function PomodoroTimer() {
  const [activeIndex, setActiveIndex] = useState(0);
  const [minutes, setMinutes] = useState(presets[0].minutes);
  const [seconds, setSeconds] = useState(0);
  const [running, setRunning] = useState(false);
  const [autoRepeat, setAutoRepeat] = useState(false);
  const [playPop, setPlayPop] = useState(false);
  const [hoverSeekPct, setHoverSeekPct] = useState(null);

  const currentPreset = presets[activeIndex];
  const initialTotalSeconds = currentPreset.minutes * 60;
  const remainingSeconds = minutes * 60 + seconds;
  const elapsedSeconds = Math.max(0, initialTotalSeconds - remainingSeconds);
  const progressPercent = Math.min(
    100,
    Math.max(0, (elapsedSeconds / initialTotalSeconds) * 100)
  );

  useEffect(() => {
    if (!running) return;

    const timer = setInterval(() => {
      setSeconds((current) => {
        if (current > 0) return current - 1;
        if (minutes > 0) {
          setMinutes((value) => value - 1);
          return 59;
        }

        if (autoRepeat) {
          setMinutes(currentPreset.minutes);
          setSeconds(0);
          return 0;
        }

        setRunning(false);
        return 0;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [running, minutes, autoRepeat, currentPreset.minutes]);

  const choosePreset = (index, shouldAutoPlay = false) => {
    setActiveIndex(index);
    setMinutes(presets[index].minutes);
    setSeconds(0);
    setRunning(shouldAutoPlay);
  };

  const handleTogglePlay = () => {
    setPlayPop(true);
    setTimeout(() => setPlayPop(false), 220);
    setRunning((prev) => !prev);
  };

  const handlePrev = () => {
    const prevIndex = (activeIndex - 1 + presets.length) % presets.length;
    choosePreset(prevIndex, running);
  };

  const handleNext = () => {
    const nextIndex = (activeIndex + 1) % presets.length;
    choosePreset(nextIndex, running);
  };

  const reset = () => {
    setRunning(false);
    setMinutes(currentPreset.minutes);
    setSeconds(0);
  };

  const applyProgressRatio = (ratio) => {
    const clamped = Math.min(1, Math.max(0, ratio));
    const newElapsed = Math.round(clamped * initialTotalSeconds);
    const newRemaining = Math.max(0, initialTotalSeconds - newElapsed);

    setMinutes(Math.floor(newRemaining / 60));
    setSeconds(newRemaining % 60);
  };

  const handleSeek = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const clickX = Math.min(Math.max(0, e.clientX - rect.left), rect.width);
    applyProgressRatio(rect.width ? clickX / rect.width : 0);
  };

  const handleSeekMouseMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const posX = Math.min(Math.max(0, e.clientX - rect.left), rect.width);
    const pct = rect.width ? Math.round((posX / rect.width) * 100) : 0;
    setHoverSeekPct(pct);
  };

  const handleSliderKeyDown = (e) => {
    const step = 0.05;
    const currentRatio = initialTotalSeconds ? elapsedSeconds / initialTotalSeconds : 0;
    if (e.key === 'ArrowRight' || e.key === 'ArrowUp') {
      e.preventDefault();
      applyProgressRatio(currentRatio + step);
    } else if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') {
      e.preventDefault();
      applyProgressRatio(currentRatio - step);
    }
  };

  const formatTime = (totalSec) => {
    const m = Math.floor(totalSec / 60);
    const s = totalSec % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  return (
    <section className="panel pomodoro-panel relative overflow-hidden rounded-2xl border border-white/80 bg-gradient-to-br from-[#fff9fc] via-white to-[#f9f4fd] p-5 shadow-[0_14px_34px_rgba(61,48,71,0.07)] transition-colors duration-500">
      {/* Glow ambient lembut di latar belakang */}
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute -right-12 -top-12 h-40 w-40 rounded-full blur-2xl transition-all duration-700 ${currentPreset.glow} ${
          running ? 'scale-110 opacity-90' : 'scale-95 opacity-60'
        }`}
      />

      {/* Baris Atas: Identitas + Badge Mode & Status */}
      <div className="relative z-10 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-widest text-[#887b91]">
            <Sparkles size={11} className="text-[#e57eb1]" />
            Pomodoro Timer
          </span>
          <span
            className={`rounded-full px-2 py-0.5 text-[9px] font-bold transition-colors duration-300 ${currentPreset.badgeClass}`}
          >
            {currentPreset.label} • {currentPreset.minutes}m
          </span>
        </div>

        <span
          className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[9px] font-semibold ring-1 ring-white transition ${
            running
              ? 'bg-[#ffe6f1] text-[#c95b93] shadow-2xs'
              : 'bg-[#f4eaf1]/90 text-[#887b91]'
          }`}
        >
          <span
            className={`h-1.5 w-1.5 rounded-full ${
              running ? 'animate-ping bg-[#e57eb1]' : 'bg-[#b7a9c2]'
            }`}
          />
          {running ? 'Sedang Berjalan' : 'Siap'}
        </span>
      </div>

      {/* Lingkaran Piringan Berputar + Info Sesi & Angka Timer */}
      <div className="relative z-10 mt-4 flex items-center gap-4">
        <div className="relative flex h-16 w-16 shrink-0 items-center justify-center">
          <div
            aria-hidden="true"
            className={`absolute inset-0 rounded-full bg-gradient-to-br ${currentPreset.gradient} opacity-50 blur-md transition-all duration-500 ${
              running ? 'scale-110 opacity-80' : 'scale-95 opacity-35'
            }`}
          />

          <div
            className={`relative flex h-16 w-16 items-center justify-center rounded-full bg-gradient-to-br ${currentPreset.gradient} p-1 text-white shadow-md transition-transform duration-300 ${
              running ? 'animate-spin' : ''
            }`}
            style={{ animationDuration: '7s' }}
          >
            <div className="flex h-full w-full items-center justify-center rounded-full border border-dashed border-white/65">
              <div className="flex h-9 w-9 flex-col items-center justify-center rounded-full bg-white/25 backdrop-blur-[2px]">
                <span className="text-[10px] font-extrabold leading-none text-white">
                  {Math.round(progressPercent)}%
                </span>
              </div>
            </div>
          </div>
        </div>

        <div className="min-w-0 flex-1">
          <h2 className="truncate text-sm font-extrabold text-[#3d3047]">
            {currentPreset.sessionTitle}
          </h2>
          <p className="truncate text-[11px] font-medium text-[#887b91]">
            {currentPreset.description}
          </p>

          <div className="mt-1.5 flex items-baseline justify-between gap-2">
            <span className="font-mono text-2xl font-extrabold tracking-tight text-[#3d3047] tabular-nums">
              {String(minutes).padStart(2, '0')}:{String(seconds).padStart(2, '0')}
            </span>
            <span className="text-[10px] font-semibold text-[#9c8fa6]">
              {running ? 'Tetap fokus...' : 'Tekan Putar'}
            </span>
          </div>
        </div>
      </div>

      {/* Progress Bar Interaktif dengan Tooltip Posisi */}
      <div className="relative z-10 mt-4">
        <div
          onClick={handleSeek}
          onMouseMove={handleSeekMouseMove}
          onMouseLeave={() => setHoverSeekPct(null)}
          onKeyDown={handleSliderKeyDown}
          role="slider"
          aria-label="Progress sesi"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={Math.round(progressPercent)}
          tabIndex={0}
          title="Klik atau gunakan panah kiri/kanan untuk menggeser waktu"
          className="group relative flex h-4 cursor-pointer items-center focus:outline-none"
        >
          {hoverSeekPct !== null && (
            <span
              style={{ left: `calc(${hoverSeekPct}% - 14px)` }}
              className="pointer-events-none absolute -top-5 rounded-md bg-[#3d3047] px-1.5 py-0.5 font-mono text-[9px] font-semibold text-white shadow-sm"
            >
              {hoverSeekPct}%
            </span>
          )}

          <div className="h-2 w-full overflow-hidden rounded-full bg-[#f2e6f0] shadow-inner">
            <div
              className={`h-full rounded-full bg-gradient-to-r ${currentPreset.barColor} transition-all duration-300`}
              style={{ width: `${progressPercent}%` }}
            />
          </div>

          <div
            style={{ left: `calc(${progressPercent}% - 6px)` }}
            className="pointer-events-none absolute h-3 w-3 rounded-full border-2 border-white bg-[#3d3047] opacity-90 shadow transition-transform duration-150 group-hover:scale-125 group-focus-visible:scale-125"
          />
        </div>

        <div className="mt-0.5 flex justify-between font-mono text-[9px] font-medium text-[#887b91] tabular-nums">
          <span>Terlewati {formatTime(elapsedSeconds)}</span>
          <span>Sisa -{formatTime(remainingSeconds)}</span>
        </div>
      </div>

      {/* Baris Kontrol */}
      <div className="relative z-10 mt-3 flex items-center justify-center gap-3.5">
        <button
          type="button"
          onClick={reset}
          title="Reset ke Awal"
          aria-label="Reset timer ke awal"
          className="rounded-full p-2 text-[#887b91] transition hover:bg-[#f4eaf1] hover:text-[#3d3047] active:scale-90"
        >
          <RotateCcw size={14} />
        </button>

        <button
          type="button"
          onClick={handlePrev}
          title="Mode Sebelumnya"
          aria-label="Mode sebelumnya"
          className="rounded-full p-1.5 text-[#3d3047] transition hover:scale-110 hover:bg-[#fdf2f8] hover:text-[#d96ba3] active:scale-95"
        >
          <SkipBack size={18} fill="currentColor" />
        </button>

        <button
          type="button"
          onClick={handleTogglePlay}
          aria-label={running ? 'Jeda timer' : 'Mulai timer'}
          style={{
            transform: playPop ? 'scale(1.12)' : undefined,
            transition: 'transform 220ms cubic-bezier(0.34, 1.56, 0.64, 1), background-color 200ms ease',
          }}
          className="flex h-12 w-12 items-center justify-center rounded-full bg-gradient-to-br from-[#3d3047] to-[#5a4569] text-white shadow-lg shadow-[#3d3047]/20 hover:scale-105 hover:from-[#e27ab0] hover:to-[#b692e8] active:scale-95"
        >
          {running ? (
            <Pause size={18} fill="currentColor" />
          ) : (
            <Play size={18} fill="currentColor" className="ml-0.5" />
          )}
        </button>

        <button
          type="button"
          onClick={handleNext}
          title="Mode Berikutnya"
          aria-label="Mode berikutnya"
          className="rounded-full p-1.5 text-[#3d3047] transition hover:scale-110 hover:bg-[#fdf2f8] hover:text-[#d96ba3] active:scale-95"
        >
          <SkipForward size={18} fill="currentColor" />
        </button>

        <button
          type="button"
          onClick={() => setAutoRepeat((prev) => !prev)}
          title={autoRepeat ? 'Ulangi Otomatis: Aktif' : 'Ulangi Otomatis Saat Selesai'}
          aria-pressed={autoRepeat}
          aria-label="Ulangi otomatis saat selesai"
          className={`rounded-full p-2 transition active:scale-90 ${
            autoRepeat
              ? 'bg-[#ffe6f1] text-[#d96ba3] ring-1 ring-[#efa0c5]'
              : 'text-[#9b8fa3] hover:bg-[#f4eaf1] hover:text-[#3d3047]'
          }`}
        >
          <Repeat size={13} />
        </button>
      </div>
    </section>
  );
}