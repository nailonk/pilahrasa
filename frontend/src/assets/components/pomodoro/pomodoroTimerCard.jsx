import { useState, useEffect, useRef, useCallback } from 'react'
import { Play, RotateCcw, Pause, Sparkles, Clock, CheckCircle2, X } from 'lucide-react'
import { apiFetch } from '../../../lib/api' // sesuaikan path

const TABS = [
  { type: 'focus', label: 'Waktu Fokus' },
  { type: 'short_break', label: 'Istirahat Pendek' },
  { type: 'long_break', label: 'Istirahat Panjang' },
]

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

export default function PomodoroTimerCard({ task = null, onSessionCompleted }) {
  const timeline = task?.break_plan?.timeline ?? []
  const plan = task?.break_plan
  const taskId = task?.id ?? null
  const totalMinutes = plan?.sessionDurationMinutes ?? 0

  const [segIndex, setSegIndex] = useState(0)
  const [timeLeft, setTimeLeft] = useState((timeline[0]?.durationMinutes ?? 25) * 60)
  const [isRunning, setIsRunning] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [popupBanner, setPopupBanner] = useState(null)

  // State animasi JS: stagger entrance, kontrol spring pop, dan micro-shift kartu
  const [visibleSections, setVisibleSections] = useState(0)
  const [btnBouncing, setBtnBouncing] = useState(false)
  const cardRefs = useRef({})

  const sessionIdRef = useRef(null)
  const isStartingRef = useRef(false)
  const endAtRef = useRef(0)

  const currentSeg = timeline[segIndex]
  const mode = currentSeg?.type ?? 'focus'
  const isBreakMode = mode !== 'focus'

  // Muncul bertahap (stagger) menggunakan JS timer saat komponen/tugas dimuat
  useEffect(() => {
    setVisibleSections(0)
    const totalCards = 1
    const timers = Array.from({ length: totalCards }, (_, idx) =>
      setTimeout(() => {
        setVisibleSections((prev) => Math.max(prev, idx + 1))
      }, 80 * (idx + 1))
    )

    return () => timers.forEach(clearTimeout)
  }, [taskId])

  // Efek geser halus mengikuti posisi horizontal kursor (JS mouse event)
  const handleCardMouseMove = (e, key) => {
    const el = cardRefs.current[key]
    if (!el) return
    const rect = el.getBoundingClientRect()
    const offsetX = ((e.clientX - rect.left) / rect.width - 0.5) * 6
    el.style.transform = `translate3d(${offsetX.toFixed(1)}px, -1px, 0)`
  }

  const handleCardMouseLeave = (key) => {
    const el = cardRefs.current[key]
    if (!el) return
    el.style.transform = 'translate3d(0px, 0px, 0)'
  }

  const triggerPopup = useCallback((title, message, tone = 'focus') => {
    setPopupBanner({ title, message, tone })
  }, [])

  const sendPomodoroEvent = useCallback(
    async (sessionId, event, segmentIndex, durationMinutes) => {
      if (!sessionId) return

      try {
        await apiFetch('/notification/pomodoro-event', {
          method: 'POST',
          body: JSON.stringify({
            session_id: sessionId,
            event,
            segment_index: segmentIndex,
            duration_minutes: durationMinutes,
          }),
        })
      } catch (err) {
        // Kegagalan notifikasi tidak menghentikan timer.
        console.error('POMODORO NOTIFICATION ERROR:', err)
      }
    },
    []
  )

  useEffect(() => {
    if (!popupBanner) return undefined
    const autoClose = setTimeout(() => {
      setPopupBanner(null)
    }, 5500)
    return () => clearTimeout(autoClose)
  }, [popupBanner])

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
    setPopupBanner(null)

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
    const sessionIdForEvents = sessionIdRef.current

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
          .then(() => {
            onSessionCompleted?.(taskId)
            triggerPopup(
              'Sesi Fokus Selesai!',
              'Tugas ditandai selesai. Nikmati waktu istirahatmu.',
              'done'
            )
          })
          .catch((err) => {
            console.error('FINISH SESSION ERROR:', err)
            alert(err.message || 'Gagal menyelesaikan sesi')
          })
      }
    }

    const next = segIndex + 1
    if (next < timeline.length) {
      const nextSeg = timeline[next]
      const secs = nextSeg.durationMinutes * 60
      endAtRef.current = Date.now() + secs * 1000
      setSegIndex(next)
      setTimeLeft(secs)
    } else {
      // Semua selesai (termasuk istirahat panjang)
      setIsRunning(false)
      triggerPopup(
        'Seluruh Rangkaian Selesai!',
        'Semua sesi fokus dan istirahat telah rampung.',
        'done'
      )
    }
  }, [isRunning, timeLeft, currentSeg, segIndex, timeline, taskId, onSessionCompleted, triggerPopup])

  // Saat fokus, tampilkan sisa total waktu fokus (bukan hanya potongan segmen)
  const displaySeconds =
    mode === 'focus'
      ? timeLeft +
        timeline
          .slice(segIndex + 1)
          .filter((s) => s.type === 'focus')
          .reduce((sum, s) => sum + s.durationMinutes * 60, 0)
      : timeLeft

  // Hitung persentase progress segmen aktif untuk cincin melingkar
  const currentSegTotalSec = Math.max(1, (currentSeg?.durationMinutes ?? 25) * 60)
  const segProgressPct = Math.min(
    100,
    Math.max(0, Math.round(((currentSegTotalSec - timeLeft) / currentSegTotalSec) * 100))
  )

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60)
    const secs = seconds % 60
    return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`
  }

  const handleToggle = async () => {
    if (isStartingRef.current) return

    setBtnBouncing(true)
    setTimeout(() => setBtnBouncing(false), 260)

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

  const handleReset = async () => {
    await cancelSession()
    setIsRunning(false)
    setSegIndex(0)
    setTimeLeft((timeline[0]?.durationMinutes ?? 25) * 60)
    setPopupBanner(null)
  }

  // Nilai untuk tiga input (diambil dari timeline yang benar-benar dijalankan)
  const focusValue = plan?.sessionDurationMinutes ?? 25
  const shortValue = plan
    ? timeline.find((s) => s.type === 'short_break')?.durationMinutes ?? 0
    : 5
  const longValue = plan
    ? timeline.find((s) => s.type === 'long_break')?.durationMinutes ?? 0
    : 15

  const cardBgStyle = isBreakMode
    ? {
        background:
          'linear-gradient(135deg, #F5F4F2 0%, rgba(244, 214, 220, 0.35) 55%, rgba(120, 142, 108, 0.14) 100%)',
      }
    : {
        background:
          'linear-gradient(135deg, #F5F4F2 0%, rgba(244, 214, 220, 0.42) 55%, rgba(217, 155, 168, 0.24) 100%)',
      }

  const ringGradientStyle = {
    background: isBreakMode
      ? `conic-gradient(#788E6C ${segProgressPct * 3.6}deg, rgba(244, 214, 220, 0.45) 0deg)`
      : `conic-gradient(#D99BA8 ${segProgressPct * 3.6}deg, rgba(244, 214, 220, 0.45) 0deg)`,
  }

  const getStaggerStyle = (index) => ({
    opacity: index < visibleSections ? 1 : 0,
    transform:
      index < visibleSections
        ? 'translate3d(0px, 0px, 0)'
        : 'translate3d(-10px, 8px, 0)',
    transition:
      'opacity 280ms ease-out, transform 280ms ease-out, background-color 180ms ease',
  })

  return (
    <div
      style={{ ...cardBgStyle, color: '#2A3D34' }}
      className="panel relative flex flex-col overflow-hidden rounded-[20px] border border-[#D99BA8]/80 p-6 shadow-[0_14px_34px_rgba(42,61,52,0.06)] transition-all duration-500"
    >
      {/* Pola titik halus pada latar belakang */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-35"
        style={{
          backgroundImage: 'radial-gradient(#D99BA8 0.9px, transparent 0.9px)',
          backgroundSize: '18px 18px',
        }}
      />

      <div
        aria-hidden="true"
        style={{
          backgroundColor: isBreakMode
            ? 'rgba(120, 142, 108, 0.18)'
            : 'rgba(217, 155, 168, 0.24)',
        }}
        className={`pointer-events-none absolute -right-14 -top-14 h-56 w-56 rounded-full blur-3xl transition-all duration-700 ${
          isRunning ? 'scale-110 opacity-95' : 'scale-95 opacity-65'
        }`}
      />
      <div
        aria-hidden="true"
        style={{ backgroundColor: 'rgba(244, 214, 220, 0.5)' }}
        className={`pointer-events-none absolute -bottom-16 -left-14 h-60 w-60 rounded-full blur-3xl transition-all duration-700 ${
          isRunning ? 'scale-110 opacity-90' : 'scale-95 opacity-65'
        }`}
      />

      {/* Pop-Up Card Notifikasi Saat Pergantian Fase / Sesi Selesai */}
      {popupBanner && (
        <div
          role="dialog"
          aria-live="polite"
          style={{ backgroundColor: '#F5F4F2', color: '#2A3D34' }}
          className="relative z-20 mb-4 flex items-start justify-between gap-3 rounded-2xl border border-[#D99BA8] px-4 py-3 shadow-[0_12px_28px_rgba(42,61,52,0.1)] transition-all duration-300"
        >
          <div className="flex items-start gap-2.5">
            <span
              style={
                popupBanner.tone === 'done'
                  ? { backgroundColor: 'rgba(120, 142, 108, 0.2)', color: '#2A3D34' }
                  : { backgroundColor: '#F4D6DC', color: '#2A3D34' }
              }
              className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-xl border border-[#D99BA8]/70"
            >
              <CheckCircle2
                size={15}
                className={popupBanner.tone === 'done' ? 'text-[#788E6C]' : 'text-[#2A3D34]'}
              />
            </span>
            <div>
              <p className="text-[12px] font-bold text-[#2A3D34]">{popupBanner.title}</p>
              <p className="text-[11px] text-[#2A3D34]/75">{popupBanner.message}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setPopupBanner(null)}
            aria-label="Tutup notifikasi"
            className="cursor-pointer rounded-lg p-1 text-[#2A3D34]/70 transition hover:bg-[#F4D6DC]/60 hover:text-[#2A3D34]"
          >
            <X size={14} />
          </button>
        </div>
      )}

      {/* Status Tugas */}
      <div className="relative z-10 mb-4 flex flex-wrap items-center justify-between gap-2">
        <div
          style={{ backgroundColor: '#F5F4F2' }}
          className="inline-flex items-center gap-1.5 rounded-full border border-[#D99BA8]/80 px-3.5 py-1 text-[11px] font-semibold text-[#2A3D34] shadow-2xs"
        >
          <Sparkles
            size={12}
            className={isBreakMode ? 'text-[#788E6C]' : 'text-[#D99BA8]'}
          />
          <span className="max-w-[230px] truncate">
            {task?.title ? `Tugas: ${task.title}` : 'Mode Timer Mandiri'}
          </span>
        </div>

        <span
          style={{
            backgroundColor: isRunning ? '#F4D6DC' : 'rgba(245, 244, 242, 0.85)',
          }}
          className="inline-flex items-center gap-1.5 rounded-full border border-[#D99BA8]/75 px-3 py-1 text-[10px] font-semibold text-[#2A3D34]"
        >
          <span
            style={{
              backgroundColor: isRunning
                ? isBreakMode
                  ? '#788E6C'
                  : '#2A3D34'
                : '#D99BA8',
            }}
            className={`h-2 w-2 rounded-full ${isRunning ? 'animate-ping' : ''}`}
          />
          {isRunning ? 'Sedang Berjalan' : 'Siap Dimulai'}
        </span>
      </div>

      <div
        style={{ backgroundColor: 'rgba(244, 214, 220, 0.45)' }}
        className="relative z-10 mx-auto flex w-full max-w-md rounded-2xl border border-[#D99BA8]/75 p-1.5"
      >
        {TABS.map((tab) => {
          const active = mode === tab.type
          return (
            <button
              key={tab.type}
              type="button"
              tabIndex={-1}
              style={
                active
                  ? { backgroundColor: '#F5F4F2', color: '#2A3D34' }
                  : { color: 'rgba(42, 61, 52, 0.7)' }
              }
              className={`flex-1 cursor-default rounded-xl py-2 text-[12px] transition-all duration-300 ${
                active
                  ? 'border border-[#D99BA8]/80 font-bold shadow-2xs'
                  : 'font-medium'
              }`}
            >
              {tab.label}
            </button>
          )
        })}
      </div>

      {/* Lingkaran Timer Progress Melingkar */}
      <div className="relative z-10 my-7 flex flex-col items-center justify-center">
        <div className="relative flex items-center justify-center">
          <div
            aria-hidden="true"
            style={{
              backgroundColor: isBreakMode
                ? 'rgba(120, 142, 108, 0.2)'
                : 'rgba(244, 214, 220, 0.55)',
            }}
            className={`absolute h-60 w-60 rounded-full blur-2xl transition-all duration-700 ${
              isRunning ? 'scale-105 opacity-100' : 'scale-95 opacity-60'
            }`}
          />

          <div
            style={ringGradientStyle}
            className="relative flex h-56 w-56 items-center justify-center rounded-full border border-[#D99BA8]/75 p-2.5 shadow-[0_12px_28px_rgba(42,61,52,0.08)] transition-transform duration-300 hover:scale-[1.015]"
          >
            <div
              style={{ backgroundColor: '#F5F4F2' }}
              className="flex h-full w-full flex-col items-center justify-center rounded-full border border-[#D99BA8]/50 px-4 text-center shadow-inner"
            >
              <span
                style={{ backgroundColor: '#F4D6DC' }}
                className="mb-1 rounded-full border border-[#D99BA8]/70 px-2.5 py-0.5 text-[10px] font-bold text-[#2A3D34]"
              >
                {segProgressPct}% Segmen
              </span>
              <h2 className="text-[42px] font-extrabold leading-none tracking-tight text-[#2A3D34]">
                {formatTime(displaySeconds)}
              </h2>
              <p className="mt-1.5 text-[12px] font-medium text-[#2A3D34]/70">
                {mode === 'focus' ? 'Sesi Fokus' : 'Waktu Istirahat'}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Tombol Kontrol Pop-up (Mulai & Reset) */}
      <div className="relative z-10 flex items-center justify-center gap-3">
        <button
          type="button"
          onClick={handleToggle}
          disabled={isSubmitting}
          style={{
            backgroundColor: '#2A3D34',
            color: '#F5F4F2',
            transform: btnBouncing ? 'scale(1.12)' : 'scale(1)',
            transition:
              'transform 220ms cubic-bezier(0.34, 1.56, 0.64, 1), opacity 200ms ease',
          }}
          className="inline-flex cursor-pointer items-center gap-2 rounded-full px-7 py-2.5 text-[13px] font-bold shadow-[0_8px_20px_rgba(42,61,52,0.2)] hover:opacity-95 disabled:opacity-50"
        >
          {isRunning ? <Pause size={15} /> : <Play size={15} />}
          {isRunning ? 'Jeda' : 'Mulai'}
        </button>
        <button
          type="button"
          onClick={handleReset}
          style={{ backgroundColor: '#F5F4F2', color: '#2A3D34' }}
          className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-[#D99BA8]/80 px-6 py-2.5 text-[13px] font-semibold shadow-2xs transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#F4D6DC]/55 active:translate-y-0"
        >
          <RotateCcw size={14} className="text-[#D99BA8]" /> Reset
        </button>
      </div>

      {/* Pengaturan Durasi Menit */}
      <div
        ref={(node) => {
          cardRefs.current.duration = node
        }}
        onMouseMove={(e) => handleCardMouseMove(e, 'duration')}
        onMouseLeave={() => handleCardMouseLeave('duration')}
        style={{ ...getStaggerStyle(0), backgroundColor: '#F5F4F2' }}
        className="relative z-10 mt-6 rounded-2xl border border-[#D99BA8]/75 p-4 shadow-[0_6px_18px_rgba(42,61,52,0.04)]"
      >
        <div className="mb-3 flex items-center justify-between">
          <h3 className="inline-flex items-center gap-1.5 text-[13px] font-bold text-[#2A3D34]">
            <Clock size={14} className="text-[#D99BA8]" />
            Pengaturan Durasi (Menit)
          </h3>
          <span
            style={{ backgroundColor: 'rgba(244, 214, 220, 0.55)' }}
            className="rounded-full border border-[#D99BA8]/70 px-2.5 py-0.5 text-[10px] font-semibold text-[#2A3D34]"
          >
            Diatur otomatis
          </span>
        </div>
        <div className="grid grid-cols-3 gap-3">
          {[
            { label: 'Waktu Fokus', value: focusValue },
            { label: 'Istirahat Pendek', value: shortValue },
            { label: 'Istirahat Panjang', value: longValue },
          ].map((item) => (
            <div key={item.label}>
              <label className="mb-1 block text-[11px] font-medium text-[#2A3D34]/75">
                {item.label}
              </label>
              <input
                type="number"
                value={item.value}
                disabled
                aria-disabled="true"
                className="w-full cursor-not-allowed rounded-xl border border-[#D99BA8]/60 bg-[#faf9f7] px-3.5 py-2 text-[13px] font-semibold text-[#2A3D34]/65 outline-none"
              />
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}