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
  const isCurrentMonth = today.getFullYear() === year && today.getMonth() === month;

  return (
    <section className="panel productivity-panel">
      {/* Header Kalender */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <h2 className="section-title">Kalender Saya</h2>
          <span className="score-pill">
            {monthNames[month]} {year}
          </span>
        </div>

        {/* Tombol Navigasi Bulan (Kiri & Kanan Saja) */}
        <div className="period-switch flex items-center gap-1">
          <button
            type="button"
            onClick={handlePrevMonth}
            className="period-active px-2 py-0.5 text-xs hover:text-[#3d3047]"
            title="Bulan Sebelumnya"
          >
            &lt;
          </button>
          <button
            type="button"
            onClick={handleNextMonth}
            className="px-2 py-0.5 text-xs hover:text-[#3d3047]"
            title="Bulan Berikutnya"
          >
            &gt;
          </button>
        </div>
      </div>

      {/* Grid Hari & Tanggal */}
      <div className="mt-4">
        <div className="mb-1.5 grid grid-cols-7 text-center text-[10px] font-medium text-[#887b91]">
          {dayNames.map((day) => (
            <div key={day}>{day}</div>
          ))}
        </div>

        <div className="grid grid-cols-7 gap-1 text-center text-xs">
          {calendarCells.map((day, index) => {
            if (!day) {
              return <div key={`empty-${index}`} className="h-8" />;
            }

            const isToday = isCurrentMonth && day === today.getDate();
            const isSelected = day === selectedDate;
            const dayEvents = events[day] || [];
            const hasEvents = dayEvents.length > 0;

            return (
              <div key={day} className="group relative">
                <button
                  type="button"
                  onClick={() => setSelectedDate(day)}
                  className={`relative flex h-8 w-full flex-col items-center justify-center rounded-lg transition-colors
                    ${isSelected ? 'bg-[#3d3047] font-semibold text-white' : 'text-[#3d3047] hover:bg-[#f4eaf1]'}
                    ${isToday && !isSelected ? 'border border-[#efa0c5] font-semibold' : ''}
                  `}
                >
                  <span>{day}</span>
                  {/* Titik indikator jadwal */}
                  {hasEvents && (
                    <div className="mt-0.5 flex gap-0.5">
                      {dayEvents.map((ev, idx) => (
                        <span
                          key={idx}
                          className={`h-1 w-1 rounded-full ${isSelected ? 'bg-[#efa0c5]' : ev.color}`}
                        />
                      ))}
                    </div>
                  )}
                </button>

                {/* POPUP SAAT HOVER (Kursor di atas tanggal) */}
                {hasEvents && (
                  <div className="pointer-events-none absolute bottom-full left-1/2 z-30 mb-1.5 hidden w-44 -translate-x-1/2 rounded-xl border border-[#f4eaf1] bg-white p-2.5 text-left shadow-lg group-hover:block">
                    <div className="mb-1.5 border-b border-[#f4eaf1] pb-1 text-[10px] font-bold text-[#3d3047]">
                      {day} {monthNames[month]} {year}
                    </div>
                    <ul className="space-y-1.5">
                      {dayEvents.map((ev, idx) => (
                        <li key={idx} className="flex items-start gap-1.5 text-[10px] leading-tight text-[#3d3047]">
                          <span className={`mt-0.5 h-2 w-2 shrink-0 rounded-full ${ev.color}`} />
                          <div>
                            <p className="font-medium">{ev.title}</p>
                            {ev.time && <p className="text-[9px] text-[#887b91]">Pukul {ev.time}</p>}
                          </div>
                        </li>
                      ))}
                    </ul>
                    {/* Panah kecil di bawah popup */}
                    <div className="absolute -bottom-1 left-1/2 h-2 w-2 -translate-x-1/2 rotate-45 border-b border-r border-[#f4eaf1] bg-white" />
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Keterangan Agenda & Legenda */}
      <div className="mt-3 border-t border-[#f4eaf1] pt-2">
        {selectedDate && events[selectedDate] ? (
          <div className="mb-2 flex flex-wrap items-center justify-center gap-2 text-[10px] text-[#3d3047]">
            <span className="font-semibold">Tgl {selectedDate}:</span>
            {events[selectedDate].map((ev, i) => (
              <span key={i} className="rounded-full bg-[#f4eaf1] px-2 py-0.5">
                {ev.title}
              </span>
            ))}
          </div>
        ) : (
          <p className="mb-2 text-center text-[10px] text-[#887b91]">
            {selectedDate ? `Tidak ada jadwal pada tanggal ${selectedDate}` : 'Arahkan kursor atau klik tanggal untuk melihat jadwal'}
          </p>
        )}

        <div className="flex items-center justify-center gap-4 text-[8px] text-[#887b91]">
          <span className="inline-flex items-center gap-1.5">
            <i className="legend-dot bg-[#efa0c5]" /> Tugas / Deadline
          </span>
          <span className="inline-flex items-center gap-1.5">
            <i className="legend-dot bg-[#c9b2e9]" /> Sesi Fokus / Meeting
          </span>
        </div>
      </div>
    </section>
  );
}