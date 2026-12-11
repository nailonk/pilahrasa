export default function TaskSelectorCard({ tasks = [], selectedId, onSelect }) {
  const selected = tasks.find((t) => t.id === selectedId) ?? null
  const plan = selected?.break_plan

  return (
    <div className="panel p-5">
      <h3 className="text-[14px] font-bold text-[#44364d]">Tugas yang Sedang Dikerjakan</h3>
      <p className="mt-0.5 text-[11px] text-[#887b91]">Pilih dari To-Do List</p>

      <div className="mt-3.5">
        <select
          value={selectedId ?? ''}
          onChange={(e) => onSelect(e.target.value)}
          disabled={tasks.length === 0}
          className="w-full rounded-xl border border-[#f2e8ef] bg-[#fffbfe] px-3.5 py-2.5 text-[12px] font-medium text-[#44364d] outline-none focus:border-[#efa0c5]"
        >
          {tasks.length === 0 && <option value="">Tidak ada tugas yang belum selesai</option>}
          {tasks.map((t) => (
            <option key={t.id} value={t.id}>
              {t.title}
            </option>
          ))}
        </select>
      </div>

      {selected && (
        <div className="mt-3.5 rounded-xl border border-[#f5d9e5] bg-[#fff0f6] p-3.5">
          <h4 className="text-[12px] font-bold text-[#44364d]">{selected.title}</h4>
          <p className="mt-1 text-[11px] text-[#887b91]">
            Estimasi durasi: {selected.duration_minutes} menit
          </p>
          {plan && (
            <p className="mt-0.5 text-[11px] text-[#887b91]">
              Istirahat pendek {plan.shortBreakCount}× • Istirahat panjang {plan.longBreakMinutes} menit
            </p>
          )}
        </div>
      )}
    </div>
  )
}