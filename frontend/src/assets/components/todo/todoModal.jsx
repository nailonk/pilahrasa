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

  return (
    <div
      ref={backdropRef}
      className="modal-backdrop"
      onClick={() => handleAnimatedClose()}
    >
      <div
        ref={modalRef}
        className="task-modal"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-[16px] font-bold text-[#3d3047]">
            {editingTask ? 'Edit Tugas' : 'Tambah Tugas Baru'}
          </h2>
          <button
            type="button"
            onClick={() => handleAnimatedClose()}
            className="cursor-pointer rounded-full p-1 text-[#887b91] transition hover:bg-[#fff2f7] hover:text-[#44364d]"
            aria-label="Tutup modal"
          >
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3.5">
          <div>
            <label className="form-label">Nama Tugas</label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Contoh: Menyusun Laporan Mingguan"
              className="form-input"
            />
          </div>

          <div>
            <label className="form-label">Keterangan</label>
            <input
              type="text"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Detail singkat tugas..."
              className="form-input"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="form-label">Prioritas</label>
              <select
                value={priority}
                onChange={(e) => setPriority(e.target.value)}
                className="form-input"
              >
                <option value="Sangat Mendesak">Sangat Mendesak</option>
                <option value="Mendesak">Mendesak</option>
                <option value="Sedang">Sedang</option>
                <option value="Rendah">Rendah</option>
              </select>
            </div>

            <div>
              <label className="form-label">Estimasi Waktu</label>
              <input
                type="text"
                value={duration}
                onChange={(e) => setDuration(e.target.value)}
                placeholder="45 menit"
                className="form-input"
              />
            </div>
          </div>

          <div>
            <label className="form-label">Jadwal / Tenggat</label>
            <input
              type="text"
              value={deadline}
              onChange={(e) => setDeadline(e.target.value)}
              placeholder="2026-12-08, 14:00"
              className="form-input"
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
              className="cursor-pointer rounded-full border border-[#f2e8ef] px-4 py-2 text-[12px] font-medium text-[#776a80] transition hover:bg-[#fff7fa]"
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
              className="primary-button cursor-pointer"
            >
              Simpan Tugas
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}