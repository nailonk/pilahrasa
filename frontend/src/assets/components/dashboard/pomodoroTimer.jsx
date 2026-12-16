
import { Play } from 'lucide-react';

export default function PomodoroTimer({ onNavigateToPomodoro }) {
  return (
      <section className="panel !rounded-[24px] !border-1 !border-[#edcbd9] !bg-white !p-4 shadow-[0_5px_18px_rgba(166,91,129,0.07)] sm:!p-5">

      {/* Header */}
      <div className="flex items-center justify-between gap-3">
        <span className="inline-flex items-center gap-1 rounded-full bg-[#b83270] px-3 py-1.5 text-[10px] font-bold text-white sm:text-[11px]">
          Pomodoro Timer
        </span>
      </div>

      {/* Konten Timer */}
      <div className="mt-4 flex flex-row items-center gap-3 sm:mt-6 sm:gap-7">

        {/* Lingkaran Timer */}
        <div className="relative flex h-[76px] w-[76px] shrink-0 items-center justify-center sm:h-36 sm:w-36">
          <div className="absolute inset-0 rounded-full bg-[#f3e2eb]" />
          <div className="absolute inset-[6px] rounded-full bg-white sm:inset-[8px]" />

          <div className="relative z-10 flex flex-col items-center">
            <span className="font-mono text-[14px] font-extrabold tracking-tight text-[#3d3047] sm:text-[23px]">
              25:00
            </span>
            <span className="mt-0.5 text-[9px] font-semibold text-[#a52b64] sm:mt-1 sm:text-[11px]">
              0%
            </span>
          </div>
        </div>

        {/* Informasi Sesi */}
        <div className="min-w-0 flex-1 text-left">
          

          <h2 className="text-[12px] font-bold leading-tight text-[#3d3047] sm:text-[21px]">
            Siap untuk fokus
          </h2>

          <p className="mt-1 text-[9px] leading-snug text-[#887b91] sm:mt-2 sm:text-[13px]">
            Waktunya lebih produktif!
          </p>
        </div>

        {/* Tombol Navigasi */}
        <button
          type="button"
          onClick={onNavigateToPomodoro}
          className="inline-flex shrink-0 items-center justify-center gap-1 rounded-full bg-[#b83270] px-3 py-2 text-[9px] font-bold text-white shadow-sm transition hover:bg-[#a52b64] active:scale-95 sm:min-w-[145px] sm:gap-2 sm:px-6 sm:py-3 sm:text-[12px]"
        >
          <Play size={12} fill="currentColor" />
          <span>Buka Pomodoro</span>
        </button>
      </div>

      
    </section>
  );
}
