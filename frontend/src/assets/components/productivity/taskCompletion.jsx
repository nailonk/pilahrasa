export default function TaskCompletionDonut({ completedCount = 9, pendingCount = 5 }) {
  const total = completedCount + pendingCount
  const percentage = total > 0 ? Math.round((completedCount / total) * 100) : 0

  const radius = 52
  const circumference = 2 * Math.PI * radius
  const strokeDashoffset = circumference - (percentage / 100) * circumference

  return (
    <div className="panel p-6 flex flex-col justify-between">
      <h3 className="text-[15px] font-bold text-[#3d3047]">Tugas Selesai vs Belum Selesai</h3>

      <div className="my-5 flex items-center justify-center">
        <div className="relative flex h-36 w-36 items-center justify-center">
          <svg className="h-full w-full -rotate-90 transform" viewBox="0 0 128 128">
            <circle
              cx="64"
              cy="64"
              r={radius}
              fill="transparent"
              stroke="#e5dcf2"
              strokeWidth="15"
            />
            <circle
              cx="64"
              cy="64"
              r={radius}
              fill="transparent"
              stroke="#f29cc1"
              strokeWidth="15"
              strokeDasharray={circumference}
              strokeDashoffset={strokeDashoffset}
              strokeLinecap="butt"
              className="transition-all duration-500"
            />
          </svg>
          <div className="absolute text-center">
            <span className="block text-[22px] font-extrabold leading-none text-[#3d3047]">
              {percentage}%
            </span>
            <span className="mt-1 block text-[11px] text-[#887b91]">Selesai</span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div className="flex items-center gap-2.5 rounded-xl bg-[#fff3f8] px-3.5 py-2.5 border border-[#fae3ed]">
          <span className="h-2.5 w-2.5 flex-none rounded-full bg-[#f29cc1]" />
          <div>
            <p className="text-[10px] text-[#887b91]">Selesai</p>
            <p className="text-[13px] font-bold text-[#3d3047]">{completedCount} Tugas</p>
          </div>
        </div>

        <div className="flex items-center gap-2.5 rounded-xl bg-[#f6f3fc] px-3.5 py-2.5 border border-[#ebe4f7]">
          <span className="h-2.5 w-2.5 flex-none rounded-full bg-[#c9b3e8]" />
          <div>
            <p className="text-[10px] text-[#887b91]">Belum Selesai</p>
            <p className="text-[13px] font-bold text-[#3d3047]">{pendingCount} Tugas</p>
          </div>
        </div>
      </div>
    </div>
  )
}