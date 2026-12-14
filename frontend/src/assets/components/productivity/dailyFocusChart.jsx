import { useEffect, useRef, useState } from 'react'
import '../../../styles/charts.css'

const FOCUS_CONFIG = {
  Hari: {
    title: 'Durasi Fokus Per Sesi (Menit)',
    subtitle: 'Rata-rata 25 menit / sesi',
    maxMinutes: 45,
    data: [
      { label: '08:00', minutes: 20, sessions: 1, colorClass: 'bar-color-lavender-light' },
      { label: '10:00', minutes: 35, sessions: 2, colorClass: 'bar-color-lavender' },
      { label: '13:00', minutes: 25, sessions: 1, colorClass: 'bar-color-lavender-light' },
      { label: '15:00', minutes: 40, sessions: 2, colorClass: 'bar-color-pink', active: true },
      { label: '19:00', minutes: 15, sessions: 1, colorClass: 'bar-color-lavender' },
      { label: '21:00', minutes: 15, sessions: 1, colorClass: 'bar-color-lavender-light' },
    ],
  },
  Minggu: {
    title: 'Durasi Fokus Harian (Menit)',
    subtitle: 'Rata-rata 57 menit / hari',
    maxMinutes: 100,
    data: [
      { label: 'Sen', minutes: 50, sessions: 2, colorClass: 'bar-color-lavender' },
      { label: 'Sel', minutes: 75, sessions: 3, colorClass: 'bar-color-lavender' },
      { label: 'Rab', minutes: 50, sessions: 2, colorClass: 'bar-color-lavender-light' },
      { label: 'Kam', minutes: 90, sessions: 4, colorClass: 'bar-color-lavender' },
      { label: 'Jum', minutes: 75, sessions: 3, colorClass: 'bar-color-pink', active: true },
      { label: 'Sab', minutes: 35, sessions: 2, colorClass: 'bar-color-lavender-light' },
      { label: 'Min', minutes: 25, sessions: 1, colorClass: 'bar-color-lavender-light' },
    ],
  },
  Bulan: {
    title: 'Durasi Fokus Mingguan (Menit)',
    subtitle: 'Rata-rata 364 menit / minggu',
    maxMinutes: 500,
    data: [
      { label: 'Mgg 1', minutes: 310, sessions: 12, colorClass: 'bar-color-lavender' },
      { label: 'Mgg 2', minutes: 365, sessions: 14, colorClass: 'bar-color-lavender' },
      { label: 'Mgg 3', minutes: 440, sessions: 17, colorClass: 'bar-color-pink', active: true },
      { label: 'Mgg 4', minutes: 340, sessions: 13, colorClass: 'bar-color-lavender-light' },
    ],
  },
  Tahun: {
    title: 'Durasi Fokus Bulanan (Menit)',
    subtitle: 'Rata-rata 1.553 menit / bulan',
    maxMinutes: 2200,
    data: [
      { label: 'Jan', minutes: 1215, sessions: 48, colorClass: 'bar-color-lavender-light' },
      { label: 'Feb', minutes: 1360, sessions: 52, colorClass: 'bar-color-lavender' },
      { label: 'Mar', minutes: 1510, sessions: 58, colorClass: 'bar-color-lavender' },
      { label: 'Apr', minutes: 1440, sessions: 55, colorClass: 'bar-color-lavender-light' },
      { label: 'Mei', minutes: 1650, sessions: 62, colorClass: 'bar-color-lavender' },
      { label: 'Jun', minutes: 1610, sessions: 60, colorClass: 'bar-color-lavender' },
      { label: 'Jul', minutes: 1505, sessions: 57, colorClass: 'bar-color-lavender-light' },
      { label: 'Agu', minutes: 1750, sessions: 66, colorClass: 'bar-color-lavender' },
      { label: 'Sep', minutes: 1880, sessions: 71, colorClass: 'bar-color-lavender' },
      { label: 'Okt', minutes: 2025, sessions: 76, colorClass: 'bar-color-pink', active: true },
      { label: 'Nov', minutes: 1730, sessions: 65, colorClass: 'bar-color-lavender' },
      { label: 'Des', minutes: 1570, sessions: 59, colorClass: 'bar-color-lavender-light' },
    ],
  },
}

function easeOutCubic(t) {
  return 1 - Math.pow(1 - t, 3)
}

function formatDuration(minutes) {
  if (minutes < 60) return `${minutes} menit`
  const hours = Math.floor(minutes / 60)
  const mins = minutes % 60
  return mins > 0 ? `${hours}j ${mins}m` : `${hours}j`
}

