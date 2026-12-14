
import { LogOut, Menu, UserRound, CalendarDays } from 'lucide-react'
import NotificationCenter from '../notifications/notificationCenter';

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
    <header className="topbar">
      <button
        type="button"
        className="md:hidden text-[#76647f]"
        onClick={onMenuClick}
        aria-label="Buka menu"
      >
        <Menu size={20} />
      </button>

      <div className="ml-auto flex items-center gap-3">
        {/* REMINDER GOOGLE CALENDAR */}
        {!calendarConnected && !calendarLoading && (
          <button
            type="button"
            onClick={onConnectCalendar}
            disabled={calendarLoading}
            className="flex items-center gap-2 rounded-full border border-[#f3dce8] bg-[#fff7fb] px-3 py-2 text-[#a95785] transition hover:bg-[#fceaf4] disabled:opacity-50"
            title="Hubungkan Google Calendar"
          >
            <CalendarDays size={16} />

            <span className="hidden text-[11px] font-semibold sm:inline">
              Kalender belum terhubung
            </span>

            <span className="text-[10px] font-bold sm:hidden">
              Hubungkan
            </span>

            <span className="h-2 w-2 rounded-full bg-[#e9a0bd]" />
          </button>
        )}

        {/* NOTIFICATION CENTER */}
        <NotificationCenter />

        {/* PENGATURAN AKUN */}
        <button
          type="button"
          onClick={onOpenAccountSettings}
          className="flex items-center gap-2.5 rounded-lg px-2 py-1 transition-colors hover:bg-pink-50"
          title="Pengaturan Akun"
        >
          <div className="flex h-[23px] w-[23px] items-center justify-center rounded-full border border-[#f5dce9] bg-white">
            <UserRound size={14} className="text-[#76647f]" />
          </div>

          <span className="max-w-[120px] truncate text-[10px] font-medium text-[#4a3b53]">
            {userName || 'Pengguna'}
          </span>
        </button>

        {onLogout && (
          <button
            type="button"
            onClick={onLogout}
            className="flex items-center gap-1.5 text-[11px] font-semibold text-pink-500 transition-colors hover:text-pink-700"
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
