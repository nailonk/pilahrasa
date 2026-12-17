import { useState, useEffect, useCallback, useRef } from 'react'
import { Timer, Coffee } from 'lucide-react'
import { apiFetch } from '../../lib/api'
import PomodoroTimerCard from '../components/pomodoro/pomodoroTimerCard'
import TaskSelectorCard from '../components/pomodoro/taskSelectorCard'
import FocusHistoryCard from '../components/pomodoro/focusHistoryCard'

export default function PomodoroPage() {
  const [pending, setPending] = useState([])
  const [completed, setCompleted] = useState([])
  const [selectedId, setSelectedId] = useState(null)

  const [visibleCards, setVisibleCards] = useState(0)
  const [visibleSegments, setVisibleSegments] = useState(0)
  const cardRefs = useRef({})

  const loadTasks = useCallback(async () => {
    try {
      const json = await apiFetch('/session/tasks-overview')
      setPending(json.grouped.pending)
      setCompleted(json.grouped.completed)
      setSelectedId((cur) =>
        json.grouped.pending.some((t) => t.id === cur)
          ? cur
          : json.grouped.pending[0]?.id ?? null
      )
    } catch (err) {
      console.error('LOAD TASKS ERROR:', err)
    }
  }, [])

  useEffect(() => {
    loadTasks()
  }, [loadTasks])

  const selectedTask = pending.find((t) => t.id === selectedId) ?? null
  const timeline = selectedTask?.break_plan?.timeline ?? []
  const plan = selectedTask?.break_plan

  useEffect(() => {
    setVisibleCards(0)
    const totalSections = 4
    const timers = Array.from({ length: totalSections }, (_, idx) =>
      setTimeout(() => {
        setVisibleCards((prev) => Math.max(prev, idx + 1))
      }, 85 * (idx + 1))
    )

    return () => timers.forEach(clearTimeout)
  }, [selectedId])

  useEffect(() => {
    setVisibleSegments(0)
    if (!timeline.length) return undefined

    const timers = timeline.map((_, idx) =>
      setTimeout(() => {
        setVisibleSegments((prev) => Math.max(prev, idx + 1))
      }, 55 * (idx + 1))
    )

    return () => timers.forEach(clearTimeout)
  }, [selectedId, timeline.length])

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

  const getCardAnimStyle = (index) => ({
    opacity: index < visibleCards ? 1 : 0,
    transform:
      index < visibleCards
        ? 'translate3d(0px, 0px, 0)'
        : 'translate3d(-10px, 8px, 0)',
    transition:
      'opacity 280ms ease-out, transform 280ms ease-out, background-color 180ms ease',
  })

  const shortValue = plan
    ? timeline.find((s) => s.type === 'short_break')?.durationMinutes ?? 0
    : 5
  const longValue = plan
    ? timeline.find((s) => s.type === 'long_break')?.durationMinutes ?? 0
    : 15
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
    <main className="page-content space-y-5">
      <div>
        <h1 className="text-[25px] font-bold tracking-tight text-[#2A3D34]">
          Pomodoro
        </h1>
        <p className="text-[13px] text-[#2A3D34]/75">
          Fokus pada satu hal dalam satu waktu.
        </p>
      </div>

      {/* 1. Timer Pomodoro saja yang memanjang penuh ke samping */}
      <div
        ref={(node) => {
          cardRefs.current.timer = node
        }}
        onMouseMove={(e) => handleCardMouseMove(e, 'timer')}
        onMouseLeave={() => handleCardMouseLeave('timer')}
        style={getCardAnimStyle(0)}
      >
        <PomodoroTimerCard task={selectedTask} onSessionCompleted={loadTasks} />
      </div>

      {/* 2. Dua card menyamping di bawahnya */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2 lg:items-start">
        {/* Kolom Kiri: Rincian Sesi */}
        <div
          ref={(node) => {
            cardRefs.current.detail = node
          }}
          onMouseMove={(e) => handleCardMouseMove(e, 'detail')}
          onMouseLeave={() => handleCardMouseLeave('detail')}
          style={getCardAnimStyle(1)}
          className="space-y-5"
        >
          {selectedTask && timeline.length > 0 ? (
            <section
              style={{ backgroundColor: '#F5F4F2', color: '#2A3D34' }}
              className="panel rounded-[20px] border border-[#D99BA8]/75 p-5 shadow-[0_4px_14px_rgba(42,61,52,0.03)]"
            >
              <div className="flex items-center justify-between gap-2 border-b border-dashed border-[#D99BA8]/80 pb-3">
                <h2 className="text-[14px] font-bold tracking-tight text-[#2A3D34]">
                  Rincian Sesi
                </h2>
                <span
                  style={{ backgroundColor: '#F4D6DC' }}
                  className="rounded-full border border-[#D99BA8]/75 px-2.5 py-0.5 text-[11px] font-semibold text-[#2A3D34]"
                >
                  Total {totalTimelineMinutes} mnt
                </span>
              </div>

              <p className="mt-2.5 text-[12px] font-semibold text-[#2A3D34]">
                Tugas aktif: {selectedTask.title}
              </p>

              <p className="mt-1 text-[12px] leading-relaxed text-[#2A3D34]/75">
                {shortBreakCount > 0
                  ? `${focusBlockCount} sesi fokus, istirahat pendek ${shortValue} mnt (${shortBreakCount}×), lalu istirahat panjang ${longValue} mnt.`
                  : `1 sesi fokus lalu istirahat panjang ${longValue} mnt.`}
              </p>

              <ol className="mt-3 max-h-56 space-y-1.5 overflow-y-auto pr-1">
                {segmentList.map((seg, idx) => {
                  const isFocus = seg.type === 'focus'
                  const SegmentIcon = isFocus ? Timer : Coffee

                  return (
                    <li
                      key={`${seg.name}-${idx}`}
                      style={{
                        opacity: idx < visibleSegments ? 1 : 0,
                        transform:
                          idx < visibleSegments
                            ? 'translate3d(0px, 0px, 0)'
                            : 'translate3d(-8px, 6px, 0)',
                        transition: 'opacity 240ms ease-out, transform 240ms ease-out',
                        backgroundColor: isFocus
                          ? 'rgba(244, 214, 220, 0.35)'
                          : '#faf9f7',
                      }}
                      className="flex items-center justify-between rounded-xl border border-[#D99BA8]/65 px-3 py-2 text-[12px] text-[#2A3D34]"
                    >
                      <span className="flex items-center gap-2.5">
                        <span
                          style={{ backgroundColor: 'rgba(244, 214, 220, 0.55)' }}
                          className={`inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-lg border border-[#D99BA8]/70 ${
                            isFocus ? 'text-[#2A3D34]' : 'text-[#788E6C]'
                          }`}
                        >
                          <SegmentIcon size={13} strokeWidth={1.9} />
                        </span>
                        {seg.name}
                      </span>
                      <span className="font-semibold text-[#2A3D34]/85">
                        {seg.durationMinutes} menit
                      </span>
                    </li>
                  )
                })}
              </ol>
            </section>
          ) : (
            <section
              style={{ backgroundColor: '#F5F4F2', color: '#2A3D34' }}
              className="panel rounded-[20px] border border-dashed border-[#D99BA8] p-5 text-center text-[12px] text-[#2A3D34]/70"
            >
              Pilih tugas yang memiliki durasi untuk melihat rincian sesi.
            </section>
          )}
        </div>

        {/* Kolom Kanan: Pilihan Tugas + Riwayat Sesi Fokus */}
        <div className="space-y-5">
          <div
            ref={(node) => {
              cardRefs.current.selector = node
            }}
            onMouseMove={(e) => handleCardMouseMove(e, 'selector')}
            onMouseLeave={() => handleCardMouseLeave('selector')}
            style={getCardAnimStyle(2)}
          >
            <TaskSelectorCard
              tasks={pending}
              selectedId={selectedId}
              onSelect={setSelectedId}
            />
          </div>

          <div
            ref={(node) => {
              cardRefs.current.history = node
            }}
            onMouseMove={(e) => handleCardMouseMove(e, 'history')}
            onMouseLeave={() => handleCardMouseLeave('history')}
            style={getCardAnimStyle(3)}
          >
            <FocusHistoryCard tasks={completed} />
          </div>
        </div>
      </div>
    </main>
  )
}