import { useEffect, useRef, useState } from 'react'
import {
  ClipboardList,
  Clock,
  Save,
  CalendarDays,
  FileText,
  ArrowLeft,
} from 'lucide-react'

export default function TodoFormPage({ onCancel, onSave, editingTask }) {
  const [title, setTitle] = useState('')
  const [durationValue, setDurationValue] = useState('')
  const [durationUnit, setDurationUnit] = useState('Jam')
  const [deadlineDate, setDeadlineDate] = useState('')
  const [deadlineTime, setDeadlineTime] = useState('')
  const [description, setDescription] = useState('')

  const containerRef = useRef(null)
  const formRef = useRef(null)

  useEffect(() => {
    const rootEl = containerRef.current
    if (!rootEl) return

    const targets = rootEl.querySelectorAll('[data-animate="form-item"]')
    const animations = []

    targets.forEach((item, index) => {
      const animation = item.animate(
        [
          { opacity: 0, transform: 'translateY(12px)' },
          { opacity: 1, transform: 'translateY(0)' },
        ],
        {
          duration: 400,
          delay: index * 55,
          easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
          fill: 'both',
        }
      )
      animations.push(animation)
    })

    return () => animations.forEach((animation) => animation.cancel())
  }, [editingTask])

  useEffect(() => {
    if (editingTask) {
      setTitle(editingTask.title || '')
      setDescription(editingTask.description || '')

      if (editingTask.duration) {
        const parts = editingTask.duration.split(' ')
        setDurationValue(parts[0] || '')

        if (parts[1]) {
          const unit =
            parts[1].charAt(0).toUpperCase() +
            parts[1].slice(1).toLowerCase()

          setDurationUnit(
            unit === 'Jam' || unit === 'Menit' ? unit : 'Menit'
          )
        }
      }

      if (editingTask.deadline?.includes(',')) {
        const [date, time] = editingTask.deadline
          .split(',')
          .map((value) => value.trim())

        setDeadlineDate(date || '')
        setDeadlineTime(time || '')
      } else if (editingTask.deadline) {
        setDeadlineDate(editingTask.deadline)
        setDeadlineTime('')
      }
    } else {
      setTitle('')
      setDurationValue('')
      setDurationUnit('Jam')
      setDeadlineDate('')
      setDeadlineTime('')
      setDescription('')
    }
  }, [editingTask])

  const shakeForm = () => {
    formRef.current?.animate(
      [
        { transform: 'translateX(0)' },
        { transform: 'translateX(-6px)' },
        { transform: 'translateX(6px)' },
        { transform: 'translateX(-4px)' },
        { transform: 'translateX(4px)' },
        { transform: 'translateX(0)' },
      ],
      { duration: 300, easing: 'ease-in-out' }
    )
  }

  const handleSubmit = (e) => {
    e.preventDefault()

    if (!title.trim() || !durationValue || !deadlineDate) {
      shakeForm()
      return
    }

    const formattedDuration =
      `${durationValue} ${durationUnit.toLowerCase()}`

    const formattedDeadline =
      `${deadlineDate}${deadlineTime ? `, ${deadlineTime}` : ''}`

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

  const inputClass =
    'w-full rounded-xl border border-[#D99BA8]/75 bg-[#faf9f7] px-4 py-3 text-sm text-[#2A3D34] placeholder:text-[#2A3D34]/45 outline-none transition-all duration-200 focus:border-[#D99BA8] focus:bg-[#F5F4F2] focus:ring-3 focus:ring-[#F4D6DC]/75'

  const labelClass =
    'mb-2 block text-[13px] font-semibold text-[#2A3D34]'

  return (
    <div
      ref={containerRef}
      className="mx-auto w-full max-w-[760px] py-3 sm:py-5"
    >
      {/* Header */}
      <div data-animate="form-item" className="mb-6">
        <button
          type="button"
          onClick={onCancel}
          className="mb-5 inline-flex items-center gap-2 rounded-xl px-2.5 py-1.5 text-xs font-medium text-[#2A3D34]/80 transition hover:bg-[#F4D6DC]/55 hover:text-[#2A3D34]"
        >
          <ArrowLeft size={15} className="text-[#788E6C]" />
          Kembali ke daftar tugas
        </button>

        <div className="flex items-start gap-4">
          <div
            style={{ backgroundColor: 'rgba(244, 214, 220, 0.55)' }}
            className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-[#D99BA8]/80 text-[#2A3D34]"
          >
            <ClipboardList size={23} />
          </div>

          <div>
            <h1 className="text-2xl font-bold tracking-tight text-[#2A3D34] sm:text-[27px]">
              {editingTask ? 'Edit Tugas' : 'Tambah Tugas Baru'}
            </h1>
            <p className="mt-1 text-sm text-[#2A3D34]/75">
              Atur detail dan jadwal tugasmu agar lebih terorganisir.
            </p>
          </div>
        </div>
      </div>

      {/* Form */}
      <form
        ref={formRef}
        onSubmit={handleSubmit}
        style={{ backgroundColor: '#F5F4F2' }}
        className="overflow-hidden rounded-2xl border border-[#D99BA8]/75 shadow-[0_8px_28px_rgba(42,61,52,0.05)]"
      >
        <div className="space-y-6 p-5 sm:p-7">
          {/* Nama tugas */}
          <div data-animate="form-item">
            <label className={labelClass}>
              Nama Tugas <span className="text-[#D99BA8]">*</span>
            </label>

            <div className="relative">
              <ClipboardList
                size={17}
                className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-[#788E6C]"
              />

              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Contoh: Menyelesaikan laporan proyek"
                className={`${inputClass} pl-11`}
              />
            </div>
          </div>

          {/* Durasi */}
          <div data-animate="form-item">
            <label className={labelClass}>
              Estimasi Durasi Pengerjaan{' '}
              <span className="text-[#D99BA8]">*</span>
            </label>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-[1fr_150px]">
              <div className="relative">
                <Clock
                  size={17}
                  className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-[#788E6C]"
                />

                <input
                  type="number"
                  min="1"
                  required
                  value={durationValue}
                  onChange={(e) => setDurationValue(e.target.value)}
                  placeholder="Masukkan durasi"
                  className={`${inputClass} pl-11`}
                />
              </div>

              <select
                value={durationUnit}
                onChange={(e) => setDurationUnit(e.target.value)}
                className={inputClass}
              >
                <option value="Jam">Jam</option>
                <option value="Menit">Menit</option>
              </select>
            </div>

            <p className="mt-2 text-xs text-[#2A3D34]/65">
              Perkiraan waktu yang dibutuhkan untuk menyelesaikan tugas.
            </p>
          </div>

          {/* Deadline */}
          <div data-animate="form-item">
            <label className={labelClass}>
              Deadline <span className="text-[#D99BA8]">*</span>
            </label>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <span className="mb-2 flex items-center gap-2 text-xs font-medium text-[#2A3D34]/75">
                  <CalendarDays size={14} className="text-[#788E6C]" />
                  Tanggal Deadline
                </span>

                <input
                  type="date"
                  required
                  value={deadlineDate}
                  onChange={(e) => setDeadlineDate(e.target.value)}
                  className={inputClass}
                />
              </div>

              <div>
                <span className="mb-2 flex items-center gap-2 text-xs font-medium text-[#2A3D34]/75">
                  <Clock size={14} className="text-[#788E6C]" />
                  Jam Deadline
                </span>

                <input
                  type="time"
                  value={deadlineTime}
                  onChange={(e) => setDeadlineTime(e.target.value)}
                  className={inputClass}
                />
              </div>
            </div>
          </div>

          {/* Deskripsi */}
          <div data-animate="form-item">
            <div className="mb-2 flex items-center justify-between gap-3">
              <label className="flex items-center gap-2 text-[13px] font-semibold text-[#2A3D34]">
                <FileText size={15} className="text-[#788E6C]" />
                Keterangan Tugas
                <span className="font-normal text-[#2A3D34]/60">
                  (Opsional)
                </span>
              </label>

              <span className="text-xs text-[#2A3D34]/60">
                {description.length}/300
              </span>
            </div>

            <textarea
              rows={4}
              maxLength={300}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Tuliskan detail atau informasi tambahan mengenai tugas ini..."
              className={`${inputClass} min-h-[110px] resize-y`}
            />
          </div>
        </div>

        {/* Footer */}
        <div
          data-animate="form-item"
          style={{ backgroundColor: 'rgba(244, 214, 220, 0.25)' }}
          className="flex flex-col-reverse gap-3 border-t border-[#D99BA8]/65 px-5 py-5 sm:flex-row sm:justify-end sm:px-7"
        >
          <button
            type="button"
            onClick={onCancel}
            style={{ backgroundColor: '#F5F4F2' }}
            className="rounded-xl border border-[#D99BA8]/80 px-6 py-3 text-sm font-semibold text-[#2A3D34]/80 transition hover:bg-[#F4D6DC]/55 hover:text-[#2A3D34]"
          >
            Batal
          </button>

          <button
            type="submit"
            style={{ backgroundColor: '#2A3D34', color: '#F5F4F2' }}
            className="inline-flex items-center justify-center gap-2 rounded-xl px-6 py-3 text-sm font-semibold shadow-[0_4px_12px_rgba(42,61,52,0.16)] transition hover:-translate-y-0.5 hover:opacity-95 active:translate-y-0"
          >
            <Save size={16} />
            {editingTask ? 'Simpan Perubahan' : 'Simpan Tugas'}
          </button>
        </div>
      </form>
    </div>
  )
}