import { LayoutDashboard, CircleCheck, Timer, ChartNoAxesColumn, Flower2, X } from 'lucide-react'

const navItems = [
  { label: 'Dashboard', icon: LayoutDashboard },
  { label: 'To-Do List', icon: CircleCheck },
  { label: 'Pomodoro', icon: Timer },
  { label: 'Produktivitas', icon: ChartNoAxesColumn },
]

export default function Sidebar({ activePage, setActivePage, open, onClose }) {
  return (
    <>
      {open && <button className="sidebar-backdrop md:hidden" onClick={onClose} aria-label="Tutup menu" />}
      <aside className={`sidebar ${open ? 'sidebar-open' : ''}`}>
        <div className="flex h-[58px] items-center justify-between border-b border-[#f4eaf1] px-4">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#fff0f5] border border-[#fce4ee]">
              <img src="/images/logo.png" alt="Logo" className="h-5 w-5 object-contain" />
            </div>
            <span className="text-[15px] tracking-tight text-[#3b2d45]">pilahrasa</span>
          </div>
          <button className="md:hidden text-[#887b91]" onClick={onClose}><X size={18} /></button>
        </div>

        <nav className="space-y-1 px-2.5 pt-3">
          {navItems.map(({ label, icon: Icon }) => (
            <button
              key={label}
              onClick={() => { setActivePage(label); onClose() }}
              className={`nav-link ${activePage === label ? 'nav-link-active' : ''}`}
            >
              <Icon size={14} strokeWidth={1.9} />
              <span>{label}</span>
            </button>
          ))}
        </nav>

        <div className="sidebar-note">
          <div className="mb-1 flex items-center gap-1.5 text-[10px] font-semibold text-[#8e496e]">
            <div className="flex h-4 w-4 items-center justify-center">
              <img src="/images/logo.png" alt="Logo" className="h-5 w-5 object-contain" />
            </div> 
            <span className="text-[9px] tracking-tight">Catatan Hari Ini</span>
          </div>
          <p>Kamu sudah melakukan yang terbaik hari ini!</p>
        </div>
      </aside>
    </>
  )
}
