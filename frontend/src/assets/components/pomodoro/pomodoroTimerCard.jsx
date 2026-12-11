import { useState, useEffect, useRef, useCallback } from 'react'
import { Play, RotateCcw, Pause } from 'lucide-react'
import { apiFetch } from '../../../lib/api' // sesuaikan path

const TABS = [
  { type: 'focus', label: 'Waktu Fokus' },
  { type: 'short_break', label: 'Istirahat Pendek' },
  { type: 'long_break', label: 'Istirahat Panjang' },
]

<<<<<<< HEAD
=======
// Hitung posisi segmen & sisa detik segmen aktif berdasarkan elapsedSeconds sejak started_at
function computePositionFromElapsed(timeline, elapsedSeconds) {
  if (!timeline.length) {
    return { segIndex: 0, segTimeLeft: 25 * 60, isFinishedAll: false }
  }

  let remainingElapsed = Math.max(0, Math.floor(elapsedSeconds))

  for (let i = 0; i < timeline.length; i++) {
    const segDurationSec = Math.max(0, Number(timeline[i].durationMinutes) || 0) * 60
    if (remainingElapsed < segDurationSec) {
      return {
        segIndex: i,
        segTimeLeft: segDurationSec - remainingElapsed,
        isFinishedAll: false,
      }
    }
    remainingElapsed -= segDurationSec
  }

  // Seluruh durasi timeline sudah terlewati
  return {
    segIndex: timeline.length - 1,
    segTimeLeft: 0,
    isFinishedAll: true,
  }
}

>>>>>>> dd2a1ad (Upload perbaikan UI/UX Landing Page)
export default function PomodoroTimerCard({ task = null, onSessionCompleted }) {
  const timeline = task?.break_plan?.timeline ?? []
  const plan = task?.break_plan
  const taskId = task?.id ?? null
  const totalMinutes = plan?.sessionDurationMinutes ?? 0

  const [segIndex, setSegIndex] = useState(0)
  const [timeLeft, setTimeLeft] = useState((timeline[0]?.durationMinutes ?? 25) * 60)
  const [isRunning, setIsRunning] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)

  const sessionIdRef = useRef(null)
  const isStartingRef = useRef(false)
  const endAtRef = useRef(0)

  const currentSeg = timeline[segIndex]
  const mode = currentSeg?.type ?? 'focus'

