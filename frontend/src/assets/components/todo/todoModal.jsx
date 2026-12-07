import { useEffect, useState } from 'react'
import { X } from 'lucide-react'

export default function TodoModal({ isOpen, onClose, onSave, editingTask }) {
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [priority, setPriority] = useState('Sedang')
  const [duration, setDuration] = useState('30 menit')
  const [deadline, setDeadline] = useState('2026-12-08, 10:00')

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

  if (!isOpen) return null

  const handleSubmit = (e) => {
    e.preventDefault()
    if (!title.trim()) return
    onSave({
      id: editingTask ? editingTask.id : Date.now(),
      title: title.trim(),
      description: description.trim(),
      priority,
      duration,
      deadline,
      completed: editingTask ? editingTask.completed : false,
    })
    onClose()
  }

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="task-modal" onClick={(e) => e.stopPropagation()}>
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-[16px] font-bold text-[#3d3047]">
            {editingTask ? 'Edit Tugas' : 'Tambah Tugas Baru'}
          </h2>
          <button type="button" onClick={onClose} className="text-[#887b91] hover:text-[#44364d]">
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
              onClick={onClose}
              className="rounded-full border border-[#f2e8ef] px-4 py-2 text-[12px] font-medium text-[#776a80]"
            >
              Batal
            </button>
            <button type="submit" className="primary-button">
              Simpan Tugas
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}