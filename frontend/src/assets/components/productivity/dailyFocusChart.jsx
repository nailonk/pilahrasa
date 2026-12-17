import { useEffect, useRef, useState } from 'react'
import { apiFetch } from '../../../lib/api'
import '../../../styles/charts.css'

function easeOutCubic(t) {
  return 1 - Math.pow(1 - t, 3)
}

function formatDuration(minutes) {
  if (minutes < 60) return `${minutes} menit`
  const hours = Math.floor(minutes / 60)
  const mins = minutes % 60
  return mins > 0 ? `${hours}j ${mins}m` : `${hours}j`
}

export default function DailyFocusChart() {
  const [data, setData] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [animatedMinutes, setAnimatedMinutes] = useState([])
  const [hoveredIndex, setHoveredIndex] = useState(null)
  const [tooltipLeft, setTooltipLeft] = useState(0)
  const tooltipRef = useRef(null)

  // Ambil data dari backend
  useEffect(() => {
    const controller = new AbortController()

    const fetchFocus = async () => {
      setLoading(true)
      setError(null)

      try {
        let json = await apiFetch('/stress/focus-chart', {
          signal: controller.signal,
        })

        if (json && typeof json.json === 'function') {
          if (!json.ok) throw new Error(`Request gagal (${json.status})`)
          json = await json.json()
        }

        const payload = json?.data ?? json
        const rows = Array.isArray(payload?.items) ? payload.items : []

        setData(
          rows.map((r) => ({
            label: String(r.label),
            minutes: Number(r.minutes) || 0,
            sessions: Number(r.sessions) || 0,
          }))
        )
      } catch (err) {
        if (err.name !== 'AbortError') {
          console.error('Gagal mengambil data grafik fokus:', err)
          setData([])
          setError('Gagal memuat data grafik fokus.')
        }
      } finally {
        if (!controller.signal.aborted) setLoading(false)
      }
    }

    fetchFocus()
    return () => controller.abort()
  }, [])

  // Nilai turunan dari data asli
  const totalMinutes = data.reduce((sum, i) => sum + i.minutes, 0)
  const totalSessions = data.reduce((sum, i) => sum + i.sessions, 0)
  const average = totalSessions > 0 ? totalMinutes / totalSessions : 0
  const maxValue = Math.max(0, ...data.map((i) => i.minutes))
  const maxMinutes = Math.max(10, Math.ceil((maxValue * 1.15) / 5) * 5)
  const activeIndex = maxValue > 0 ? data.findIndex((i) => i.minutes === maxValue) : -1

  const subtitle = loading
    ? 'Memuat...'
    : totalMinutes === 0
      ? 'Belum ada tugas yang dikerjakan hari ini'
      : `Rata-rata ${Math.round(average)} menit / sesi`

  const getBarStyle = (item, idx, isHovered) => {
    if (isHovered) {
      return {
        backgroundColor: '#2A3D34',
        border: '1px solid #2A3D34',
      }
    }
    if (idx === activeIndex) {
      return {
        backgroundColor: '#D99BA8',
        border: '1px solid #D99BA8',
      }
    }
    if (item.minutes >= average && average > 0) {
      return {
        backgroundColor: '#F4D6DC',
        border: '1px solid #D99BA8',
      }
    }
    return {
      backgroundColor: 'rgba(244, 214, 220, 0.55)',
      border: '1px solid rgba(217, 155, 168, 0.75)',
    }
  }

  // Animasi batang
  useEffect(() => {
    setHoveredIndex(null)
    const targets = data.map((item) => item.minutes)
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

  const showTooltip = (idx, el) => {
    setHoveredIndex(idx)
    setTooltipLeft(el.offsetLeft + el.offsetWidth / 2)
  }

  const hoveredItem = hoveredIndex !== null ? data[hoveredIndex] : null

  return (
    <div
      style={{ backgroundColor: '#F5F4F2', color: '#2A3D34' }}
      className="panel chart-panel rounded-[20px] border border-[#D99BA8]/75 shadow-[0_4px_14px_rgba(42,61,52,0.03)]"
      onMouseLeave={() => setHoveredIndex(null)}
    >
      <div className="chart-header border-b border-dashed border-[#D99BA8]/80 pb-3">
        <div>
          <h3 className="chart-title font-bold text-[#2A3D34]">
            Durasi Fokus Per Sesi (Menit)
          </h3>
          <p className="chart-hint text-[#2A3D34]/70">
            {error ?? 'Arahkan kursor ke batang untuk detail durasi & sesi'}
          </p>
        </div>
        <span
          style={{ backgroundColor: 'rgba(244, 214, 220, 0.55)' }}
          className="chart-subtitle rounded-full border border-[#D99BA8]/75 px-3 py-1 font-semibold text-[#2A3D34]"
        >
          {subtitle}
        </span>
      </div>

      <div
        className="bar-chart-plot bar-chart-plot--focus"
        style={{ justifyContent: 'flex-start' }}
      >
        {!loading && !error && data.length === 0 && (
          <div
            style={{
              position: 'absolute',
              inset: 0,
              display: 'grid',
              placeItems: 'center',
              pointerEvents: 'none',
            }}
          >
            <p className="chart-hint text-[#2A3D34]/65">
              Belum ada tugas yang dikerjakan hari ini.
            </p>
          </div>
        )}

        {hoveredItem && (
          <div
            ref={tooltipRef}
            style={{
              left: `${tooltipLeft}px`,
              backgroundColor: '#F5F4F2',
              color: '#2A3D34',
              border: '1px solid #D99BA8',
            }}
            className="chart-tooltip chart-tooltip--wide rounded-xl shadow-[0_8px_22px_rgba(42,61,52,0.1)]"
          >
            <div className="chart-tooltip-top">
              <span className="chart-tooltip-label font-semibold text-[#2A3D34]">
                {hoveredItem.label}
              </span>
              <span
                style={{ backgroundColor: '#788E6C', color: '#F5F4F2' }}
                className="chart-tooltip-badge rounded-full px-2 py-0.5 font-semibold"
              >
                {hoveredItem.minutes}m
              </span>
            </div>
            <div className="chart-tooltip-meta text-[#2A3D34]/80">
              <p>
                Total waktu:{' '}
                <strong className="text-[#2A3D34]">
                  {formatDuration(hoveredItem.minutes)}
                </strong>
              </p>
              <p>
                Sesi fokus:{' '}
                <strong className="text-[#2A3D34]">
                  {hoveredItem.sessions} sesi
                </strong>
              </p>
            </div>
          </div>
        )}

        {data.map((item, idx) => {
          const displayMinutes = animatedMinutes[idx] ?? 0
          const heightPercent = Math.min(
            Math.round((displayMinutes / maxMinutes) * 100),
            100
          )
          const isActive = idx === activeIndex
          const isHovered = hoveredIndex === idx
          const isDimmed = hoveredIndex !== null && !isHovered

          return (
            <div
              key={idx}
              tabIndex={0}
              style={{ flex: '0 0 auto', width: '64px' }}
              onMouseEnter={(e) => showTooltip(idx, e.currentTarget)}
              onFocus={(e) => showTooltip(idx, e.currentTarget)}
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
                {displayMinutes}m
              </span>

              <div
                style={{ backgroundColor: 'rgba(244, 214, 220, 0.25)' }}
                className="bar-chart-track bar-chart-track--focus rounded-t-xl"
              >
                <div
                  style={{
                    height: `${heightPercent}%`,
                    transition: 'height 120ms ease-out, background-color 180ms ease',
                    ...getBarStyle(item, idx, isHovered),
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