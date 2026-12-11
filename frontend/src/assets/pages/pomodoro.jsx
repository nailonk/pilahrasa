import { useState, useEffect, useCallback } from 'react'
import { apiFetch } from '../../lib/api' // sesuaikan path dengan lokasi file ini
import PomodoroTimerCard from '../components/pomodoro/pomodoroTimerCard'
import TaskSelectorCard from '../components/pomodoro/taskSelectorCard'
import FocusHistoryCard from '../components/pomodoro/focusHistoryCard'

export default function PomodoroPage() {
  const [pending, setPending] = useState([])
  const [completed, setCompleted] = useState([])
  const [selectedId, setSelectedId] = useState(null)

  const loadTasks = useCallback(async () => {
    try {
      const json = await apiFetch('/session/tasks-overview')
      setPending(json.grouped.pending)
      setCompleted(json.grouped.completed)
      // pertahankan pilihan jika masih valid, kalau tidak pilih tugas pertama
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

  return (
    <main className="page-content">
      <div className="mb-5">
        <h1 className="text-[25px] font-bold tracking-tight text-[#3d3047]">Pomodoro</h1>
        <p className="text-[13px] text-[#887b91]">Fokus pada satu hal dalam satu waktu.</p>
      </div>

      <div className="grid grid-cols-1 gap-5 xl:grid-cols-[1.35fr_1fr]">
        <PomodoroTimerCard task={selectedTask} onSessionCompleted={loadTasks} />

        <div className="space-y-5">
          <TaskSelectorCard
            tasks={pending}
            selectedId={selectedId}
            onSelect={setSelectedId}
          />
          <FocusHistoryCard tasks={completed} />
        </div>
      </div>
    </main>
  )
}