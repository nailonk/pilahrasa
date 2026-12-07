import { useEffect, useState } from 'react'
import { Play, Pause, RotateCcw, Clock } from 'lucide-react'

const presets = [
  { label: 'Fokus', minutes: 25 },
  { label: 'Pendek', minutes: 5 },
  { label: 'Panjang', minutes: 15 },
]

export default function PomodoroTimer() {
  const [minutes, setMinutes] = useState(25)
  const [seconds, setSeconds] = useState(0)
  const [running, setRunning] = useState(false)
  const totalSeconds = minutes * 60 + seconds
  const progress = ((minutes * 60 + seconds) / (25 * 60)) * 100

  useEffect(() => {
    if (!running) return
    const timer = setInterval(() => {
      setSeconds(current => {
        if (current > 0) return current - 1
        if (minutes > 0) {
          setMinutes(value => value - 1)
          return 59
        }
        setRunning(false)
        return 0
      })
    }, 1000)
    return () => clearInterval(timer)
  }, [running, minutes])

  const choosePreset = (value) => {
    setRunning(false)
    setMinutes(value)
    setSeconds(0)
  }

  const reset = () => {
    setRunning(false)
    setMinutes(25)
    setSeconds(0)
  }

  return (
    <section className="panel pomodoro-panel">
      <h2 className="section-title">Pomodoro Timer</h2>
      <div className="timer-wrap">
        <svg className="timer-ring" viewBox="0 0 120 120" aria-label="Progress timer">
          <circle cx="60" cy="60" r="51" fill="none" stroke="#fff0f6" strokeWidth="6" />
          <circle
            cx="60" cy="60" r="51" fill="none" stroke="#efa0c5" strokeWidth="6"
            strokeLinecap="round" strokeDasharray="320.44"
            strokeDashoffset={320.44 * (1 - Math.max(0, Math.min(100, progress)) / 100)}
            transform="rotate(-90 60 60)"
          />
        </svg>
        <div className="timer-value">
          <div className="font-mono text-[30px] font-bold tracking-tight text-[#3d3047]">
            {String(minutes).padStart(2, '0')}:{String(seconds).padStart(2, '0')}
          </div>
          <span className="text-[8px] text-[#887b91]">Sesi Fokus</span>
        </div>
      </div>
      <div className="mt-1 flex justify-center gap-2">
        <button className="primary-button min-w-[96px] justify-center" onClick={() => setRunning(!running)}>
          {running ? <Pause size={11} /> : <Play size={11} fill="currentColor" />}
          {running ? 'Jeda' : 'Mulai Fokus'}
        </button>
        <button className="icon-button" onClick={reset} aria-label="Reset timer"><RotateCcw size={13} /></button>
      </div>
      <div className="mt-5 grid grid-cols-3 gap-1.5 border-t border-[#f4eaf1] pt-2">
        {presets.map(preset => (
          <button
            key={preset.label}
            onClick={() => choosePreset(preset.minutes)}
            className={`preset-button ${minutes === preset.minutes && !running ? 'preset-active' : ''}`}
          >
            <span>{preset.label}</span>
            <strong>{preset.minutes} menit</strong>
          </button>
        ))}
      </div>
    </section>
  )
}
