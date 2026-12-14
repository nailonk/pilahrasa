import { useEffect, useRef, useState } from 'react'
import '../../../styles/charts.css'

const CHART_CONFIG = {
  Hari: {
    title: 'Grafik Produktivitas Harian',
    data: [
      { label: '08:00', value: 60, completed: 2, focus: '45m', colorClass: 'bar-color-lavender-light' },
      { label: '10:00', value: 85, completed: 3, focus: '1j 15m', colorClass: 'bar-color-pink-medium' },
      { label: '13:00', value: 70, completed: 2, focus: '50m', colorClass: 'bar-color-lavender' },
      { label: '15:00', value: 95, completed: 4, focus: '1j 30m', colorClass: 'bar-color-pink', active: true },
      { label: '19:00', value: 65, completed: 1, focus: '40m', colorClass: 'bar-color-pink-medium' },
      { label: '21:00', value: 50, completed: 1, focus: '30m', colorClass: 'bar-color-pink-soft' },
    ],
  },
  Minggu: {
    title: 'Grafik Produktivitas Mingguan',
    data: [
      { label: 'Sen', value: 75, completed: 3, focus: '1j 20m', colorClass: 'bar-color-pink-medium' },
      { label: 'Sel', value: 84, completed: 4, focus: '1j 45m', colorClass: 'bar-color-pink-medium' },
      { label: 'Rab', value: 68, completed: 2, focus: '1j 05m', colorClass: 'bar-color-lavender' },
      { label: 'Kam', value: 92, completed: 5, focus: '2j 10m', colorClass: 'bar-color-pink-medium' },
      { label: 'Jum', value: 86, completed: 4, focus: '1j 50m', colorClass: 'bar-color-pink', active: true },
      { label: 'Sab', value: 52, completed: 2, focus: '45m', colorClass: 'bar-color-lavender-light' },
      { label: 'Min', value: 40, completed: 1, focus: '30m', colorClass: 'bar-color-pink-soft' },
    ],
  },
  Bulan: {
    title: 'Grafik Produktivitas Bulanan',
    data: [
      { label: 'Mgg 1', value: 72, completed: 7, focus: '5j 10m', colorClass: 'bar-color-pink-medium' },
      { label: 'Mgg 2', value: 80, completed: 9, focus: '6j 05m', colorClass: 'bar-color-pink-medium' },
      { label: 'Mgg 3', value: 88, completed: 11, focus: '7j 20m', colorClass: 'bar-color-pink', active: true },
      { label: 'Mgg 4', value: 79, completed: 7, focus: '5j 40m', colorClass: 'bar-color-lavender' },
    ],
  },
  Tahun: {
    title: 'Grafik Produktivitas Tahunan',
    data: [
      { label: 'Jan', value: 65, completed: 24, focus: '20j 15m', colorClass: 'bar-color-lavender-light' },
      { label: 'Feb', value: 70, completed: 28, focus: '22j 40m', colorClass: 'bar-color-pink-medium' },
      { label: 'Mar', value: 78, completed: 32, focus: '25j 10m', colorClass: 'bar-color-pink-medium' },
      { label: 'Apr', value: 74, completed: 30, focus: '24j 00m', colorClass: 'bar-color-lavender' },
      { label: 'Mei', value: 82, completed: 35, focus: '27j 30m', colorClass: 'bar-color-pink-medium' },
      { label: 'Jun', value: 80, completed: 34, focus: '26j 50m', colorClass: 'bar-color-pink-medium' },
      { label: 'Jul', value: 76, completed: 31, focus: '25j 05m', colorClass: 'bar-color-lavender' },
      { label: 'Agu', value: 85, completed: 37, focus: '29j 10m', colorClass: 'bar-color-pink-medium' },
      { label: 'Sep', value: 89, completed: 40, focus: '31j 20m', colorClass: 'bar-color-pink-medium' },
      { label: 'Okt', value: 91, completed: 44, focus: '33j 45m', colorClass: 'bar-color-pink', active: true },
      { label: 'Nov', value: 84, completed: 38, focus: '28j 50m', colorClass: 'bar-color-pink-medium' },
      { label: 'Des', value: 79, completed: 41, focus: '26j 10m', colorClass: 'bar-color-lavender-light' },
    ],
  },
}

const PERIODS = ['Hari', 'Minggu', 'Bulan', 'Tahun']

function easeOutCubic(t) {
  return 1 - Math.pow(1 - t, 3)
}

export default function ProductivityChart({ period = 'Minggu', onPeriodChange }) {
  const current = CHART_CONFIG[period] || CHART_CONFIG.Minggu
  const [animatedValues, setAnimatedValues] = useState(() => current.data.map(() => 0))
  const [hoveredIndex, setHoveredIndex] = useState(null)
  const tooltipRef = useRef(null)

  useEffect(() => {
    setHoveredIndex(null)
    const targets = current.data.map((item) => item.value)
    const duration = 600
    const stagger = 45
    const startTime = performance.now()
    let frameId

    setAnimatedValues(targets.map(() => 0))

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

      setAnimatedValues(nextValues)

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
    <div
      className="panel chart-panel chart-panel--between"
      onMouseLeave={() => setHoveredIndex(null)}
    >
      <div className="chart-header chart-header--wide-gap">
        <div>
          <h3 className="chart-title">{current.title}</h3>
          <span className="chart-hint">Arahkan kursor ke batang untuk melihat detail</span>
        </div>

        <div className="period-switch">
          {PERIODS.map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => onPeriodChange?.(tab)}
              className={period === tab ? 'period-active' : ''}
            >
              {tab}
            </button>
          ))}
        </div>
      </div>

      <div className="bar-chart-plot bar-chart-plot--productivity">
        {hoveredItem && (
          <div
            ref={tooltipRef}
            style={{ left: `${tooltipLeftPercent}%` }}
            className="chart-tooltip"
          >
            <div className="chart-tooltip-top">
              <span className="chart-tooltip-label">{hoveredItem.label}</span>
              <span className="chart-tooltip-badge chart-tooltip-badge--pink">
                {hoveredItem.value}%
              </span>
            </div>
            <div className="chart-tooltip-meta">
              <p>
                Tugas selesai: <strong>{hoveredItem.completed}</strong>
              </p>
              <p>
                Waktu fokus: <strong>{hoveredItem.focus}</strong>
              </p>
            </div>
          </div>
        )}

        {current.data.map((item, idx) => {
          const displayVal = animatedValues[idx] ?? 0
          const isHovered = hoveredIndex === idx
          const isDimmed = hoveredIndex !== null && !isHovered

          const valueClasses = [
            'bar-chart-value',
            item.active ? 'bar-chart-value--active' : '',
            isHovered ? 'bar-chart-value--hovered-pink' : '',
          ]
            .filter(Boolean)
            .join(' ')

          const barClasses = [
            'bar-chart-bar',
            item.colorClass,
            isHovered ? 'bar-chart-bar--hovered-pink' : '',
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
              <span className={valueClasses}>{displayVal}%</span>
              <div className="bar-chart-track bar-chart-track--productivity">
                <div style={{ height: `${displayVal}%` }} className={barClasses} />
              </div>
              <span className={labelClasses}>{item.label}</span>
            </div>
          )
        })}
      </div>
    </div>
  )
}