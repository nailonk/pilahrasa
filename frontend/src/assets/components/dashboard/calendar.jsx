
import { useState } from 'react';

export default function CalendarPanel() {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState(new Date().getDate());

  // Data agenda/deadline per tanggal
  const events = {
    5: [{ title: 'Review Mingguan', time: '09:00', color: 'bg-[#efa0c5]' }],
    12: [
      { title: 'Presentasi Proyek', time: '10:30', color: 'bg-[#c9b2e9]' },
      { title: 'Deadline Laporan', time: '17:00', color: 'bg-[#efa0c5]' }
    ],
    15: [{ title: 'Deadline Tugas Akhir', time: '23:59', color: 'bg-[#efa0c5]' }],
    22: [{ title: 'Sesi Fokus', time: '14:00', color: 'bg-[#c9b2e9]' }],
  };

  const monthNames = [
    'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
    'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'
  ];

  const dayNames = ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'];

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();

  const firstDayOfMonth = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  const handlePrevMonth = () => {
    setCurrentDate(new Date(year, month - 1, 1));
    setSelectedDate(null);
  };

  const handleNextMonth = () => {
    setCurrentDate(new Date(year, month + 1, 1));
    setSelectedDate(null);
  };

  const calendarCells = [];

  for (let i = 0; i < firstDayOfMonth; i++) {
    calendarCells.push(null);
  }

  for (let day = 1; day <= daysInMonth; day++) {
    calendarCells.push(day);
  }

  const today = new Date();
  const isCurrentMonth =
    today.getFullYear() === year && today.getMonth() === month;

  return (
    <section className="w-full rounded-[24px] border border-[#f3c4d9] bg-white p-5 shadow-[0_3px_0_rgba(184,50,112,0.10)] sm:p-6">

      {/* Header Kalender */}
      <div className="mb-5 flex items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <h2 className="text-[17px] font-bold text-[#3d3047] sm:text-[19px]">
            Kalender Saya
          </h2>

          <span className="rounded-full bg-[#fce7f0] px-3 py-1 text-[10px] font-semibold text-[#a52b64] sm:text-[11px]">
            {monthNames[month]} {year}
          </span>
        </div>

        {/* Navigasi Bulan */}
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={handlePrevMonth}
            className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#f3d6e3] text-[17px] text-[#76566a] transition hover:bg-[#fce7f0]"
            title="Bulan Sebelumnya"
          >
            ‹
          </button>

          <button
            type="button"
            onClick={handleNextMonth}
            className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#f3d6e3] text-[17px] text-[#76566a] transition hover:bg-[#fce7f0]"
            title="Bulan Berikutnya"
          >
            ›
          </button>
        </div>
      </div>

      {/* Nama Hari */}
      <div className="mb-2 grid grid-cols-7 text-center">
        {dayNames.map((day) => (
          <div
            key={day}
            className="py-2 text-[10px] font-semibold text-[#887b91] sm:text-[11px]"
          >
            {day}
          </div>
        ))}
      </div>

      {/* Grid Tanggal */}
      <div className="grid grid-cols-7 gap-y-2 text-center">
        {calendarCells.map((day, index) => {
          if (!day) {
            return <div key={`empty-${index}`} className="h-12 sm:h-14" />;
          }

          const isToday = isCurrentMonth && day === today.getDate();
          const isSelected = day === selectedDate;
          const dayEvents = events[day] || [];
          const hasEvents = dayEvents.length > 0;

          return (
            <div key={day} className="group relative flex justify-center">
              <button
                type="button"
                onClick={() => setSelectedDate(day)}
                className={`
                  relative flex h-11 w-full max-w-[58px] flex-col
                  items-center justify-center rounded-xl
                  text-[12px] transition-colors sm:h-12 sm:text-[13px]
                  ${
                    isSelected
                      ? 'bg-[#b83270] font-semibold text-white'
                      : 'text-[#3d3047] hover:bg-[#fce7f0]'
                  }
                  ${
                    isToday && !isSelected
                      ? 'border border-[#efa0c5] font-semibold'
                      : ''
                  }
                `}
              >
                <span>{day}</span>

                {/* Titik Indikator Jadwal */}
                {hasEvents && (
                  <div className="mt-0.5 flex gap-0.5">
                    {dayEvents.map((ev, idx) => (
                      <span
                        key={idx}
                        className={`h-1 w-1 rounded-full ${
                          isSelected ? 'bg-white' : ev.color
                        }`}
                      />
                    ))}
                  </div>
                )}
              </button>

              {/* Popup Agenda Saat Hover */}
              {hasEvents && (
                <div className="pointer-events-none absolute bottom-full left-1/2 z-30 mb-2 hidden w-44 -translate-x-1/2 rounded-xl border border-[#f4eaf1] bg-white p-2.5 text-left shadow-lg group-hover:block">
                  <div className="mb-1.5 border-b border-[#f4eaf1] pb-1 text-[10px] font-bold text-[#3d3047]">
                    {day} {monthNames[month]} {year}
                  </div>

                  <ul className="space-y-1.5">
                    {dayEvents.map((ev, idx) => (
                      <li
                        key={idx}
                        className="flex items-start gap-1.5 text-[10px] leading-tight text-[#3d3047]"
                      >
                        <span
                          className={`mt-0.5 h-2 w-2 shrink-0 rounded-full ${ev.color}`}
                        />

                        <div>
                          <p className="font-medium">{ev.title}</p>
                          {ev.time && (
                            <p className="text-[9px] text-[#887b91]">
                              Pukul {ev.time}
                            </p>
                          )}
                        </div>
                      </li>
                    ))}
                  </ul>

                  <div className="absolute -bottom-1 left-1/2 h-2 w-2 -translate-x-1/2 rotate-45 border-b border-r border-[#f4eaf1] bg-white" />
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Informasi Agenda */}
      <div className="mt-5 border-t border-[#f4eaf1] pt-3">
        {selectedDate && events[selectedDate] ? (
          <div className="mb-3 flex flex-wrap items-center justify-center gap-2 text-[10px] text-[#3d3047]">
            <span className="font-semibold">
              Tgl {selectedDate}:
            </span>

            {events[selectedDate].map((ev, i) => (
              <span
                key={i}
                className="rounded-full bg-[#fce7f0] px-2.5 py-1"
              >
                {ev.title}
              </span>
            ))}
          </div>
        ) : (
          <p className="mb-3 text-center text-[10px] text-[#887b91]">
            {selectedDate
              ? `Tidak ada jadwal pada tanggal ${selectedDate}`
              : 'Arahkan kursor atau klik tanggal untuk melihat jadwal'}
          </p>
        )}

        {/* Legenda */}
        <div className="flex flex-wrap items-center justify-center gap-4 text-[9px] text-[#887b91]">
          <span className="inline-flex items-center gap-1.5">
            <i className="h-2 w-2 rounded-full bg-[#efa0c5]" />
            Tugas / Deadline
          </span>

          <span className="inline-flex items-center gap-1.5">
            <i className="h-2 w-2 rounded-full bg-[#c9b2e9]" />
            Sesi Fokus / Meeting
          </span>
        </div>
      </div>
    </section>
  );
}
