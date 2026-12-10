import { useState, useEffect, useRef, useCallback } from 'react'
import { Play, RotateCcw, Pause } from 'lucide-react'
import { apiFetch } from '../../../lib/api' // sesuaikan path dengan lokasi file ini

export default function PomodoroTimerCard({ task = null, onSessionCompleted }) {
  const [mode, setMode] = useState('focus') // 'focus' | 'shortBreak' | 'longBreak'
  const [durations, setDurations] = useState({ focus: 25, shortBreak: 5, longBreak: 15 })
  const [timeLeft, setTimeLeft] = useState(25 * 60)
  const [isRunning, setIsRunning] = useState(false)

  const sessionIdRef = useRef(null) // id sesi di backend yang sedang berjalan
  const sessionTaskIdRef = useRef(null)
  const isStartingRef = useRef(false)

  const taskId = task?.id ?? null
  const taskMinutes =
    Number(task?.duration_task) > 0 ? Math.round(Number(task.duration_task)) : null

  // Batalkan sesi yang sedang berjalan di backend (jika ada)
  const cancelSession = useCallback(() => {
    const id = sessionIdRef.current
    sessionIdRef.current = null
    if (!id) return

    apiFetch(`/session/sessions/${id}`, {
      method: 'PATCH',
      body: JSON.stringify({ status: 'cancelled' }),
    }).catch((err) => console.error('CANCEL SESSION ERROR:', err))
  }, [])

  // Durasi fokus mengikuti durasi tugas yang dipilih
  useEffect(() => {
    if (!taskMinutes) return
    setDurations((prev) =>
      prev.focus === taskMinutes ? prev : { ...prev, focus: taskMinutes }
    )
  }, [taskId, taskMinutes])

  // Ubah waktu saat mode, durasi, atau tugas diganti
  useEffect(() => {
    cancelSession()

    let minutes = durations.focus
    if (mode === 'shortBreak') minutes = durations.shortBreak
    if (mode === 'longBreak') minutes = durations.longBreak
    setTimeLeft(minutes * 60)
    setIsRunning(false)
  }, [mode, durations, taskId, cancelSession])

  // Batalkan sesi yang masih berjalan jika halaman ditinggalkan
  useEffect(() => () => cancelSession(), [cancelSession])

  // Logika Timer Berjalan
  useEffect(() => {
    if (!isRunning || timeLeft <= 0) return undefined

    const timer = setInterval(() => {
      setTimeLeft((prev) => prev - 1)
    }, 1000)

    return () => clearInterval(timer)
  }, [isRunning, timeLeft])

  // Timer habis: tutup sesi fokus -> backend menandai tugas 'done'
  useEffect(() => {
    if (!isRunning || timeLeft !== 0) return

    setIsRunning(false)
    if (mode !== 'focus') return

    const id = sessionIdRef.current
    if (!id) return

    const finishedTaskId = sessionTaskIdRef.current
    sessionIdRef.current = null

    apiFetch(`/session/sessions/${id}`, {
      method: 'PATCH',
      body: JSON.stringify({ status: 'completed' }),
    })
      .then(() => onSessionCompleted?.(finishedTaskId))
      .catch((err) => {
        console.error('FINISH SESSION ERROR:', err)
        alert(err.message || 'Gagal menyelesaikan sesi')
      })
  }, [isRunning, timeLeft, mode, onSessionCompleted])

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60)
    const secs = seconds % 60
    return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`
  }

  const handleDurationChange = (type, val) => {
    const num = Math.max(1, Number(val) || 0)
    setDurations((prev) => ({ ...prev, [type]: num }))
  }

  const handleToggle = async () => {
    if (isRunning) {
      setIsRunning(false)
      return
    }

    if (timeLeft <= 0 || isStartingRef.current) return

    // Mulai sesi fokus di backend saat pertama kali dijalankan
    if (mode === 'focus' && task && !sessionIdRef.current) {
      isStartingRef.current = true
      try {
        const json = await apiFetch('/session/sessions', {
          method: 'POST',
          body: JSON.stringify({ task_id: task.id, session_type: 'focus' }),
        })
        sessionIdRef.current = json.data.id
        sessionTaskIdRef.current = task.id
      } catch (err) {
        console.error('START SESSION ERROR:', err)
        alert(err.message || 'Gagal memulai sesi')
        return
      } finally {
        isStartingRef.current = false
      }
    }

    setIsRunning(true)
  }

  const handleReset = () => {
    cancelSession()
    setIsRunning(false)
    let minutes = durations.focus
    if (mode === 'shortBreak') minutes = durations.shortBreak
    if (mode === 'longBreak') minutes = durations.longBreak
    setTimeLeft(minutes * 60)
  }

  return (
    <div className="panel p-6 flex flex-col">
      {/* Tombol Switch Mode (Waktu Fokus / Istirahat) */}
      <div className="mx-auto w-full max-w-md flex rounded-xl bg-[#fcf2f6] p-1.5 border border-[#f5d9e5]">
        <button
          type="button"
          onClick={() => setMode('focus')}
          className={`flex-1 rounded-xl py-2 text-[12px] font-medium transition ${
            mode === 'focus' ? 'bg-white text-[#44364d] shadow-sm font-semibold' : 'text-[#887b91]'
          }`}
        >
          Waktu Fokus
        </button>
        <button
          type="button"
          onClick={() => setMode('shortBreak')}
          className={`flex-1 rounded-xl py-2 text-[12px] font-medium transition ${
            mode === 'shortBreak' ? 'bg-white text-[#44364d] shadow-sm font-semibold' : 'text-[#887b91]'
          }`}
        >
          Istirahat Pendek
        </button>
        <button
          type="button"
          onClick={() => setMode('longBreak')}
          className={`flex-1 rounded-xl py-2 text-[12px] font-medium transition ${
            mode === 'longBreak' ? 'bg-white text-[#44364d] shadow-sm font-semibold' : 'text-[#887b91]'
          }`}
        >
          Istirahat Panjang
        </button>
      </div>

      {/* Lingkaran Timer */}
      <div className="my-8 flex flex-col items-center justify-center">
        <div className="relative flex h-52 w-52 items-center justify-center rounded-full border-[10px] border-[#efa0c5] bg-white shadow-[0_4px_20px_rgba(239,160,197,0.15)]">
          <div className="text-center">
            <h2 className="text-[42px] font-extrabold tracking-tight text-[#3d3047]">
              {formatTime(timeLeft)}
            </h2>
            <p className="text-[12px] font-medium text-[#887b91]">
              {mode === 'focus' ? 'Sesi Fokus' : 'Waktu Istirahat'}
            </p>
          </div>
        </div>
      </div>

      {/* Tombol Kontrol (Mulai & Reset) */}
      <div className="flex items-center justify-center gap-3">
        <button
          type="button"
          onClick={handleToggle}
          className="inline-flex items-center gap-2 rounded-full bg-[#efa0c5] px-7 py-2.5 text-[13px] font-semibold text-[#492d40] shadow-sm transition hover:bg-[#e98bb8]"
        >
          {isRunning ? <Pause size={15} /> : <Play size={15} />}
          {isRunning ? 'Jeda' : 'Mulai'}
        </button>
        <button
          type="button"
          onClick={handleReset}
          className="inline-flex items-center gap-2 rounded-full border border-[#f2e8ef] bg-white px-6 py-2.5 text-[13px] font-semibold text-[#776a80] transition hover:bg-[#fff7fa]"
        >
          <RotateCcw size={14} /> Reset
        </button>
      </div>

      {/* Pengaturan Durasi Menit */}
      <div className="mt-8 border-t border-[#f4eaf1] pt-5">
        <div className="mb-3 flex items-center justify-between">
          <h3 className="text-[13px] font-semibold text-[#44364d]">Pengaturan Durasi (Menit)</h3>
          <span className="text-[11px] text-[#9c91a1]">Otomatis tersimpan</span>
        </div>
        <div className="grid grid-cols-3 gap-3">
          <div>
            <label className="mb-1 block text-[11px] text-[#887b91]">Waktu Fokus</label>
            <input
              type="number"
              value={durations.focus}
              readOnly={Boolean(taskMinutes)}
              onChange={(e) => handleDurationChange('focus', e.target.value)}
              className="w-full rounded-xl border border-[#f2e8ef] bg-[#fffbfe] px-3.5 py-2 text-[13px] text-[#44364d] outline-none focus:border-[#efa0c5]"
            />
          </div>
          <div>
            <label className="mb-1 block text-[11px] text-[#887b91]">Istirahat Pendek</label>
            <input
              type="number"
              value={durations.shortBreak}
              onChange={(e) => handleDurationChange('shortBreak', e.target.value)}
              className="w-full rounded-xl border border-[#f2e8ef] bg-[#fffbfe] px-3.5 py-2 text-[13px] text-[#44364d] outline-none focus:border-[#efa0c5]"
            />
          </div>
          <div>
            <label className="mb-1 block text-[11px] text-[#887b91]">Istirahat Panjang</label>
            <input
              type="number"
              value={durations.longBreak}
              onChange={(e) => handleDurationChange('longBreak', e.target.value)}
              className="w-full rounded-xl border border-[#f2e8ef] bg-[#fffbfe] px-3.5 py-2 text-[13px] text-[#44364d] outline-none focus:border-[#efa0c5]"
            />
          </div>
        </div>
      </div>
    </div>
  )
}