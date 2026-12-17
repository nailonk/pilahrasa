import { ArrowUpRight, Pause, Play } from 'lucide-react';
import { useEffect, useState } from 'react';

const DEFAULT_SECONDS = 25 * 60;

export default function PomodoroTimer({ onNavigateToPomodoro }) {
  const [secondsLeft, setSecondsLeft] = useState(DEFAULT_SECONDS);
  const [isRunning, setIsRunning] = useState(false);

  useEffect(() => {
    if (!isRunning) return;

    const interval = setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          setIsRunning(false);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [isRunning]);

  const minutes = String(Math.floor(secondsLeft / 60)).padStart(2, '0');
  const seconds = String(secondsLeft % 60).padStart(2, '0');

  const radius = 34;
  const circumference = 2 * Math.PI * radius;
  const progress = (DEFAULT_SECONDS - secondsLeft) / DEFAULT_SECONDS;
  const strokeDashoffset = circumference * (1 - progress);

  return (
    <section className="h-fit rounded-[20px] border border-[#D99BA8]/75 bg-[#F5F4F2] p-4 transition-colors hover:border-[#D99BA8] sm:p-5">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between sm:gap-5">
        
        {/* Kiri: Indikator Lingkaran & Info */}
        <div className="flex items-center gap-4">
          <div className="relative flex h-[76px] w-[76px] shrink-0 items-center justify-center sm:h-[84px] sm:w-[84px]">
            <svg className="h-full w-full -rotate-90" viewBox="0 0 80 80">
              <circle
                cx="40"
                cy="40"
                r={radius}
                fill="none"
                stroke="#F4D6DC"
                strokeWidth="5"
              />
              <circle
                cx="40"
                cy="40"
                r={radius}
                fill="none"
                stroke="#788E6C"
                strokeWidth="5"
                strokeLinecap="round"
                strokeDasharray={circumference}
                strokeDashoffset={strokeDashoffset}
                className="transition-[stroke-dashoffset] duration-500 ease-out"
              />
            </svg>

            <span className="absolute text-[15px] font-bold tracking-tight text-[#2A3D34] tabular-nums sm:text-[17px]">
              {minutes}:{seconds}
            </span>
          </div>

          <div className="min-w-0">
            <h2 className="text-[16px] font-semibold leading-snug text-[#2A3D34] sm:text-[17px]">
              {isRunning ? 'Fokus berjalan' : 'Siap mulai fokus?'}
            </h2>
            <p className="mt-0.5 text-[13px] text-[#788E6C]">
              {isRunning
                ? 'Selesaikan satu tugas dulu.'
                : 'Sesi 25 menit untuk satu tugas.'}
            </p>
          </div>
        </div>

        {/* Kanan: Tombol Aksi */}
        <div className="flex shrink-0 items-center gap-2">
          <button
            type="button"
            onClick={() => setIsRunning((prev) => !prev)}
            className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-[#2A3D34] px-4 py-2.5 text-[13px] font-semibold text-[#F5F4F2] transition-colors hover:bg-[#788E6C] active:scale-[0.99] sm:flex-initial"
          >
            {isRunning ? (
              <>
                <Pause size={14} fill="currentColor" />
                <span>Jeda</span>
              </>
            ) : (
              <>
                <Play size={14} fill="currentColor" />
                <span>Mulai</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={onNavigateToPomodoro}
            className="inline-flex items-center justify-center gap-1 rounded-xl border border-[#D99BA8]/80 bg-[#F4D6DC]/55 px-3.5 py-2.5 text-[13px] font-medium text-[#2A3D34] transition-colors hover:border-[#D99BA8] hover:bg-[#F4D6DC] active:scale-[0.99]"
          >
            <span>Buka</span>
            <ArrowUpRight size={14} className="text-[#2A3D34]" />
          </button>
        </div>

      </div>
    </section>
  );
}