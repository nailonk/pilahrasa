import { useEffect, useRef } from 'react'
import { Search, X } from 'lucide-react'

export default function TodoFilterBar({
  searchQuery,
  setSearchQuery,
  activeTab,
  setActiveTab,
}) {
  const tabs = ['Semua', 'Belum Selesai', 'Selesai']

  const containerRef = useRef(null)
  const tabRefs = useRef({})
  const indicatorRef = useRef(null)

  useEffect(() => {
    const activeEl = tabRefs.current[activeTab]
    const indicatorEl = indicatorRef.current

    if (!activeEl || !indicatorEl) return

    const targetLeft = activeEl.offsetLeft
    const targetWidth = activeEl.offsetWidth

    const animation = indicatorEl.animate(
      [
        {
          left: `${indicatorEl.offsetLeft}px`,
          width: `${indicatorEl.offsetWidth || targetWidth}px`,
        },
        {
          left: `${targetLeft}px`,
          width: `${targetWidth}px`,
        },
      ],
      {
        duration: 250,
        easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
        fill: 'forwards',
      }
    )

    return () => animation.cancel()
  }, [activeTab])

  const handleClearSearch = () => {
    setSearchQuery('')

    const inputEl = containerRef.current?.querySelector('input')

    if (inputEl) {
      inputEl.focus()
      inputEl.animate(
        [
          { transform: 'scale(0.98)' },
          { transform: 'scale(1)' },
        ],
        {
          duration: 180,
          easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
        }
      )
    }
  }

  return (
    <div
      ref={containerRef}
      style={{ backgroundColor: '#F5F4F2' }}
      className="mb-4 flex flex-col gap-3 rounded-2xl border border-[#D99BA8]/75 p-3 shadow-[0_4px_14px_rgba(42,61,52,0.03)] sm:flex-row sm:items-center sm:justify-between"
    >
      {/* Search */}
      <div className="relative w-full sm:max-w-[340px] sm:flex-1">
        <Search
          size={15}
          className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[#788E6C]"
        />

        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Cari nama atau keterangan tugas..."
          aria-label="Cari tugas"
          className="w-full rounded-xl border border-[#D99BA8]/70 bg-[#faf9f7] py-2.5 pl-9 pr-9 text-[11px] text-[#2A3D34] outline-none transition-all placeholder:text-[10px] placeholder:text-[#2A3D34]/45 focus:border-[#D99BA8] focus:bg-[#F5F4F2] focus:ring-2 focus:ring-[#F4D6DC]"
        />

        {searchQuery && (
          <button
            type="button"
            onClick={handleClearSearch}
            aria-label="Hapus pencarian"
            className="absolute right-2 top-1/2 grid h-6 w-6 -translate-y-1/2 cursor-pointer place-items-center rounded-full text-[#2A3D34]/65 transition hover:bg-[#F4D6DC] hover:text-[#2A3D34]"
          >
            <X size={11} />
          </button>
        )}
      </div>

      {/* Filter tabs */}
      <div className="w-full overflow-x-auto sm:w-auto">
        <div
          style={{ backgroundColor: 'rgba(244, 214, 220, 0.45)' }}
          className="relative flex min-w-max items-center rounded-xl border border-[#D99BA8]/60 p-1"
        >
          <span
            ref={indicatorRef}
            aria-hidden="true"
            style={{ backgroundColor: '#F4D6DC' }}
            className="pointer-events-none absolute bottom-1 top-1 left-1 z-0 rounded-lg border border-[#D99BA8]/80 shadow-[0_2px_7px_rgba(42,61,52,0.06)]"
          />

          {tabs.map((tab) => {
            const isActive = activeTab === tab

            return (
              <button
                key={tab}
                ref={(el) => {
                  tabRefs.current[tab] = el
                }}
                type="button"
                aria-pressed={isActive}
                onClick={(e) => {
                  setActiveTab(tab)

                  e.currentTarget.animate(
                    [
                      { transform: 'scale(0.96)' },
                      { transform: 'scale(1)' },
                    ],
                    {
                      duration: 160,
                      easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
                    }
                  )
                }}
                className={`relative z-10 cursor-pointer whitespace-nowrap rounded-lg px-3 py-2 text-[10px] transition-colors duration-200 sm:px-4 ${
                  isActive
                    ? 'font-bold text-[#2A3D34]'
                    : 'font-medium text-[#2A3D34]/70 hover:text-[#2A3D34]'
                }`}
              >
                {tab}
              </button>
            )
          })}
        </div>
      </div>
    </div>
  )
}