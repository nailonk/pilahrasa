export default function DailyFocusChart({ period }) {
  const focusData = [
    { day: 'Sen', minutes: 50, color: 'bg-[#c9b3e8]' },
    { day: 'Sel', minutes: 75, color: 'bg-[#c9b3e8]' },
    { day: 'Rab', minutes: 50, color: 'bg-[#e8def5]' },
    { day: 'Kam', minutes: 90, color: 'bg-[#c9b3e8]' },
    { day: 'Jum', minutes: 75, color: 'bg-[#f195bd]', active: true },
    { day: 'Sab', minutes: 35, color: 'bg-[#e8def5]' },
    { day: 'Min', minutes: 25, color: 'bg-[#e8def5]' },
  ]

  const maxMinutes = 100

  return (
    <div className="panel p-6">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-2">
        <h3 className="text-[15px] font-bold text-[#3d3047]">
          Durasi Fokus {period === 'Minggu Ini' ? 'Harian' : 'Mingguan'} (Menit)
        </h3>
        <span className="text-[11px] text-[#887b91]">Rata-rata 57 menit / hari</span>
      </div>

      <div className="mt-4 flex h-40 items-end justify-between gap-4 px-4 pt-6 sm:px-8">
        {focusData.map((item, idx) => {
          const heightPercent = Math.round((item.minutes / maxMinutes) * 100)
          return (
            <div key={idx} className="flex flex-1 flex-col items-center gap-2">
              <span
                className={`text-[11px] ${
                  item.active ? 'font-bold text-[#3d3047]' : 'font-medium text-[#887b91]'
                }`}
              >
                {item.minutes}m
              </span>
              <div className="flex h-28 w-full items-end justify-center">
                <div
                  style={{ height: `${heightPercent}%` }}
                  className={`w-full max-w-[34px] rounded-t-xl rounded-b-md transition-all duration-300 ${item.color}`}
                />
              </div>
              <span
                className={`text-[11px] ${
                  item.active ? 'font-bold text-[#3d3047]' : 'text-[#887b91]'
                }`}
              >
                {item.day}
              </span>
            </div>
          )
        })}
      </div>
    </div>
  )
}