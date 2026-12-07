export default function StatCard({ icon: Icon, value, label, tone }) {
  return (
    <div className="stat-card">
      <div className={`stat-icon ${tone}`}><Icon size={16} strokeWidth={1.8} /></div>
      <div className="min-w-0">
        <div className="text-[14px] font-bold leading-5 text-[#3e3048]">{value}</div>
        <div className="text-[9px] text-[#887b91]">{label}</div>
      </div>
    </div>
  )
}
