import { useEffect, useRef, useState } from 'react'
import { X } from 'lucide-react'

export default function TodoModal({ isOpen, onClose, onSave, editingTask }) {
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [priority, setPriority] = useState('Sedang')
  const [duration, setDuration] = useState('30 menit')
  const [deadline, setDeadline] = useState('2026-12-08, 10:00')
  const [isClosing, setIsClosing] = useState(false)

  const backdropRef = useRef(null)
  const modalRef = useRef(null)

  useEffect(() => {
    if (editingTask) {
      setTitle(editingTask.title || '')
      setDescription(editingTask.description || '')
      setPriority(editingTask.priority || 'Sedang')
      setDuration(editingTask.duration || '30 menit')
      setDeadline(editingTask.deadline || '')
    } else {
      setTitle('')
      setDescription('')
      setPriority('Sedang')
      setDuration('30 menit')
      setDeadline('2026-12-08, 10:00')
    }
  }, [editingTask, isOpen])

  useEffect(() => {
    if (!isOpen) {
      setIsClosing(false)
      return
    }

    const backdropEl = backdropRef.current
    const modalEl = modalRef.current
    const animations = []

    if (backdropEl) {
      animations.push(
        backdropEl.animate(
          [{ opacity: 0 }, { opacity: 1 }],
          { duration: 200, easing: 'ease-out', fill: 'forwards' }
        )
      )
    }

    if (modalEl) {
      animations.push(
        modalEl.animate(
          [
            { opacity: 0, transform: 'translateY(14px) scale(0.96)' },
            { opacity: 1, transform: 'translateY(0px) scale(1)' },
          ],
          {
            duration: 260,
            easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
            fill: 'forwards',
          }
        )
      )
    }

    return () => {
      animations.forEach((anim) => anim.cancel())
    }
  }, [isOpen])

  if (!isOpen) return null

  const handleAnimatedClose = (afterClose) => {
    if (isClosing) return
    setIsClosing(true)

    const backdropEl = backdropRef.current
    const modalEl = modalRef.current

    if (backdropEl) {
      backdropEl.animate(
        [{ opacity: 1 }, { opacity: 0 }],
        { duration: 180, easing: 'ease-in', fill: 'forwards' }
      )
    }

    if (!modalEl) {
      setIsClosing(false)
      onClose?.()
      afterClose?.()
      return
    }

    const modalAnim = modalEl.animate(
      [
        { opacity: 1, transform: 'translateY(0px) scale(1)' },
        { opacity: 0, transform: 'translateY(10px) scale(0.96)' },
      ],
      {
        duration: 180,
        easing: 'cubic-bezier(0.4, 0, 1, 1)',
        fill: 'forwards',
      }
    )

    modalAnim.onfinish = () => {
      setIsClosing(false)
      onClose?.()
      afterClose?.()
    }
  }

  const shakeModal = () => {
    const modalEl = modalRef.current
    if (!modalEl) return

    modalEl.animate(
      [
        { transform: 'translateX(0px)' },
        { transform: 'translateX(-7px)' },
        { transform: 'translateX(7px)' },
        { transform: 'translateX(-4px)' },
        { transform: 'translateX(4px)' },
        { transform: 'translateX(0px)' },
      ],
      {
        duration: 300,
        easing: 'ease-in-out',
      }
    )
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    if (!title.trim()) {
      shakeModal()
      return
    }

    const savedPayload = {
      id: editingTask ? editingTask.id : Date.now(),
      title: title.trim(),
      description: description.trim(),
      priority,
      duration,
      deadline,
      completed: editingTask ? editingTask.completed : false,
    }

    handleAnimatedClose(() => {
      onSave?.(savedPayload)
    })
  }

  const fieldClass =
    'form-input border border-[#D99BA8]/75 bg-[#faf9f7] text-[#2A3D34] placeholder:text-[#2A3D34]/45 transition focus:border-[#D99BA8] focus:bg-[#F5F4F2] focus:ring-2 focus:ring-[#F4D6DC]'

  return (
    <div
      ref={backdropRef}
      style={{ backgroundColor: 'rgba(42, 61, 52, 0.35)' }}
      className="modal-backdrop"
      onClick={() => handleAnimatedClose()}
    >
      <div
        ref={modalRef}
        style={{ backgroundColor: '#F5F4F2', color: '#2A3D34' }}
        className="task-modal border border-[#D99BA8]/80 shadow-[0_14px_38px_rgba(42,61,52,0.12)]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-4 flex items-center justify-between border-b border-dashed border-[#D99BA8]/80 pb-3">
          <h2 className="text-[16px] font-bold tracking-tight text-[#2A3D34]">
            {editingTask ? 'Edit Tugas' : 'Tambah Tugas Baru'}
          </h2>
          <button
            type="button"
            onClick={() => handleAnimatedClose()}
            className="cursor-pointer rounded-full p-1 text-[#2A3D34]/70 transition hover:bg-[#F4D6DC]/65 hover:text-[#2A3D34]"
            aria-label="Tutup modal"
          >
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3.5">
          <div>
            <label className="form-label text-[#2A3D34]">Nama Tugas</label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Contoh: Menyusun Laporan Mingguan"
              className={fieldClass}
            />
          </div>

          <div>
            <label className="form-label text-[#2A3D34]">Keterangan</label>
            <input
              type="text"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Detail singkat tugas..."
              className={fieldClass}
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="form-label text-[#2A3D34]">Prioritas</label>
              <select
                value={priority}
                onChange={(e) => setPriority(e.target.value)}
                className={fieldClass}
              >
                <option value="Sangat Mendesak">Sangat Mendesak</option>
                <option value="Mendesak">Mendesak</option>
                <option value="Sedang">Sedang</option>
                <option value="Rendah">Rendah</option>
              </select>
            </div>

            <div>
              <label className="form-label text-[#2A3D34]">Estimasi Waktu</label>
              <input
                type="text"
                value={duration}
                onChange={(e) => setDuration(e.target.value)}
                placeholder="45 menit"
                className={fieldClass}
              />
            </div>
          </div>

          <div>
            <label className="form-label text-[#2A3D34]">Jadwal / Tenggat</label>
            <input
              type="text"
              value={deadline}
              onChange={(e) => setDeadline(e.target.value)}
              placeholder="2026-12-08, 14:00"
              className={fieldClass}
            />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={(e) => {
                e.currentTarget.animate(
                  [{ transform: 'scale(0.95)' }, { transform: 'scale(1)' }],
                  { duration: 150, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' }
                )
                handleAnimatedClose()
              }}
              style={{ backgroundColor: '#F5F4F2' }}
              className="cursor-pointer rounded-full border border-[#D99BA8]/80 px-4 py-2 text-[12px] font-medium text-[#2A3D34]/80 transition hover:bg-[#F4D6DC]/55 hover:text-[#2A3D34]"
            >
              Batal
            </button>
            <button
              type="submit"
              onClick={(e) => {
                e.currentTarget.animate(
                  [{ transform: 'scale(0.95)' }, { transform: 'scale(1)' }],
                  { duration: 150, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' }
                )
              }}
              style={{ backgroundColor: '#2A3D34', color: '#F5F4F2' }}
              className="primary-button cursor-pointer transition hover:opacity-95"
            >
              Simpan Tugas
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}