<<<<<<< HEAD
  const cancelSession = useCallback(() => {
    const id = sessionIdRef.current
    sessionIdRef.current = null
    if (!id) return
    apiFetch(`/session/${id}`, {
      method: 'PATCH',
      body: JSON.stringify({ status: 'cancelled' }),
    }).catch((err) => console.error('CANCEL SESSION ERROR:', err))
  }, [])

  // Ganti tugas / durasi berubah -> batalkan sesi lama, reset ke awal
  useEffect(() => {
    cancelSession()
    setSegIndex(0)
    setIsRunning(false)
    setTimeLeft((task?.break_plan?.timeline?.[0]?.durationMinutes ?? 25) * 60)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [taskId, totalMinutes, cancelSession])

  // Batalkan sesi yang masih berjalan jika halaman ditinggalkan
  useEffect(() => () => cancelSession(), [cancelSession])
=======
  const cancelSession = useCallback(async () => {
    const id = sessionIdRef.current
    sessionIdRef.current = null
    if (!id) return
    try {
      await apiFetch(`/session/${id}`, {
        method: 'PATCH',
        body: JSON.stringify({ status: 'cancelled' }),
      })
    } catch (err) {
      console.error('CANCEL SESSION ERROR:', err)
    }
  }, [])

  // Pulihkan sesi aktif dari backend saat tugas berubah atau komponen dimuat ulang
  useEffect(() => {
    let cancelled = false
    const defaultSecs = (timeline[0]?.durationMinutes ?? 25) * 60

    sessionIdRef.current = null
    setSegIndex(0)
    setIsRunning(false)
    setTimeLeft(defaultSecs)

    if (!taskId || !timeline.length) {
      return () => {
        cancelled = true
      }
    }

    ;(async () => {
      try {
        const res = await apiFetch('/session/active')
        if (cancelled) return

        const activeSession = res?.active ? res.data : null

        // Hanya pulihkan jika sesi aktif milik tugas yang sedang dipilih
        if (activeSession && activeSession.task_id === taskId && !activeSession.ended_at) {
          sessionIdRef.current = activeSession.id

          const startedAtMs = new Date(activeSession.started_at).getTime()
          const elapsedSec = Math.max(0, Math.floor((Date.now() - startedAtMs) / 1000))
          const pos = computePositionFromElapsed(timeline, elapsedSec)

          setSegIndex(pos.segIndex)
          setTimeLeft(pos.segTimeLeft)

          if (!pos.isFinishedAll && pos.segTimeLeft > 0) {
            endAtRef.current = Date.now() + pos.segTimeLeft * 1000
            setIsRunning(true)
          } else {
            // Waktu sesi sudah habis saat user berada di halaman lain
            setTimeLeft(0)
            setIsRunning(true)
          }
        }
      } catch (err) {
        console.error('RESTORE ACTIVE SESSION ERROR:', err)
      }
    })()

    return () => {
      cancelled = true
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [taskId, totalMinutes])
>>>>>>> dd2a1ad (Upload perbaikan UI/UX Landing Page)

  // Timer berjalan (berbasis waktu nyata)
  useEffect(() => {
    if (!isRunning) return undefined
    const timer = setInterval(() => {
      setTimeLeft(Math.max(0, Math.ceil((endAtRef.current - Date.now()) / 1000)))
    }, 250)
    return () => clearInterval(timer)
  }, [isRunning])

  // Segmen habis -> lanjut otomatis ke segmen berikutnya
  useEffect(() => {
    if (!isRunning || timeLeft !== 0 || !currentSeg) return

    const hasLaterFocus = timeline.slice(segIndex + 1).some((s) => s.type === 'focus')

    // Fokus terakhir selesai -> tutup sesi, backend menandai tugas 'done'
    if (currentSeg.type === 'focus' && !hasLaterFocus) {
      const id = sessionIdRef.current
      sessionIdRef.current = null
      if (id) {
        apiFetch(`/session/${id}`, {
          method: 'PATCH',
          body: JSON.stringify({ status: 'completed' }),
        })
<<<<<<< HEAD
          .then(() => onSessionCompleted?.(taskId)) // muat ulang daftar tugas setelah status 'done'
=======
          .then(() => onSessionCompleted?.(taskId))
>>>>>>> dd2a1ad (Upload perbaikan UI/UX Landing Page)
          .catch((err) => {
            console.error('FINISH SESSION ERROR:', err)
            alert(err.message || 'Gagal menyelesaikan sesi')
          })
      }
    }

    const next = segIndex + 1
    if (next < timeline.length) {
      const secs = timeline[next].durationMinutes * 60
      endAtRef.current = Date.now() + secs * 1000
      setSegIndex(next)
      setTimeLeft(secs)
    } else {
<<<<<<< HEAD
      // Semua selesai (termasuk istirahat panjang)
=======
>>>>>>> dd2a1ad (Upload perbaikan UI/UX Landing Page)
      setIsRunning(false)
    }
  }, [isRunning, timeLeft, currentSeg, segIndex, timeline, taskId, onSessionCompleted])

<<<<<<< HEAD
  // Saat fokus, tampilkan sisa total waktu fokus (bukan hanya potongan segmen)
=======
>>>>>>> dd2a1ad (Upload perbaikan UI/UX Landing Page)
  const displaySeconds =
    mode === 'focus'
      ? timeLeft +
        timeline
          .slice(segIndex + 1)
          .filter((s) => s.type === 'focus')
          .reduce((sum, s) => sum + s.durationMinutes * 60, 0)
      : timeLeft

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60)
    const secs = seconds % 60
    return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`
  }

  const handleToggle = async () => {
    if (isStartingRef.current) return

    if (!task) {
      alert('Pilih tugas dulu dari daftar.')
      return
    }
    if (!currentSeg) {
      alert('Tugas ini belum punya durasi. Isi durasi tugas di To-Do List dulu.')
      return
    }

    if (isRunning) {
      setIsRunning(false)
      return
    }

    // Mulai sesi di backend saat pertama kali dijalankan
    if (segIndex === 0 && !sessionIdRef.current) {
      isStartingRef.current = true
      setIsSubmitting(true)
      try {
        const json = await apiFetch('/session', {
          method: 'POST',
          body: JSON.stringify({ task_id: task.id, session_type: 'focus' }),
        })
        sessionIdRef.current = json.data.id
      } catch (err) {
        console.error('START SESSION ERROR:', err)
        alert(err.message || 'Gagal memulai sesi')
        return
      } finally {
        isStartingRef.current = false
        setIsSubmitting(false)
      }
    }

    endAtRef.current = Date.now() + timeLeft * 1000
    setIsRunning(true)
  }

<<<<<<< HEAD
  const handleReset = () => {
    cancelSession()
=======
  const handleReset = async () => {
    await cancelSession()
>>>>>>> dd2a1ad (Upload perbaikan UI/UX Landing Page)
    setIsRunning(false)
    setSegIndex(0)
    setTimeLeft((timeline[0]?.durationMinutes ?? 25) * 60)
  }

<<<<<<< HEAD
  // Nilai untuk tiga input (diambil dari timeline yang benar-benar dijalankan)
=======
>>>>>>> dd2a1ad (Upload perbaikan UI/UX Landing Page)
  const focusValue = plan?.sessionDurationMinutes ?? 25
  const shortValue = plan
    ? timeline.find((s) => s.type === 'short_break')?.durationMinutes ?? 0
    : 5
  const longValue = plan
    ? timeline.find((s) => s.type === 'long_break')?.durationMinutes ?? 0
    : 15

<<<<<<< HEAD
  // Rincian urutan sesi untuk ditampilkan ke pengguna
=======
>>>>>>> dd2a1ad (Upload perbaikan UI/UX Landing Page)
  const shortBreakCount = timeline.filter((s) => s.type === 'short_break').length
  const focusBlockCount = timeline.filter((s) => s.type === 'focus').length
  const totalTimelineMinutes = timeline.reduce((sum, s) => sum + s.durationMinutes, 0)

  let focusNo = 0
  let shortNo = 0
  const segmentList = timeline.map((s) => {
    if (s.type === 'focus') {
      focusNo += 1
      return { ...s, name: `Sesi fokus ${focusNo}` }
    }
    if (s.type === 'short_break') {
      shortNo += 1
      return { ...s, name: `Istirahat pendek ${shortNo}` }
    }
    return { ...s, name: 'Istirahat panjang' }
  })

  return (
    <div className="panel p-6 flex flex-col">
      {/* Tab mode (berpindah otomatis mengikuti fase) */}
      <div className="mx-auto w-full max-w-md flex rounded-xl bg-[#fcf2f6] p-1.5 border border-[#f5d9e5]">
        {TABS.map((tab) => (
          <button
            key={tab.type}
            type="button"
            tabIndex={-1}
            className={`flex-1 cursor-default rounded-xl py-2 text-[12px] font-medium transition ${
              mode === tab.type ? 'bg-white text-[#44364d] shadow-sm font-semibold' : 'text-[#887b91]'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Lingkaran Timer */}
      <div className="my-8 flex flex-col items-center justify-center">
        <div className="relative flex h-52 w-52 items-center justify-center rounded-full border-[10px] border-[#efa0c5] bg-white shadow-[0_4px_20px_rgba(239,160,197,0.15)]">
          <div className="text-center">
            <h2 className="text-[42px] font-extrabold tracking-tight text-[#3d3047]">
              {formatTime(displaySeconds)}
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
          disabled={isSubmitting}
          className="inline-flex items-center gap-2 rounded-full bg-[#efa0c5] px-7 py-2.5 text-[13px] font-semibold text-[#492d40] shadow-sm transition hover:bg-[#e98bb8] disabled:opacity-50"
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

      {/* Pengaturan Durasi Menit (terkunci, terisi otomatis oleh sistem) */}
      <div className="mt-8 border-t border-[#f4eaf1] pt-5">
        <div className="mb-3 flex items-center justify-between">
          <h3 className="text-[13px] font-semibold text-[#44364d]">Pengaturan Durasi (Menit)</h3>
          <span className="text-[11px] text-[#9c91a1]">Diatur otomatis</span>
        </div>
        <div className="grid grid-cols-3 gap-3">
          {[
            { label: 'Waktu Fokus', value: focusValue },
            { label: 'Istirahat Pendek', value: shortValue },
            { label: 'Istirahat Panjang', value: longValue },
          ].map((item) => (
            <div key={item.label}>
              <label className="mb-1 block text-[11px] text-[#887b91]">{item.label}</label>
              <input
                type="number"
                value={item.value}
                disabled
                aria-disabled="true"
                className="w-full cursor-not-allowed rounded-xl border border-[#f2e8ef] bg-[#f6f1f4] px-3.5 py-2 text-[13px] text-[#9c91a1] outline-none"
              />
            </div>
          ))}
        </div>
      </div>

<<<<<<< HEAD
      {/* Rincian Sesi: jelaskan ke pengguna kapan fokus dan istirahat terjadi */}
=======
      {/* Rincian Sesi */}
>>>>>>> dd2a1ad (Upload perbaikan UI/UX Landing Page)
      {timeline.length > 0 && (
        <div className="mt-6 rounded-2xl border border-[#f5d9e5] bg-[#fff7fa] p-4">
          <h3 className="text-[13px] font-semibold text-[#44364d]">Rincian Sesi</h3>

          <p className="mt-1 text-[12px] leading-relaxed text-[#776a80]">
            {shortBreakCount > 0
              ? `Kamu akan fokus ${focusBlockCount} sesi. Setiap 30 menit fokus, ada istirahat pendek ${shortValue} menit (${shortBreakCount}×). Setelah semua sesi fokus selesai, ada istirahat panjang ${longValue} menit.`
              : `Tugas ini kurang dari atau sama dengan 30 menit, jadi tidak ada istirahat pendek. Setelah fokus selesai, ada istirahat panjang ${longValue} menit.`}
          </p>
          <p className="mt-1 text-[12px] font-medium text-[#44364d]">
            Total waktu: {totalTimelineMinutes} menit
          </p>

          <ol className="mt-3 space-y-1.5">
            {segmentList.map((seg, i) => {
              const isCurrent = i === segIndex
              const isDone = i < segIndex
              return (
                <li
                  key={i}
                  className={`flex items-center justify-between rounded-xl px-3 py-2 text-[12px] ${
                    isCurrent
                      ? 'bg-white font-semibold text-[#44364d] shadow-sm ring-1 ring-[#efa0c5]'
                      : isDone
                        ? 'text-[#b5a9bb] line-through'
                        : 'text-[#776a80]'
                  }`}
                >
                  <span className="flex items-center gap-2">
                    <span
                      className={`h-2 w-2 rounded-full ${
                        seg.type === 'focus' ? 'bg-[#efa0c5]' : 'bg-[#a9d6c2]'
                      }`}
                    />
                    {seg.name}
                  </span>
                  <span>{seg.durationMinutes} menit</span>
                </li>
              )
            })}
          </ol>
        </div>
      )}
    </div>
  )
}