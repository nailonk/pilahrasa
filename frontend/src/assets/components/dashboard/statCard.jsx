export default function StatCard({ icon: Icon, value, label, iconClass = 'text-[#2A3D34]' }) {
  return (
    <div className="stat-card flex items-center gap-3 rounded-[16px] border border-[#D99BA8]/75 bg-[#F5F4F2] px-3.5 py-3">
      <div
        className={`stat-icon grid h-9 w-9 shrink-0 place-items-center rounded-xl border border-[#D99BA8]/70 bg-[#F4D6DC]/55 ${iconClass}`}
      >
        {Icon && <Icon size={16} strokeWidth={1.8} />}
      </div>

      <div className="min-w-0">
        <div className="truncate text-[14px] font-bold leading-5 text-[#2A3D34] tabular-nums">
          {value}
        </div>
        <div className="truncate text-[10px] leading-tight text-[#2A3D34]/70">
          {label}
        </div>
      </div>
    </div>
  )
}