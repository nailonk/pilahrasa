export default function WeeklyProductivityChart({ period }) {
  const weeklyData = [
    { day: 'Sen', value: 75, color: 'bg-[#f4a4c6]' },
    { day: 'Sel', value: 84, color: 'bg-[#f4a4c6]' },
    { day: 'Rab', value: 68, color: 'bg-[#c9b3e8]' },
    { day: 'Kam', value: 92, color: 'bg-[#f4a4c6]' },
    { day: 'Jum', value: 86, color: 'bg-[#f195bd]', active: true },
    { day: 'Sab', value: 52, color: 'bg-[#e8def5]' },
    { day: 'Min', value: 40, color: 'bg-[#f9dce8]' },
  ]

  const monthlyData = [
    { day: 'Mgg 1', value: 72, color: 'bg-[#f4a4c6]' },
    { day: 'Mgg 2', value: 80, color: 'bg-[#f4a4c6]' },
    { day: 'Mgg 3', value: 88, color: 'bg-[#f195bd]', active: true },
    { day: 'Mgg 4', value: 79, color: 'bg-[#c9b3e8]' },
  ]

  const data = period === 'Minggu Ini' ? weeklyData : monthlyData

  return (
    <div className="panel p-6 flex flex-col justify-between">
      <div className="mb-6 flex items-center justify-between">
        <h3 className="text-[15px] font-bold text-[#3d3047]">
          Grafik Produktivitas {period === 'Minggu Ini' ? 'Mingguan' : 'Bulanan'}
        </h3>
        <span className="text-[11px] text-[#887b91]">Persentase penyelesaian</span>
      </div>

      <div className="mt-4 flex h-44 items-end justify-between gap-3 px-2 pt-6">
        {data.map((item, idx) => (
          <div key={idx} className="flex flex-1 flex-col items-center gap-2">
            <span
              className={`text-[11px] ${
                item.active ? 'font-bold text-[#3d3047]' : 'font-medium text-[#887b91]'
              }`}
            >
              {item.value}%
            </span>
            <div className="flex h-32 w-full items-end justify-center">
              <div
                style={{ height: `${item.value}%` }}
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
        ))}
      </div>
    </div>
  )
}