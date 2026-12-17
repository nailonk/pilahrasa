import { LayoutDashboard, CircleCheck, Timer, ChartNoAxesColumn, X } from 'lucide-react'

const NAV_ITEMS = [
  { label: 'Dashboard', icon: LayoutDashboard },
  { label: 'To-Do List', icon: CircleCheck },
  { label: 'Pomodoro', icon: Timer },
  { label: 'Produktivitas', icon: ChartNoAxesColumn },
]

export default function Sidebar({ activePage, setActivePage, open, onClose }) {
  return (
    <>
      {open && (
        <button
          type="button"
          className="sidebar-backdrop md:hidden"
          onClick={onClose}
          aria-label="Tutup menu"
        />
      )}

      <aside
        style={{ backgroundColor: '#F5F4F2', color: '#2A3D34' }}
        className={`sidebar border-r border-[#D99BA8]/75 ${
          open ? 'sidebar-open' : ''
        }`}
      >
        <div className="flex h-[58px] items-center justify-between border-b border-[#D99BA8]/70 px-4">
          <div className="flex items-center gap-3">
            <div
              style={{ backgroundColor: 'rgba(244, 214, 220, 0.55)' }}
              className="flex h-9 w-9 items-center justify-center rounded-xl border border-[#D99BA8]/75"
            >
              <img src="/images/logo.png" alt="Logo" className="h-5 w-5 object-contain" />
            </div>
            <span className="text-[15px] font-bold tracking-tight text-[#2A3D34]">
              pilahrasa
            </span>
          </div>

          <button
            type="button"
            className="rounded-lg p-1 text-[#2A3D34]/75 transition hover:bg-[#F4D6DC]/55 hover:text-[#2A3D34] md:hidden"
            onClick={onClose}
            aria-label="Tutup navigasi"
          >
            <X size={18} />
          </button>
        </div>

        <nav className="space-y-1 px-2.5 pt-3">
          {NAV_ITEMS.map(({ label, icon: Icon }) => {
            const isActive = activePage === label

            return (
              <button
                key={label}
                type="button"
                onClick={() => {
                  setActivePage(label)
                  onClose?.()
                }}
                style={
                  isActive
                    ? { backgroundColor: 'rgba(244, 214, 220, 0.65)', color: '#2A3D34' }
                    : undefined
                }
                className={`nav-link flex w-full cursor-pointer items-center gap-2.5 rounded-xl px-3 py-2.5 text-[13px] transition-colors ${
                  isActive
                    ? 'nav-link-active border border-[#D99BA8]/85 font-semibold text-[#2A3D34]'
                    : 'border border-transparent font-medium text-[#2A3D34]/75 hover:bg-[#F4D6DC]/40 hover:text-[#2A3D34]'
                }`}
              >
                <Icon
                  size={15}
                  strokeWidth={1.9}
                  className={isActive ? 'text-[#2A3D34]' : 'text-[#2A3D34]/70'}
                />
                <span>{label}</span>
              </button>
            )
          })}
        </nav>

        <div
          style={{ backgroundColor: 'rgba(244, 214, 220, 0.45)' }}
          className="sidebar-note mx-2.5 mt-auto rounded-2xl border border-[#D99BA8]/75 p-3 text-[#2A3D34]"
        >
          <div className="mb-1 flex items-center gap-1.5 text-[10px] font-semibold text-[#2A3D34]">
            <img src="/images/logo.png" alt="Logo" className="h-4 w-4 object-contain" />
            <span className="text-[9px] tracking-tight">Catatan Hari Ini</span>
            <span
              style={{ backgroundColor: '#788E6C' }}
              className="ml-auto h-1.5 w-1.5 rounded-full"
            />
          </div>
          <p className="text-[11px] leading-snug text-[#2A3D34]/80">
            Kamu sudah melakukan yang terbaik hari ini!
          </p>
        </div>
      </aside>
    </>
  )
}