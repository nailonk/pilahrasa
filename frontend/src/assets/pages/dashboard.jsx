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

function ProgressIcon(props) {
  return <CircleCheck size={17} strokeWidth={1.9} className="text-[#788E6C]" {...props} />
}

function PendingIcon(props) {
  return <CalendarClock size={17} strokeWidth={1.9} className="text-[#2A3D34]" {...props} />
}

function FocusClockIcon(props) {
  return <Clock size={17} strokeWidth={1.9} className="text-[#2A3D34]" {...props} />
}

export default function Dashboard({
  tasks = [],
  onToggleTask,
  onNavigateToTodo,
  onOpenAddForm,
  onNavigateToPomodoro,
}) {
  const completed = useMemo(
    () => tasks.filter(task => task.completed ?? task.status === 'done').length,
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

  const dateLabel = useMemo(
    () =>
      new Intl.DateTimeFormat('id-ID', {
        weekday: 'long',
        day: 'numeric',
        month: 'long',
        year: 'numeric',
      }).format(new Date()),
    []
  )

  return (
    <main
      style={{ backgroundColor: '#F5F4F2', color: '#2A3D34' }}
      className="page-content min-w-0 flex-1 bg-[#F5F4F2]"
    >
      {/* Header Dashboard */}
      <div className="mb-5">
        <div
          style={{ backgroundColor: 'rgba(244, 214, 220, 0.55)' }}
          className="mb-4 flex w-fit items-center gap-2 rounded-full border border-[#D99BA8]/75 px-3.5 py-2 text-[11px] font-semibold text-[#2A3D34]"
        >
          <CalendarDays size={15} className="text-[#788E6C]" />
          <span>{dateLabel}</span>
        </div>

        <h1 className="text-[25px] font-bold tracking-tight text-[#2A3D34]">
          Hallo
        </h1>

        <p className="mt-1 text-[13px] text-[#2A3D34]/75">
          {pending > 0
            ? `Masih ada ${pending} tugas menunggu. Satu sesi fokus dulu, pelan-pelan beres.`
            : 'Semua tugas sudah selesai. Pertahankan produktivitasmu!'}
        </p>
      </div>

      {/* Ringkasan Dashboard */}
      <div className="mb-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
        <StatCard
          icon={ProgressIcon}
          value={`${progress}%`}
          label={`Progres (${completed}/${tasks.length})`}
        />

        <StatCard
          icon={PendingIcon}
          value={pending}
          label="Tertunda"
        />

        <StatCard
          icon={FocusClockIcon}
          value={totalDurationLabel}
          label="Total Fokus"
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

        <UpcomingTasks tasks={tasks} />

        <PomodoroTimer onNavigateToPomodoro={() => onNavigateToPomodoro?.()} />
        <ProductivityChart />
      </div>
    </main>
  )
}