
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
    'w-full rounded-xl border border-[#f1dce8] bg-[#fffafd] px-4 py-3 text-sm text-[#493747] placeholder:text-[#b9a7b3] outline-none transition-all duration-200 focus:border-[#e99abd] focus:bg-white focus:ring-4 focus:ring-[#f3c6db]/30'

  const labelClass =
    'mb-2 block text-[13px] font-semibold text-[#594454]'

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
          className="mb-5 inline-flex items-center gap-2 rounded-lg px-2 py-1.5 text-xs font-medium text-[#a16c88] transition hover:bg-[#fff0f6]"
        >
          <ArrowLeft size={15} />
          Kembali ke daftar tugas
        </button>

        <div className="flex items-start gap-4">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#fbe4ef] text-[#c76f99]">
            <ClipboardList size={23} />
          </div>

          <div>
            <h1 className="text-2xl font-bold tracking-tight text-[#493747] sm:text-[27px]">
              {editingTask ? 'Edit Tugas' : 'Tambah Tugas Baru'}
            </h1>
            <p className="mt-1 text-sm text-[#9a8493]">
              Atur detail dan jadwal tugasmu agar lebih terorganisir.
            </p>
          </div>
        </div>
      </div>

      {/* Form */}
      <form
        ref={formRef}
        onSubmit={handleSubmit}
        className="overflow-hidden rounded-2xl border border-[#f1dce8] bg-white shadow-[0_8px_30px_rgba(166,91,129,0.07)]"
      >
        <div className="space-y-6 p-5 sm:p-7">
          {/* Nama tugas */}
          <div data-animate="form-item">
            <label className={labelClass}>
              Nama Tugas <span className="text-[#dc79a5]">*</span>
            </label>

            <div className="relative">
              <ClipboardList
                size={17}
                className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-[#c18ca6]"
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
              <span className="text-[#dc79a5]">*</span>
            </label>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-[1fr_150px]">
              <div className="relative">
                <Clock
                  size={17}
                  className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-[#c18ca6]"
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

            <p className="mt-2 text-xs text-[#a994a1]">
              Perkiraan waktu yang dibutuhkan untuk menyelesaikan tugas.
            </p>
          </div>

          {/* Deadline */}
          <div data-animate="form-item">
            <label className={labelClass}>
              Deadline <span className="text-[#dc79a5]">*</span>
            </label>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <span className="mb-2 flex items-center gap-2 text-xs font-medium text-[#917b89]">
                  <CalendarDays size={14} />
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
                <span className="mb-2 flex items-center gap-2 text-xs font-medium text-[#917b89]">
                  <Clock size={14} />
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
              <label className="flex items-center gap-2 text-[13px] font-semibold text-[#594454]">
                <FileText size={15} className="text-[#c18ca6]" />
                Keterangan Tugas
                <span className="font-normal text-[#a994a1]">
                  (Opsional)
                </span>
              </label>

              <span className="text-xs text-[#ad98a5]">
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
          className="flex flex-col-reverse gap-3 border-t border-[#f5e8ef] bg-[#fffafd] px-5 py-5 sm:flex-row sm:justify-end sm:px-7"
        >
          <button
            type="button"
            onClick={onCancel}
            className="rounded-xl border border-[#eedce6] bg-white px-6 py-3 text-sm font-semibold text-[#806b79] transition hover:border-[#e7b6ce] hover:bg-[#fff4f8]"
          >
            Batal
          </button>

          <button
            type="submit"
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#e9a6c4] px-6 py-3 text-sm font-semibold text-[#59384a] shadow-[0_4px_12px_rgba(220,137,176,0.2)] transition hover:-translate-y-0.5 hover:bg-[#e391b7] hover:shadow-[0_6px_16px_rgba(220,137,176,0.28)] active:translate-y-0"
          >
            <Save size={16} />
            {editingTask ? 'Simpan Perubahan' : 'Simpan Tugas'}
          </button>
        </div>
      </form>
    </div>
  )
}
