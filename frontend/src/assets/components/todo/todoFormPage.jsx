import { useEffect, useState } from 'react'
import { ClipboardList, Clock, Save } from 'lucide-react'

export default function TodoFormPage({ onCancel, onSave, editingTask }) {
  const [title, setTitle] = useState('')
  const [durationValue, setDurationValue] = useState('')
  const [durationUnit, setDurationUnit] = useState('Jam')
  const [deadlineDate, setDeadlineDate] = useState('')
  const [deadlineTime, setDeadlineTime] = useState('')
  const [description, setDescription] = useState('')

  useEffect(() => {
    if (editingTask) {
      setTitle(editingTask.title || '')
      setDescription(editingTask.description || '')

      if (editingTask.duration) {
        const parts = editingTask.duration.split(' ')
        setDurationValue(parts[0] || '')
        if (parts[1]) {
          const unit = parts[1].charAt(0).toUpperCase() + parts[1].slice(1).toLowerCase()
          setDurationUnit(unit === 'Jam' || unit === 'Menit' ? unit : 'Menit')
        }
      }

      if (editingTask.deadline && editingTask.deadline.includes(',')) {
        const [dDate, dTime] = editingTask.deadline.split(',').map((s) => s.trim())
        setDeadlineDate(dDate || '')
        setDeadlineTime(dTime || '')
      }
    }
  }, [editingTask])

  const handleSubmit = (e) => {
    e.preventDefault()
    if (!title.trim() || !durationValue || !deadlineDate) return

    const formattedDuration = `${durationValue} ${durationUnit.toLowerCase()}`
    const formattedDeadline = `${deadlineDate}${deadlineTime ? `, ${deadlineTime}` : ''}`

    onSave({
      id: editingTask ? editingTask.id : Date.now(),
      title: title.trim(),
      description: description.trim(),
      duration: formattedDuration,
      deadline: formattedDeadline,
      priority: editingTask ? editingTask.priority : 'Sedang',
      completed: editingTask ? editingTask.completed : false,
    })
  }

  return (
    <div className="mx-auto max-w-[660px] py-2">
      <div className="mb-5">
        <h1 className="text-[24px] font-bold tracking-tight text-[#3d3047]">
          {editingTask ? 'Edit Tugas' : 'Tambah Tugas Baru'}
        </h1>
        <p className="mt-1 text-[13px] text-[#887b91]">
          Masukkan detail tugas yang ingin kamu selesaikan.
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="rounded-2xl border border-[#f2e8ef] bg-white p-6 shadow-[0_4px_18px_rgba(88,48,75,0.03)] sm:p-7"
      >
        <div className="space-y-5">
          <div>
            <label className="mb-2 block text-[12px] font-semibold text-[#44364d]">
              Nama Tugas <span className="text-[#e16b9c]">*</span>
            </label>
            <div className="relative">
              <ClipboardList
                size={15}
                className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#9c91a1]"
              />
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Contoh: Menyelesaikan laporan proyek"
                className="w-full rounded-xl border border-[#f2e8ef] bg-[#fffbfe] py-2.5 pl-10 pr-4 text-[13px] text-[#44364d] placeholder-[#b2a6b8] outline-none transition focus:border-[#efa0c5] focus:bg-white"
              />
            </div>
          </div>

          <div>
            <label className="mb-2 block text-[12px] font-semibold text-[#44364d]">
              Estimasi Durasi Pengerjaan <span className="text-[#e16b9c]">*</span>
            </label>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-[1fr_175px]">
              <div className="relative">
                <Clock
                  size={15}
                  className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#9c91a1]"
                />
                <input
                  type="number"
                  min="1"
                  required
                  value={durationValue}
                  onChange={(e) => setDurationValue(e.target.value)}
                  placeholder="Contoh: 2"
                  className="w-full rounded-xl border border-[#f2e8ef] bg-[#fffbfe] py-2.5 pl-10 pr-4 text-[13px] text-[#44364d] placeholder-[#b2a6b8] outline-none transition focus:border-[#efa0c5] focus:bg-white"
                />
              </div>

              <select
                value={durationUnit}
                onChange={(e) => setDurationUnit(e.target.value)}
                className="w-full rounded-xl border border-[#f2e8ef] bg-[#fffbfe] px-3.5 py-2.5 text-[13px] text-[#44364d] outline-none transition focus:border-[#efa0c5] focus:bg-white"
              >
                <option value="Jam">Jam</option>
                <option value="Menit">Menit</option>
              </select>
            </div>
            <p className="mt-1.5 text-[11px] text-[#9c91a1]">
              Perkiraan waktu yang kamu butuhkan untuk menyelesaikan tugas ini.
            </p>
          </div>

          <div>
            <label className="mb-2 block text-[12px] font-semibold text-[#44364d]">
              Deadline <span className="text-[#e16b9c]">*</span>
            </label>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <span className="mb-1.5 block text-[11px] text-[#887b91]">Tanggal Deadline</span>
                <input
                  type="date"
                  required
                  value={deadlineDate}
                  onChange={(e) => setDeadlineDate(e.target.value)}
                  className="w-full rounded-xl border border-[#f2e8ef] bg-[#fffbfe] px-3.5 py-2.5 text-[13px] text-[#44364d] outline-none transition focus:border-[#efa0c5] focus:bg-white"
                />
              </div>

              <div>
                <span className="mb-1.5 block text-[11px] text-[#887b91]">Jam Deadline</span>
                <input
                  type="time"
                  value={deadlineTime}
                  onChange={(e) => setDeadlineTime(e.target.value)}
                  className="w-full rounded-xl border border-[#f2e8ef] bg-[#fffbfe] px-3.5 py-2.5 text-[13px] text-[#44364d] outline-none transition focus:border-[#efa0c5] focus:bg-white"
                />
              </div>
            </div>
          </div>

          <div>
            <div className="mb-2 flex items-center justify-between">
              <label className="text-[12px] font-semibold text-[#44364d]">
                Keterangan Tugas <span className="font-normal text-[#9c91a1]">(Opsional)</span>
              </label>
              <span className="text-[11px] text-[#9c91a1]">{description.length} / 300</span>
            </div>
            <textarea
              rows={4}
              maxLength={300}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Tuliskan detail atau informasi tambahan mengenai tugas ini..."
              className="w-full resize-none rounded-xl border border-[#f2e8ef] bg-[#fffbfe] p-3.5 text-[13px] text-[#44364d] placeholder-[#b2a6b8] outline-none transition focus:border-[#efa0c5] focus:bg-white"
            />
          </div>
        </div>

        <div className="mt-7 flex items-center justify-end gap-2.5 border-t border-[#f4eaf1] pt-5">
          <button
            type="button"
            onClick={onCancel}
            className="rounded-xl border border-[#f2e8ef] bg-white px-5 py-2.5 text-[12px] font-semibold text-[#6f6078] transition hover:bg-[#fff7fa]"
          >
            Batal
          </button>
          <button
            type="submit"
            className="inline-flex items-center gap-2 rounded-xl bg-[#f3c6db] px-5 py-2.5 text-[12px] font-semibold text-[#492d40] transition hover:bg-[#efa0c5]"
          >
            <Save size={14} /> Simpan Tugas
          </button>
        </div>
      </form>
    </div>
  )
}