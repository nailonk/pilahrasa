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

function formatMinutes(minutes) {
  const m = Math.max(0, Math.round(Number(minutes) || 0))
  const h = Math.floor(m / 60)
  const r = m % 60
  if (h === 0) return `${r}m`
  return r > 0 ? `${h}j ${r}m` : `${h}j`
}

function getBarStyle(value, isActive, isHovered) {
  if (isHovered) {
    return {
      backgroundColor: '#2A3D34',
      border: '1px solid #2A3D34',
    }
  }
  if (isActive) {
    return {
      backgroundColor: '#D99BA8',
      border: '1px solid #D99BA8',
    }
  }
  if (value >= 70) {
    return {
      backgroundColor: '#F4D6DC',
      border: '1px solid #D99BA8',
    }
  }
  if (value >= 55) {
    return {
      backgroundColor: 'rgba(244, 214, 220, 0.72)',
      border: '1px solid rgba(217, 155, 168, 0.85)',
    }
  }
  if (value > 0) {
    return {
      backgroundColor: 'rgba(244, 214, 220, 0.5)',
      border: '1px solid rgba(217, 155, 168, 0.7)',
    }
  }
  return {
    backgroundColor: 'rgba(245, 244, 242, 0.9)',
    border: '1px solid rgba(217, 155, 168, 0.55)',
  }
}

export default function ProductivityChart({ period = 'Minggu', onPeriodChange }) {
  const [data, setData] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [animatedValues, setAnimatedValues] = useState([])
  const [hoveredIndex, setHoveredIndex] = useState(null)
  const tooltipRef = useRef(null)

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
      style={{ backgroundColor: '#F5F4F2', color: '#2A3D34' }}
      className="panel chart-panel chart-panel--between rounded-[20px] border border-[#D99BA8]/75 shadow-[0_4px_14px_rgba(42,61,52,0.03)]"
      onMouseLeave={() => setHoveredIndex(null)}
    >
      <div className="chart-header chart-header--wide-gap border-b border-dashed border-[#D99BA8]/80 pb-3">
        <div>
          <h3 className="chart-title font-bold text-[#2A3D34]">
            {TITLES[period] || TITLES.Minggu}
          </h3>
          <span className="chart-hint text-[#2A3D34]/70">
            {error ?? 'Arahkan kursor ke batang untuk melihat detail'}
          </span>
        </div>

        <div
          style={{ backgroundColor: 'rgba(244, 214, 220, 0.45)' }}
          className="period-switch rounded-xl border border-[#D99BA8]/70 p-1"
        >
          {PERIODS.map((tab) => {
            const isSelected = period === tab

            return (
              <button
                key={tab}
                type="button"
                onClick={() => onPeriodChange?.(tab)}
                style={
                  isSelected
                    ? { backgroundColor: '#2A3D34', color: '#F5F4F2' }
                    : { color: '#2A3D34' }
                }
                className={`cursor-pointer rounded-lg px-2.5 py-1 text-[11px] font-semibold transition ${
                  isSelected
                    ? 'period-active shadow-xs'
                    : 'opacity-75 hover:bg-[#F4D6DC]/65 hover:opacity-100'
                }`}
              >
                {tab}
              </button>
            )
          })}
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
            style={{
              left: `${tooltipLeftPercent}%`,
              backgroundColor: '#F5F4F2',
              color: '#2A3D34',
              border: '1px solid #D99BA8',
            }}
            className="chart-tooltip rounded-xl shadow-[0_8px_22px_rgba(42,61,52,0.1)]"
          >
            <div className="chart-tooltip-top">
              <span className="chart-tooltip-label font-semibold text-[#2A3D34]">
                {hoveredItem.label}
              </span>
              <span
                style={{ backgroundColor: '#788E6C', color: '#F5F4F2' }}
                className="chart-tooltip-badge rounded-full px-2 py-0.5 font-semibold"
              >
                {hoveredItem.value}%
              </span>
            </div>
            <div className="chart-tooltip-meta text-[#2A3D34]/80">
              <p>
                Tugas selesai:{' '}
                <strong className="text-[#2A3D34]">{hoveredItem.completed}</strong>
              </p>
              <p>
                Waktu fokus:{' '}
                <strong className="text-[#2A3D34]">{hoveredItem.focus}</strong>
              </p>
            </div>
          </div>
        )}

        {data.map((item, idx) => {
          const displayVal = animatedValues[idx] ?? 0
          const isActive = idx === activeIndex
          const isHovered = hoveredIndex === idx
          const isDimmed = hoveredIndex !== null && !isHovered

          return (
            <div
              key={`${period}-${idx}`}
              tabIndex={0}
              onMouseEnter={() => setHoveredIndex(idx)}
              onFocus={() => setHoveredIndex(idx)}
              onBlur={() => setHoveredIndex(null)}
              className={`bar-chart-col cursor-pointer transition-opacity ${
                isDimmed ? 'opacity-55' : 'opacity-100'
              }`}
            >
              <span
                className={`bar-chart-value ${
                  isHovered || isActive
                    ? 'font-bold text-[#2A3D34]'
                    : 'font-medium text-[#2A3D34]/75'
                }`}
              >
                {displayVal}%
              </span>

              <div
                style={{ backgroundColor: 'rgba(244, 214, 220, 0.25)' }}
                className="bar-chart-track bar-chart-track--productivity rounded-t-xl"
              >
                <div
                  style={{
                    height: `${displayVal}%`,
                    transition: 'height 120ms ease-out, background-color 180ms ease',
                    ...getBarStyle(item.value, isActive, isHovered),
                  }}
                  className="bar-chart-bar rounded-t-xl"
                />
              </div>

              <span
                className={`bar-chart-label ${
                  isHovered || isActive
                    ? 'font-bold text-[#2A3D34]'
                    : 'font-medium text-[#2A3D34]/70'
                }`}
              >
                {item.label}
              </span>
            </div>
          )
        })}
      </div>
    </div>
  )
}