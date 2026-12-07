import { Search } from 'lucide-react'

export default function TodoFilterBar({ searchQuery, setSearchQuery, activeTab, setActiveTab }) {
  const tabs = ['Semua', 'Belum Selesai', 'Selesai']

  return (
    <div className="panel mb-4 flex flex-col gap-3 p-3.5 sm:flex-row sm:items-center sm:justify-between">
      <div className="relative flex-1 max-w-md">
        <Search size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#9c91a1]" />
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Cari nama atau keterangan tugas..."
          className="w-full rounded-lg border border-[#f2e8ef] bg-[#fffbfe] py-2 pl-9 pr-3.5 text-[12px] text-[#44364d] outline-none transition focus:border-[#efa0c5]"
        />
      </div>

      <div className="period-switch self-start sm:self-auto">
        {tabs.map((tab) => (
          <button
            key={tab}
            type="button"
            onClick={() => setActiveTab(tab)}
            className={activeTab === tab ? 'period-active' : ''}
          >
            {tab}
          </button>
        ))}
      </div>
    </div>
  )
}