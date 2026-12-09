import { LogOut, Menu } from 'lucide-react'

export default function Navbar({ onMenuClick, onLogout }) {
  return (
    <header className="topbar">
      <button
        type="button"
        className="md:hidden text-[#76647f]"
        onClick={onMenuClick}
        aria-label="Buka menu"
      >
        <Menu size={20} />
      </button>

      <div className="ml-auto flex items-center gap-4">
        <div className="flex items-center gap-2.5">
          <div className="h-[23px] w-[23px] rounded-full border border-[#f5dce9] bg-white" />
          <span className="text-[10px] font-medium text-[#4a3b53]">Nadia</span>
        </div>

        {onLogout && (
          <button
            type="button"
            onClick={onLogout}
            className="flex items-center gap-1.5 text-[11px] font-semibold text-pink-500 hover:text-pink-700 transition-colors"
            title="Keluar"
            aria-label="Keluar"
          >
            <LogOut size={15} />
            <span>Keluar</span>
          </button>
        )}
      </div>
    </header>
  )
}