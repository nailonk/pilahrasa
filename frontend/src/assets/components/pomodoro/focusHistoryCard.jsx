const formatDate = (value) => {
  if (!value) return '-'
  const d = new Date(value)
  const date = d.toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })
  const time = d.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit', hour12: false })
  return `${date} • ${time.replace('.', ':')}`
}

export default function FocusHistoryCard({ tasks = [] }) {
  const historyItems = [...tasks]
    .sort(
      (a, b) =>
        new Date(b.ended_at ?? b.updated_at) - new Date(a.ended_at ?? a.updated_at)
    )
    .slice(0, 3)
    .map((t) => ({
      id: t.id,
      title: t.title,
      date: formatDate(t.ended_at ?? t.updated_at),
      duration: `${t.duration_minutes} menit`,
    }))

  return (
    <div className="panel p-5">
      <div className="mb-3 flex items-center justify-between">
        <h3 className="text-[14px] font-bold text-[#44364d]">Riwayat Sesi Fokus</h3>
        <span className="text-[11px] text-[#887b91]">{historyItems.length} sesi terbaru</span>
      </div>

      {historyItems.length === 0 ? (
        <p className="text-[12px] text-[#887b91]">Belum ada tugas yang selesai.</p>
      ) : (
        <div className="space-y-2.5">
          {historyItems.map((item) => (
            <div
              key={item.id}
              className="flex items-center justify-between rounded-xl border border-[#f3e8ef] bg-[#fffbfe] p-3"
            >
              <div className="flex items-start gap-2.5">
                <span className="mt-1.5 h-2 w-2 flex-none rounded-full bg-[#efa0c5]" />
                <div>
                  <h4 className="text-[12px] font-semibold text-[#44364d]">{item.title}</h4>
                  <p className="text-[10px] text-[#887b91]">{item.date}</p>
                </div>
              </div>
              <span className="rounded-full bg-[#f2e8ef] px-2.5 py-1 text-[10px] font-medium text-[#776a80]">
                {item.duration}
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}