import { useEffect, useState } from 'react';
import { apiFetch } from '../../../lib/api';

const MONTH_NAMES = [
  'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
  'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember',
];

const DAY_NAMES = ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'];

const formatDateKey = (year, monthIndex, day) => {
  const m = String(monthIndex + 1).padStart(2, '0');
  const d = String(day).padStart(2, '0');
  return `${year}-${m}-${d}`;
};

const dotColor = (type, isSelected) => {
  if (isSelected) return 'bg-[#2A3D34]';
  return type === 'task' ? 'bg-[#D99BA8]' : 'bg-[#788E6C]';
};

export default function CalendarPanel({ refreshTrigger = 0 }) {
  const [currentDate, setCurrentDate] = useState(() => new Date());
  const [selectedDate, setSelectedDate] = useState(() => new Date().getDate());
  const [eventsByDate, setEventsByDate] = useState({});
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();

  useEffect(() => {
    const controller = new AbortController();

    const loadCalendarMarkers = async () => {
      setLoading(true);
      setErrorMsg('');

      try {
        const monthNumber = month + 1;
        let json = await apiFetch(
          `/dashboard/calendar?year=${encodeURIComponent(year)}&month=${encodeURIComponent(monthNumber)}`,
          { signal: controller.signal }
        );

        if (json && typeof json.json === 'function') {
          if (!json.ok) {
            throw new Error(`Request gagal (${json.status})`);
          }
          json = await json.json();
        }

        if (!controller.signal.aborted) {
          const markers = json?.data?.eventsByDate ?? json?.eventsByDate ?? {};
          setEventsByDate(markers && typeof markers === 'object' ? markers : {});
        }
      } catch (err) {
        if (err.name !== 'AbortError' && !controller.signal.aborted) {
          console.error('Gagal memuat penanda kalender dashboard:', err);
          setEventsByDate({});
          setErrorMsg('Gagal memuat tugas aktif pada kalender.');
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    };

    loadCalendarMarkers();
    return () => controller.abort();
  }, [year, month, refreshTrigger]);

  const firstDay = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  const cells = [
    ...Array.from({ length: firstDay }, () => null),
    ...Array.from({ length: daysInMonth }, (_, i) => i + 1),
  ];

  const today = new Date();
  const isCurrentMonth =
    today.getFullYear() === year && today.getMonth() === month;

  const shiftMonth = (delta) => {
    const nextDate = new Date(year, month + delta, 1);
    const nextYear = nextDate.getFullYear();
    const nextMonth = nextDate.getMonth();
    const isNextCurrentMonth =
      today.getFullYear() === nextYear && today.getMonth() === nextMonth;

    setCurrentDate(nextDate);
    setSelectedDate(isNextCurrentMonth ? today.getDate() : 1);
  };

  const getDayEvents = (day) => {
    if (!day) return [];
    const key = formatDateKey(year, month, day);
    return eventsByDate[key] || [];
  };

  const selectedEvents = selectedDate ? getDayEvents(selectedDate) : [];

  return (
    <section className="w-full rounded-[20px] border border-[#D99BA8]/75 bg-[#F5F4F2] p-5 sm:p-6">
      {/* Header */}
      <div className="mb-5 flex items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <h2 className="text-[17px] font-bold text-[#2A3D34] sm:text-[19px]">
            Kalender Saya
          </h2>
          <span className="rounded-full bg-[#F4D6DC] px-3 py-1 text-[10px] font-semibold text-[#2A3D34] sm:text-[11px]">
            {MONTH_NAMES[month]} {year}
          </span>
          {loading && (
            <span className="text-[10px] text-[#2A3D34]/65">
              Memuat...
            </span>
          )}
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => shiftMonth(-1)}
            aria-label="Bulan Sebelumnya"
            className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-[#D99BA8]/80 text-[17px] text-[#2A3D34] transition hover:bg-[#F4D6DC]/60"
          >
            ‹
          </button>
          <button
            type="button"
            onClick={() => shiftMonth(1)}
            aria-label="Bulan Berikutnya"
            className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-[#D99BA8]/80 text-[17px] text-[#2A3D34] transition hover:bg-[#F4D6DC]/60"
          >
            ›
          </button>
        </div>
      </div>

      {/* Nama Hari */}
      <div className="mb-2 grid grid-cols-7 text-center">
        {DAY_NAMES.map((day) => (
          <div
            key={day}
            className="py-2 text-[10px] font-semibold text-[#2A3D34]/65 sm:text-[11px]"
          >
            {day}
          </div>
        ))}
      </div>

      {/* Grid Tanggal */}
      <div className="grid grid-cols-7 gap-y-2 text-center">
        {cells.map((day, index) => {
          if (!day) {
            return <div key={`empty-${index}`} className="h-11 sm:h-12" />;
          }

          const isToday = isCurrentMonth && day === today.getDate();
          const isSelected = day === selectedDate;
          const dayEvents = getDayEvents(day);

          return (
            <div key={day} className="group relative flex justify-center">
              <button
                type="button"
                onClick={() => setSelectedDate(day)}
                className={`relative flex h-11 w-full max-w-[58px] cursor-pointer flex-col items-center justify-center rounded-xl text-[12px] transition-colors tabular-nums sm:h-12 sm:text-[13px] ${
                  isSelected
                    ? 'bg-[#F4D6DC] font-bold text-[#2A3D34] ring-1 ring-[#D99BA8]'
                    : 'text-[#2A3D34] hover:bg-[#F4D6DC]/45'
                } ${isToday && !isSelected ? 'border border-[#D99BA8] font-semibold' : ''}`}
              >
                <span>{day}</span>

                {dayEvents.length > 0 && (
                  <div className="mt-0.5 flex gap-0.5">
                    {dayEvents.map((ev, idx) => (
                      <span
                        key={ev.id ?? idx}
                        className={`h-1.5 w-1.5 rounded-full ${dotColor(ev.type, isSelected)}`}
                      />
                    ))}
                  </div>
                )}
              </button>

              {dayEvents.length > 0 && (
                <div className="pointer-events-none absolute bottom-full left-1/2 z-30 mb-2 hidden w-44 -translate-x-1/2 rounded-xl border border-[#D99BA8] bg-[#F5F4F2] p-2.5 text-left shadow-md group-hover:block">
                  <div className="mb-1.5 border-b border-[#D99BA8]/60 pb-1 text-[10px] font-bold text-[#2A3D34]">
                    {day} {MONTH_NAMES[month]} {year}
                  </div>
                  <ul className="space-y-1.5">
                    {dayEvents.map((ev, idx) => (
                      <li
                        key={ev.id ?? idx}
                        className="flex items-start gap-1.5 text-[10px] leading-tight text-[#2A3D34]"
                      >
                        <span
                          className={`mt-0.5 h-2 w-2 shrink-0 rounded-full ${
                            ev.type === 'task' ? 'bg-[#D99BA8]' : 'bg-[#788E6C]'
                          }`}
                        />
                        <div>
                          <p className="font-medium">{ev.title}</p>
                          {ev.time && (
                            <p className="text-[9px] text-[#2A3D34]/65">
                              Pukul {ev.time}
                            </p>
                          )}
                        </div>
                      </li>
                    ))}
                  </ul>
                  <div className="absolute -bottom-1 left-1/2 h-2 w-2 -translate-x-1/2 rotate-45 border-b border-r border-[#D99BA8] bg-[#F5F4F2]" />
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Informasi Agenda & Legenda */}
      <div className="mt-5 border-t border-[#D99BA8]/60 pt-3">
        {errorMsg ? (
          <p className="mb-3 text-center text-[10px] font-medium text-[#2A3D34]">
            {errorMsg}
          </p>
        ) : selectedEvents.length > 0 ? (
          <div className="mb-3 flex flex-wrap items-center justify-center gap-2 text-[10px] text-[#2A3D34]">
            <span className="font-semibold">Tgl {selectedDate}:</span>
            {selectedEvents.map((ev, i) => (
              <span
                key={ev.id ?? i}
                className="rounded-full bg-[#F4D6DC] px-2.5 py-1 font-medium"
              >
                {ev.title}
                {ev.time ? ` (${ev.time})` : ''}
              </span>
            ))}
          </div>
        ) : (
          <p className="mb-3 text-center text-[10px] text-[#2A3D34]/65">
            {selectedDate
              ? `Tidak ada tugas aktif pada tanggal ${selectedDate}`
              : 'Arahkan kursor atau klik tanggal untuk melihat tugas aktif'}
          </p>
        )}

        <div className="flex flex-wrap items-center justify-center gap-4 text-[10px] text-[#2A3D34]">
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-[#D99BA8]" />
            Tugas / Deadline Aktif
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-[#788E6C]" />
            Sesi Fokus / Meeting
          </span>
        </div>
      </div>
    </section>
  );
}