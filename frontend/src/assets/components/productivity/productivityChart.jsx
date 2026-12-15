import { useEffect, useRef, useState } from 'react'
import { apiFetch } from '../../../lib/api'
import '../../../styles/charts.css'

const PERIODS = ['Hari', 'Minggu', 'Bulan', 'Tahun']

const TITLES = {
  Hari: 'Grafik Produktivitas Harian',
  Minggu: 'Grafik Produktivitas Mingguan',
  Bulan: 'Grafik Produktivitas Bulanan',
  Tahun: 'Grafik Produktivitas Tahunan',
}

function easeOutCubic(t) {
  return 1 - Math.pow(1 - t, 3)
}

// Menit -> "1j 15m"
function formatMinutes(minutes) {
  const m = Math.max(0, Math.round(Number(minutes) || 0))
  const h = Math.floor(m / 60)
  const r = m % 60
  if (h === 0) return `${r}m`
  return r > 0 ? `${h}j ${r}m` : `${h}j`
}

// Warna batang mengikuti nilai; batang tertinggi pink
function getColorClass(value, isActive) {
  if (isActive) return 'bar-color-pink'
  if (value >= 70) return 'bar-color-pink-medium'
  if (value >= 55) return 'bar-color-lavender'
  if (value > 0) return 'bar-color-lavender-light'
  return 'bar-color-pink-soft'
}

export default function ProductivityChart({ period = 'Minggu', onPeriodChange }) {
  const [data, setData] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [animatedValues, setAnimatedValues] = useState([])
  const [hoveredIndex, setHoveredIndex] = useState(null)
  const tooltipRef = useRef(null)

  // Ambil data dari backend setiap periode berganti
  useEffect(() => {
    const controller = new AbortController()

    const fetchChart = async () => {
      setLoading(true)
      setError(null)

      try {
        let json = await apiFetch(
          `/stress/productivity-chart?period=${encodeURIComponent(period)}`,
          { signal: controller.signal }
        )

        if (json && typeof json.json === 'function') {
          if (!json.ok) throw new Error(`Request gagal (${json.status})`)
          json = await json.json()
        }

        const payload = json?.data ?? json
        const rows = Array.isArray(payload?.items) ? payload.items : []

        setData(
          rows.map((r) => ({
            label: String(r.label),
            value: Number(r.value) || 0,
            completed: Number(r.completed) || 0,
            focus: formatMinutes(r.focusMinutes),
          }))
        )
      } catch (err) {
        if (err.name !== 'AbortError') {
          console.error('Gagal mengambil data grafik produktivitas:', err)
          setData([])
          setError('Gagal memuat data grafik produktivitas.')
        }
      } finally {
        if (!controller.signal.aborted) setLoading(false)
      }
    }

    fetchChart()
    return () => controller.abort()
  }, [period])

  const maxValue = Math.max(0, ...data.map((i) => i.value))
  const activeIndex = maxValue > 0 ? data.findIndex((i) => i.value === maxValue) : -1

  // Animasi batang
  useEffect(() => {
    setHoveredIndex(null)
    const targets = data.map((item) => item.value)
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
  }, [data])

  // Animasi tooltip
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

  const hoveredItem = hoveredIndex !== null ? data[hoveredIndex] : null
  const totalItems = data.length
  const tooltipLeftPercent =
    hoveredIndex !== null && totalItems > 0 ? ((hoveredIndex + 0.5) / totalItems) * 100 : 50

  return (
    <div
      className="panel chart-panel chart-panel--between"
      onMouseLeave={() => setHoveredIndex(null)}
    >
      <div className="chart-header chart-header--wide-gap">
        <div>
          <h3 className="chart-title">{TITLES[period] || TITLES.Minggu}</h3>
          <span className="chart-hint">
            {error ?? 'Arahkan kursor ke batang untuk melihat detail'}
          </span>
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

      <div
        className={`bar-chart-plot bar-chart-plot--productivity ${
          loading ? 'opacity-60' : ''
        }`}
      >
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

        {data.map((item, idx) => {
          const displayVal = animatedValues[idx] ?? 0
          const isActive = idx === activeIndex
          const isHovered = hoveredIndex === idx
          const isDimmed = hoveredIndex !== null && !isHovered

          const valueClasses = [
            'bar-chart-value',
            isActive ? 'bar-chart-value--active' : '',
            isHovered ? 'bar-chart-value--hovered-pink' : '',
          ]
            .filter(Boolean)
            .join(' ')

          const barClasses = [
            'bar-chart-bar',
            getColorClass(item.value, isActive),
            isHovered ? 'bar-chart-bar--hovered-pink' : '',
          ]
            .filter(Boolean)
            .join(' ')

          const labelClasses = [
            'bar-chart-label',
            isActive ? 'bar-chart-label--active' : '',
            isHovered ? 'bar-chart-label--hovered' : '',
          ]
            .filter(Boolean)
            .join(' ')

          return (
            <div
              key={`${period}-${idx}`}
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