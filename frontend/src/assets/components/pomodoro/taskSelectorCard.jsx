import { useState } from 'react'

export default function TaskSelectorCard({ tasks = [] }) {
  const [selectedTaskTitle, setSelectedTaskTitle] = useState(
    tasks[0]?.title || 'Menyusun Laporan Mingguan'
  )

  return (
    <div className="panel p-5">
      <h3 className="text-[14px] font-bold text-[#44364d]">Tugas yang Sedang Dikerjakan</h3>
      <p className="mt-0.5 text-[11px] text-[#887b91]">Pilih dari To-Do List</p>

      <div className="mt-3.5">
        <select
          value={selectedTaskTitle}
          onChange={(e) => setSelectedTaskTitle(e.target.value)}
          className="w-full rounded-xl border border-[#f2e8ef] bg-[#fffbfe] px-3.5 py-2.5 text-[12px] font-medium text-[#44364d] outline-none focus:border-[#efa0c5]"
        >
          {tasks.length > 0 ? (
            tasks.map((t) => (
              <option key={t.id} value={t.title}>
                {t.title}
              </option>
            ))
          ) : (
            <option value="Menyusun Laporan Mingguan">Menyusun Laporan Mingguan</option>
          )}
        </select>
      </div>

      <div className="mt-3.5 rounded-xl border border-[#f5d9e5] bg-[#fff0f6] p-3.5">
        <h4 className="text-[12px] font-bold text-[#44364d]">{selectedTaskTitle}</h4>
        <p className="mt-1 text-[11px] text-[#887b91]">Estimasi durasi: 45 menit</p>
      </div>
    </div>
  )
}