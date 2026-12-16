
import { useMemo } from 'react'
import {
  CircleCheck,
  CalendarClock,
  Clock,
  CalendarDays,
} from 'lucide-react'

import StatCard from '../components/dashboard/statCard'
import TaskList from '../components/dashboard/taskList'
import PomodoroTimer from '../components/dashboard/pomodoroTimer'
import ProductivityChart from '../components/dashboard/calendar'
import UpcomingTasks from '../components/dashboard/upcomingTasks'

function getTaskDurationMinutes(task) {
  if (task.durationMinutes != null && task.durationMinutes !== '') {
    const num = Number(task.durationMinutes)
    return Number.isNaN(num) || num < 0 ? 0 : num
  }

  if (task.duration_task != null && task.duration_task !== '') {
    const num = Number(task.duration_task)
    return Number.isNaN(num) || num < 0 ? 0 : num
  }

  if (typeof task.duration === 'string') {
    const match = /(\d+(?:\.\d+)?)/.exec(task.duration)
    if (match) {
      const num = Number(match[1])
      if (!Number.isNaN(num) && num >= 0) {
        return /jam|hour/i.test(task.duration)
          ? Math.round(num * 60)
          : Math.round(num)
      }
    }
  }

  return 0
}

function formatTotalDuration(totalMinutes = 0) {
  const safeMinutes = Math.max(0, Math.round(Number(totalMinutes) || 0))
  const hours = Math.floor(safeMinutes / 60)
  const minutes = safeMinutes % 60
  return `${hours}j ${minutes}m`
}

export default function Dashboard({
  tasks = [],
  onToggleTask,
  onNavigateToTodo,
  onOpenAddForm,
  onNavigateToPomodoro,
}) {
  const completed = useMemo(
    () => tasks.filter(
      task => task.completed ?? task.status === 'done'
    ).length,
    [tasks]
  )

  const pending = tasks.length - completed

  const progress = tasks.length > 0
    ? Math.round((completed / tasks.length) * 100)
    : 0

  const totalDurationLabel = useMemo(() => {
    const totalMinutes = tasks.reduce(
      (sum, task) => sum + getTaskDurationMinutes(task),
      0
    )
    return formatTotalDuration(totalMinutes)
  }, [tasks])

  const dateLabel = new Intl.DateTimeFormat('id-ID', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(new Date())

  return (
    <main className="page-content">

      {/* Header Dashboard */}
      <div className="mb-5">
        <div className="mb-4 flex items-center gap-2 rounded-full border border-[#f3c4d9] bg-[#fdf2f7] px-3 py-2 text-[11px] font-semibold text-[#a52b64] w-fit">
          <CalendarDays size={16} />
          {dateLabel}
        </div>

        <h1 className="text-[25px] font-bold tracking-tight text-[#3d3047]">
          Hallo
        </h1>

        <p className="mt-1 text-[13px] text-[#887b91]">
          {pending > 0
            ? `Masih ada ${pending} tugas menunggu. Satu sesi fokus dulu, pelan-pelan beres.`
            : 'Semua tugas sudah selesai. Pertahankan produktivitasmu!'}
        </p>
      </div>

      {/* Ringkasan Dashboard */}
      <div className="mb-4 grid grid-cols-1 gap-3 sm:grid-cols-3">

        <StatCard
          icon={CircleCheck}
          value={`${progress}%`}
          label={`Progres (${completed}/${tasks.length})`}
          tone="stat-pink"
        />

        <StatCard
          icon={CalendarClock}
          value={pending}
          label="Tertunda"
          tone="stat-orange"
        />

        <StatCard
          icon={Clock}
          value={totalDurationLabel}
          label="Total Fokus"
          tone="stat-purple"
        />

      </div>

      {/* Konten Dashboard */}
      <div className="dashboard-grid">
        <TaskList
          tasks={tasks}
          onToggleTask={onToggleTask}
          onOpenAddTodo={onOpenAddForm}
          onViewAll={onNavigateToTodo}
        />

        <UpcomingTasks
          tasks={tasks}
          onViewAll={onNavigateToTodo}
        />

        <PomodoroTimer onNavigateToPomodoro={() => onNavigateToPomodoro()} />
        <ProductivityChart />
      </div>
    </main>
  )
}
