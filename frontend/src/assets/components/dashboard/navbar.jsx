import { Menu } from 'lucide-react'

export default function Navbar({ onMenuClick }) {
  return (
    <header className="topbar">
      <button className="md:hidden text-[#76647f]" onClick={onMenuClick} aria-label="Buka menu">
        <Menu size={20} />
      </button>
      <div className="ml-auto flex items-center gap-2.5">
        <div className="h-[23px] w-[23px] rounded-full border border-[#f5dce9] bg-white" />
        <span className="text-[10px] font-medium text-[#4a3b53]">Nadia</span>
      </div>
    </header>
  )
}
