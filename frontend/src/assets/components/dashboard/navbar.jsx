import { LogOut, Menu, UserRound, CalendarDays } from 'lucide-react'
import NotificationCenter from '../notifications/notificationCenter'

export default function Navbar({
  onMenuClick,
  onLogout,
  onOpenAccountSettings,
  userName,
  calendarConnected,
  calendarLoading,
  onConnectCalendar,
}) {
  return (
    <header className="topbar border-b border-[#D99BA8]/75 bg-[#F5F4F2] text-[#2A3D34]">
      <button
        type="button"
        className="cursor-pointer rounded-lg p-1.5 text-[#2A3D34] transition hover:bg-[#F4D6DC]/55 md:hidden"
        onClick={onMenuClick}
        aria-label="Buka menu"
      >
        <Menu size={20} />
      </button>

      <div className="ml-auto flex items-center gap-2.5 sm:gap-3">
        {/* REMINDER GOOGLE CALENDAR */}
        {!calendarConnected && !calendarLoading && (
          <button
            type="button"
            onClick={onConnectCalendar}
            disabled={calendarLoading}
            className="flex cursor-pointer items-center gap-2 rounded-full border border-[#D99BA8]/80 bg-[#F4D6DC]/65 px-3 py-1.5 text-[#2A3D34] transition hover:bg-[#F4D6DC] disabled:opacity-50"
            title="Hubungkan Google Calendar"
          >
            <CalendarDays size={15} className="text-[#788E6C]" />

            <span className="hidden text-[11px] font-semibold sm:inline">
              Kalender belum terhubung
            </span>

            <span className="text-[10px] font-bold sm:hidden">
              Hubungkan
            </span>

            <span className="h-2 w-2 rounded-full bg-[#D99BA8]" />
          </button>
        )}

        {/* NOTIFICATION CENTER */}
        <NotificationCenter />

        {/* PENGATURAN AKUN */}
        <button
          type="button"
          onClick={onOpenAccountSettings}
          className="flex cursor-pointer items-center gap-2 rounded-xl border border-transparent px-2.5 py-1.5 transition-colors hover:border-[#D99BA8]/65 hover:bg-[#F4D6DC]/45"
          title="Pengaturan Akun"
        >
          <div className="flex h-[24px] w-[24px] items-center justify-center rounded-full border border-[#D99BA8]/75 bg-[#F4D6DC]/60">
            <UserRound size={14} className="text-[#2A3D34]" />
          </div>

          <span className="max-w-[120px] truncate text-[11px] font-medium text-[#2A3D34]">
            {userName || 'Pengguna'}
          </span>
        </button>

        {onLogout && (
          <button
            type="button"
            onClick={onLogout}
            className="flex cursor-pointer items-center gap-1.5 rounded-xl border border-transparent px-2 py-1.5 text-[11px] font-semibold text-[#2A3D34]/80 transition-colors hover:border-[#D99BA8]/65 hover:bg-[#F4D6DC]/45 hover:text-[#2A3D34]"
            title="Keluar"
            aria-label="Keluar"
          >
            <LogOut size={15} className="text-[#2A3D34]/80" />
            <span>Keluar</span>
          </button>
        )}
      </div>
    </header>
  )
}