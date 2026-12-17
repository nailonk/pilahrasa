export default function TaskSelectorCard({ tasks = [], selectedId, onSelect }) {
  const selected = tasks.find((t) => t.id === selectedId) ?? null
  const plan = selected?.break_plan

  return (
    <div
      style={{ backgroundColor: '#F5F4F2', color: '#2A3D34' }}
      className="panel rounded-[20px] border border-[#D99BA8]/75 p-5 shadow-[0_4px_14px_rgba(42,61,52,0.03)]"
    >
      <div className="border-b border-dashed border-[#D99BA8]/80 pb-3">
        <h3 className="text-[14px] font-bold tracking-tight text-[#2A3D34]">
          Tugas yang Sedang Dikerjakan
        </h3>
        <p className="mt-0.5 text-[11px] text-[#2A3D34]/65">
          Pilih dari To-Do List
        </p>
      </div>

      <div className="mt-3.5">
        <select
          value={selectedId ?? ''}
          onChange={(e) => onSelect(e.target.value)}
          disabled={tasks.length === 0}
          className="w-full cursor-pointer rounded-xl border border-[#D99BA8]/75 bg-[#faf9f7] px-3.5 py-2.5 text-[12px] font-medium text-[#2A3D34] outline-none transition focus:border-[#D99BA8] focus:bg-[#F5F4F2] focus:ring-2 focus:ring-[#F4D6DC] disabled:cursor-not-allowed disabled:opacity-60"
        >
          {tasks.length === 0 && (
            <option value="">Tidak ada tugas yang belum selesai</option>
          )}
          {tasks.map((t) => (
            <option key={t.id} value={t.id}>
              {t.title}
            </option>
          ))}
        </select>
      </div>

      {selected && (
        <div
          style={{ backgroundColor: 'rgba(244, 214, 220, 0.35)' }}
          className="mt-3.5 rounded-xl border border-[#D99BA8]/75 p-3.5"
        >
          <div className="flex items-start gap-2">
            <span
              style={{ backgroundColor: '#788E6C' }}
              className="mt-1.5 h-2 w-2 flex-none rounded-full"
            />
            <div className="min-w-0 flex-1">
              <h4 className="text-[13px] font-bold text-[#2A3D34]">
                {selected.title}
              </h4>
              <p className="mt-1 text-[11px] text-[#2A3D34]/75">
                Estimasi durasi: {selected.duration_minutes} menit
              </p>
              {plan && (
                <p className="mt-0.5 text-[11px] text-[#2A3D34]/65">
                  Istirahat pendek {plan.shortBreakCount}× • Istirahat panjang{' '}
                  {plan.longBreakMinutes} menit
                </p>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}