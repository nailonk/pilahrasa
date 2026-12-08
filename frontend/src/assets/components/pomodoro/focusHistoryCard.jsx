export default function FocusHistoryCard() {
  const historyItems = [
    { title: 'Menyusun Laporan Mingguan', date: '4 Des 2026 • 09:30', duration: '25 menit' },
    { title: 'Mengirim Email Konfirmasi Jadwal', date: '3 Des 2026 • 14:15', duration: '25 menit' },
    { title: 'Revisi Desain Presentasi Klien', date: '3 Des 2026 • 10:00', duration: '50 menit' },
  ]

  return (
    <div className="panel p-5">
      <div className="mb-3 flex items-center justify-between">
        <h3 className="text-[14px] font-bold text-[#44364d]">Riwayat Sesi Fokus</h3>
        <span className="text-[11px] text-[#887b91]">3 sesi terbaru</span>
      </div>

      <div className="space-y-2.5">
        {historyItems.map((item, index) => (
          <div
            key={index}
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
    </div>
  )
}