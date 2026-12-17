const formatDate = (value) => {
  if (!value) return '-'
  const d = new Date(value)
  const date = d.toLocaleDateString('id-ID', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  })
  const time = d.toLocaleTimeString('id-ID', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  })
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
    <div
      style={{ backgroundColor: '#F5F4F2', color: '#2A3D34' }}
      className="panel rounded-[20px] border border-[#D99BA8]/75 p-5 shadow-[0_4px_14px_rgba(42,61,52,0.03)]"
    >
      <div className="mb-3 flex items-center justify-between border-b border-dashed border-[#D99BA8]/80 pb-3">
        <h3 className="text-[14px] font-bold tracking-tight text-[#2A3D34]">
          Riwayat Sesi Fokus
        </h3>
        <span className="text-[11px] font-medium text-[#2A3D34]/65">
          {historyItems.length} sesi terbaru
        </span>
      </div>

      {historyItems.length === 0 ? (
        <p className="text-[12px] text-[#2A3D34]/70">
          Belum ada tugas yang selesai.
        </p>
      ) : (
        <div className="space-y-2.5">
          {historyItems.map((item) => (
            <div
              key={item.id}
              style={{ backgroundColor: 'rgba(244, 214, 220, 0.35)' }}
              className="flex items-center justify-between rounded-xl border border-[#D99BA8]/70 p-3 transition-colors hover:border-[#D99BA8]"
            >
              <div className="flex items-start gap-2.5">
                <span
                  style={{ backgroundColor: '#788E6C' }}
                  className="mt-1.5 h-2 w-2 flex-none rounded-full"
                />
                <div>
                  <h4 className="text-[13px] font-semibold text-[#2A3D34]">
                    {item.title}
                  </h4>
                  <p className="text-[11px] text-[#2A3D34]/65">{item.date}</p>
                </div>
              </div>
              <span
                style={{ backgroundColor: '#F4D6DC' }}
                className="rounded-full border border-[#D99BA8]/75 px-2.5 py-1 text-[11px] font-semibold text-[#2A3D34]"
              >
                {item.duration}
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}