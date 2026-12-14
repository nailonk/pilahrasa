import { useEffect, useRef } from 'react'
import { Search, X } from 'lucide-react'

export default function TodoFilterBar({ searchQuery, setSearchQuery, activeTab, setActiveTab }) {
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

    const anim = indicatorEl.animate(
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
        duration: 240,
        easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
        fill: 'forwards',
      }
    )

    return () => anim.cancel()
  }, [activeTab])

  const handleClearSearch = () => {
    setSearchQuery('')
    const inputEl = containerRef.current?.querySelector('input')
    if (inputEl) {
      inputEl.focus()
      inputEl.animate(
        [
          { transform: 'scale(0.99)' },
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
      className="panel mb-4 flex flex-col gap-3 p-3.5 sm:flex-row sm:items-center sm:justify-between"
    >
      <div className="relative max-w-md flex-1">
        <Search
          size={15}
          className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-[#9c91a1]"
        />
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Cari nama atau keterangan tugas..."
          className="w-full rounded-lg border border-[#f2e8ef] bg-[#fffbfe] py-2 pr-8 pl-9 text-[12px] text-[#44364d] outline-none transition focus:border-[#efa0c5] focus:ring-2 focus:ring-[#efa0c5]/25"
        />
        {searchQuery && (
          <button
            type="button"
            onClick={handleClearSearch}
            aria-label="Hapus pencarian"
            className="absolute top-1/2 right-2.5 grid h-5 w-5 -translate-y-1/2 cursor-pointer place-items-center rounded-full text-[#9c91a1] transition hover:bg-[#fff2f7] hover:text-[#d46b9a]"
          >
            <X size={13} />
          </button>
        )}
      </div>

      <div className="period-switch relative self-start sm:self-auto">
        <span
          ref={indicatorRef}
          aria-hidden="true"
          className="pointer-events-none absolute top-1 bottom-1 left-1 z-0 rounded-lg bg-[#fff2f7] shadow-2xs"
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
              onClick={(e) => {
                setActiveTab(tab)
                e.currentTarget.animate(
                  [
                    { transform: 'scale(0.95)' },
                    { transform: 'scale(1)' },
                  ],
                  {
                    duration: 160,
                    easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
                  }
                )
              }}
              className={`relative z-10 cursor-pointer transition-colors duration-150 ${
                isActive ? 'period-active font-semibold text-[#d46b9a]' : 'text-[#7f7288]'
              }`}
            >
              {tab}
            </button>
          )
        })}
      </div>
    </div>
  )
}