export default function DailyFocusChart({ period = 'Minggu' }) {
  const current = FOCUS_CONFIG[period] || FOCUS_CONFIG.Minggu
  const [animatedMinutes, setAnimatedMinutes] = useState(() => current.data.map(() => 0))
  const [hoveredIndex, setHoveredIndex] = useState(null)
  const tooltipRef = useRef(null)

  useEffect(() => {
    setHoveredIndex(null)
    const targets = current.data.map((item) => item.minutes)
    const duration = 600
    const stagger = 45
    const startTime = performance.now()
    let frameId

    setAnimatedMinutes(targets.map(() => 0))

    const tick = (now) => {
      const elapsed = now - startTime
      let allDone = true

      const nextValues = targets.map((target, index) => {
        const itemElapsed = elapsed - index * stagger
        if (itemElapsed <= 0) {
          allDone = false
          return 0
        }
        const rawProgress = Math.min(itemElapsed / duration, 1)
        if (rawProgress < 1) {
          allDone = false
        }
        return Math.round(target * easeOutCubic(rawProgress))
      })

      setAnimatedMinutes(nextValues)

      if (!allDone) {
        frameId = requestAnimationFrame(tick)
      }
    }

    frameId = requestAnimationFrame(tick)

    return () => {
      if (frameId) cancelAnimationFrame(frameId)
    }
  }, [period, current.data])

  useEffect(() => {
    const tooltipEl = tooltipRef.current
    if (!tooltipEl || hoveredIndex === null) return

    const anim = tooltipEl.animate(
      [
        { opacity: 0, transform: 'translate(-50%, 6px) scale(0.96)' },
        { opacity: 1, transform: 'translate(-50%, 0px) scale(1)' },
      ],
      {
        duration: 180,
        easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
        fill: 'forwards',
      }
    )

    return () => anim.cancel()
  }, [hoveredIndex])

  const hoveredItem = hoveredIndex !== null ? current.data[hoveredIndex] : null
  const totalItems = current.data.length
  const tooltipLeftPercent =
    hoveredIndex !== null ? ((hoveredIndex + 0.5) / totalItems) * 100 : 50

  return (
    <div className="panel chart-panel" onMouseLeave={() => setHoveredIndex(null)}>
      <div className="chart-header">
        <div>
          <h3 className="chart-title">{current.title}</h3>
          <p className="chart-hint">Arahkan kursor ke batang untuk detail durasi & sesi</p>
        </div>
        <span className="chart-subtitle">{current.subtitle}</span>
      </div>

      <div className="bar-chart-plot bar-chart-plot--focus">
        {hoveredItem && (
          <div
            ref={tooltipRef}
            style={{ left: `${tooltipLeftPercent}%` }}
            className="chart-tooltip chart-tooltip--wide"
          >
            <div className="chart-tooltip-top">
              <span className="chart-tooltip-label">{hoveredItem.label}</span>
              <span className="chart-tooltip-badge chart-tooltip-badge--purple">
                {hoveredItem.minutes}m
              </span>
            </div>
            <div className="chart-tooltip-meta">
              <p>
                Total waktu: <strong>{formatDuration(hoveredItem.minutes)}</strong>
              </p>
              <p>
                Sesi fokus: <strong>{hoveredItem.sessions} sesi</strong>
              </p>
            </div>
          </div>
        )}

        {current.data.map((item, idx) => {
          const displayMinutes = animatedMinutes[idx] ?? 0
          const heightPercent = Math.min(
            Math.round((displayMinutes / current.maxMinutes) * 100),
            100
          )
          const isHovered = hoveredIndex === idx
          const isDimmed = hoveredIndex !== null && !isHovered

          const valueClasses = [
            'bar-chart-value',
            item.active ? 'bar-chart-value--active' : '',
            isHovered ? 'bar-chart-value--hovered-purple' : '',
          ]
            .filter(Boolean)
            .join(' ')

          const barClasses = [
            'bar-chart-bar',
            item.colorClass,
            isHovered ? 'bar-chart-bar--hovered-purple' : '',
          ]
            .filter(Boolean)
            .join(' ')

          const labelClasses = [
            'bar-chart-label',
            item.active ? 'bar-chart-label--active' : '',
            isHovered ? 'bar-chart-label--hovered' : '',
          ]
            .filter(Boolean)
            .join(' ')

          return (
            <div
              key={idx}
              tabIndex={0}
              onMouseEnter={() => setHoveredIndex(idx)}
              onFocus={() => setHoveredIndex(idx)}
              onBlur={() => setHoveredIndex(null)}
              className={`bar-chart-col ${isDimmed ? 'bar-chart-col--dimmed' : ''}`}
            >
              <span className={valueClasses}>{displayMinutes}m</span>
              <div className="bar-chart-track bar-chart-track--focus">
                <div style={{ height: `${heightPercent}%` }} className={barClasses} />
              </div>
              <span className={labelClasses}>{item.label}</span>
            </div>
          )
        })}
      </div>
    </div>
  )
}