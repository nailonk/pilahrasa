import { useState, useEffect, useRef } from 'react'
import { Play, Pause, RotateCcw, CheckCircle2, Clock, Sparkles, ArrowRight } from 'lucide-react'
import '../../styles/landingPage.css'

const FEATURES = [
  {
    title: 'Jadwal Istirahat Otomatis',
    desc: 'Durasi fokus dibagi otomatis dengan jeda pendek dan panjang sesuai panjang tugas agar otak tidak cepat lelah.',
    icon: Clock,
    tag: 'anti pusing',
  },
  {
    title: 'Sesi Aman Saat Pindah Halaman',
    desc: 'Waktu sesi tercatat di server sehingga berpindah menu atau me-refresh halaman tidak mereset progres fokus.',
    icon: Sparkles,
    tag: 'anti ilang',
  },
  {
    title: 'Tugas Otomatis Selesai',
    desc: 'Hubungkan setiap item To-Do List dengan sesi fokus—begitu sesi rampung, status tugas ikut diperbarui.',
    icon: CheckCircle2,
    tag: 'auto beres',
  },
]

const STEPS = [
  {
    step: '01',
    title: 'Pilih Tugas & Durasi',
    desc: 'Tambahkan tugas ke daftar lalu tentukan estimasi menit fokus yang ingin dicapai.',
  },
  {
    step: '02',
    title: 'Jalankan Sesi Fokus',
    desc: 'Tekan Mulai pada timer dan kerjakan satu tugas tanpa berpindah-pindah distraksi.',
  },
  {
    step: '03',
    title: 'Istirahat & Selesaikan',
    desc: 'Nikmati waktu istirahat terukur, lalu tandai tugas selesai saat seluruh sesi berakhir.',
  },
]

const BG_DOODLES = [
  { symbol: '✦', className: 'left-[18%] top-24 text-lg text-[#e79ec0]/45', px: 24, py: 18, speed: 1.4, phase: 0.2, rotAmp: 16 },
  { symbol: '★', className: 'right-[10%] top-36 text-base text-[#e99bc0]/45', px: -26, py: 20, speed: 1.25, phase: 1.1, rotAmp: 18 },
  { symbol: '♡', className: 'bottom-32 right-[18%] text-base text-[#c49ee8]/50', px: -22, py: -16, speed: 1.55, phase: 2.0, rotAmp: 13 },
  { symbol: '♡', className: 'left-[7%] top-56 text-sm text-[#e79ec0]/45', px: 20, py: -15, speed: 1.35, phase: 2.7, rotAmp: 14 },
  { symbol: '✦', className: 'bottom-44 left-[24%] text-sm text-[#c49ee8]/45', px: 18, py: 15, speed: 1.45, phase: 3.4, rotAmp: 15 },
  { symbol: '★', className: 'bottom-20 right-[34%] text-xs text-[#e79ec0]/42', px: -18, py: -14, speed: 1.2, phase: 4.1, rotAmp: 17 },
  { symbol: '✧', className: 'right-[26%] top-20 text-sm text-[#c49ee8]/45', px: 21, py: -13, speed: 1.5, phase: 4.7, rotAmp: 14 },
  { symbol: '★', className: 'left-[35%] bottom-16 text-sm text-[#c49ee8]/42', px: -15, py: 16, speed: 1.3, phase: 5.2, rotAmp: 16 },
  { symbol: '♡', className: 'right-[6%] bottom-48 text-sm text-[#e79ec0]/45', px: -24, py: -12, speed: 1.4, phase: 5.8, rotAmp: 12 },
  { symbol: '✦', className: 'left-[54%] bottom-28 text-xs text-[#e79ec0]/40', px: 16, py: 12, speed: 1.35, phase: 6.3, rotAmp: 15 },
  { symbol: '~', className: 'left-[46%] top-20 text-sm font-bold text-[#e79ec0]/38', px: 16, py: 12, speed: 1.15, phase: 0.8, rotAmp: 9 },
  { symbol: '~', className: 'right-[28%] bottom-24 text-sm font-bold text-[#c49ee8]/42', px: -19, py: 14, speed: 1.3, phase: 1.9, rotAmp: 10 },
  { symbol: '~', className: 'left-[13%] bottom-28 text-xs font-bold tracking-widest text-[#e79ec0]/38', px: 15, py: -12, speed: 1.1, phase: 3.1, rotAmp: 8 },
  { symbol: '~~', className: 'right-[15%] top-64 text-xs font-bold tracking-widest text-[#c49ee8]/38', px: -17, py: 15, speed: 1.25, phase: 3.9, rotAmp: 9 },
  { symbol: '(｡•ᴗ•｡)♡', className: 'left-[4%] bottom-10 text-[11px] font-semibold text-[#c97ba3]/42', px: 14, py: -10, speed: 1.15, phase: 2.3, rotAmp: 5 },
]

export default function PomodoroLandingPage({ onGetStarted, onLogin }) {
  // Pratinjau timer interaktif ringan di hero (25 menit = 1500 detik)
  const [secondsLeft, setSecondsLeft] = useState(25 * 60)
  const [isRunning, setIsRunning] = useState(false)

  // Ref elemen untuk smooth mouse parallax + idle drift halus
  const timerCardRef = useRef(null)
  const blobLeftRef = useRef(null)
  const blobRightRef = useRef(null)
  const ringTopRef = useRef(null)
  const pillBottomRef = useRef(null)
  const doodleRefs = useRef([])
  const featureRefs = useRef([])
  const stepRefs = useRef([])

  useEffect(() => {
    if (!isRunning) return undefined
    const interval = setInterval(() => {
      setSecondsLeft((prev) => (prev > 0 ? prev - 1 : 0))
    }, 1000)
    return () => clearInterval(interval)
  }, [isRunning])

  useEffect(() => {
    // Hormati preferensi reduced motion pengguna
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) {
      return undefined
    }

    let targetX = 0
    let targetY = 0
    let currentX = 0
    let currentY = 0
    let rafId = 0
    const startTime = performance.now()

    const handleMouseMove = (e) => {
      const w = window.innerWidth || 1
      const h = window.innerHeight || 1
      targetX = (e.clientX / w - 0.5) * 2
      targetY = (e.clientY / h - 0.5) * 2
    }

    const handleMouseLeave = () => {
      targetX = 0
      targetY = 0
    }

    window.addEventListener('mousemove', handleMouseMove, { passive: true })
    window.addEventListener('mouseleave', handleMouseLeave)

    const animate = (now) => {
      const t = (now - startTime) / 1000

      // Peredam halus (damping) agar mengikuti kursor dengan lembut
      currentX += (targetX - currentX) * 0.055
      currentY += (targetY - currentY) * 0.055

      // 1. Kartu timer di hero: drift pelan + respon kursor halus
      if (timerCardRef.current) {
        const idleX = Math.sin(t * 1.1) * 4
        const idleY = Math.cos(t * 1.45) * 5
        const idleRot = Math.sin(t * 1.25) * 0.9
        const moveX = currentX * 14
        const moveY = currentY * 12
        const moveRot = currentX * 2.2
        timerCardRef.current.style.transform = `translate3d(${(idleX + moveX).toFixed(2)}px, ${(idleY + moveY).toFixed(2)}px, 0) rotate(${(idleRot + moveRot).toFixed(2)}deg)`
      }

      // 2. Gelembung pastel dekoratif: bergerak lebih terasa namun tetap soft
      if (blobLeftRef.current) {
        const idleX = Math.cos(t * 0.9) * 8
        const idleY = Math.sin(t * 1.15) * 7
        const moveX = currentX * -24
        const moveY = currentY * -20
        blobLeftRef.current.style.transform = `translate3d(${(idleX + moveX).toFixed(2)}px, ${(idleY + moveY).toFixed(2)}px, 0)`
      }

      if (blobRightRef.current) {
        const idleX = Math.sin(t * 0.85) * 9
        const idleY = Math.cos(t * 1.2) * 8
        const moveX = currentX * 26
        const moveY = currentY * 18
        blobRightRef.current.style.transform = `translate3d(${(idleX + moveX).toFixed(2)}px, ${(idleY + moveY).toFixed(2)}px, 0)`
      }

      // 3. Elemen cincin & pill tipis di latar belakang
      if (ringTopRef.current) {
        const idleX = Math.sin(t * 1.05) * 6
        const idleY = Math.cos(t * 1.3) * 6
        const idleRot = Math.sin(t * 1.1) * 6
        const moveX = currentX * 18
        const moveY = currentY * -14
        ringTopRef.current.style.transform = `translate3d(${(idleX + moveX).toFixed(2)}px, ${(idleY + moveY).toFixed(2)}px, 0) rotate(${idleRot.toFixed(2)}deg)`
      }

      if (pillBottomRef.current) {
        const idleX = Math.cos(t * 0.95) * 7
        const idleY = Math.sin(t * 1.25) * 5
        const idleRot = -12 + Math.cos(t * 1.35) * 5
        const moveX = currentX * -16
        const moveY = currentY * 14
        pillBottomRef.current.style.transform = `translate3d(${(idleX + moveX).toFixed(2)}px, ${(idleY + moveY).toFixed(2)}px, 0) rotate(${idleRot.toFixed(2)}deg)`
      }

      // 4. Banyak doodle ★, ♡, ✦, ~: drift walau kursor diam + ikut kursor lembut
      doodleRefs.current.forEach((el, idx) => {
        if (!el) return
        const cfg = BG_DOODLES[idx]
        if (!cfg) return
        const idleX = Math.sin(t * cfg.speed + cfg.phase) * 6
        const idleY = Math.cos(t * (cfg.speed * 1.2) + cfg.phase) * 6
        const idleRot = Math.sin(t * (cfg.speed * 1.1) + cfg.phase) * cfg.rotAmp
        const moveX = currentX * cfg.px
        const moveY = currentY * cfg.py
        el.style.transform = `translate3d(${(idleX + moveX).toFixed(2)}px, ${(idleY + moveY).toFixed(2)}px, 0) rotate(${idleRot.toFixed(2)}deg)`
      })

      // 5. Kartu fitur: goyang nyoy pelan walau kursor diam + ikut kursor tipis
      featureRefs.current.forEach((el, idx) => {
        if (!el) return
        const phase = idx * 1.1
        const idleY = Math.sin(t * 1.35 + phase) * 3.5
        const idleRot = Math.sin(t * 1.6 + phase) * 0.8
        const moveX = currentX * (6 + idx * 1.5)
        const moveY = currentY * (4 + idx)
        el.style.transform = `translate3d(${moveX.toFixed(2)}px, ${(idleY + moveY).toFixed(2)}px, 0) rotate(${idleRot.toFixed(2)}deg)`
      })

      // 6. Kartu langkah: goyang berirama lembut dengan fase berbeda
      stepRefs.current.forEach((el, idx) => {
        if (!el) return
        const phase = idx * 1.3 + 0.6
        const idleY = Math.cos(t * 1.25 + phase) * 3
        const idleRot = Math.cos(t * 1.5 + phase) * 0.75
        const moveX = currentX * -(5 + idx * 1.2)
        const moveY = currentY * (3 + idx)
        el.style.transform = `translate3d(${moveX.toFixed(2)}px, ${(idleY + moveY).toFixed(2)}px, 0) rotate(${idleRot.toFixed(2)}deg)`
      })

      rafId = requestAnimationFrame(animate)
    }

    rafId = requestAnimationFrame(animate)

    return () => {
      cancelAnimationFrame(rafId)
      window.removeEventListener('mousemove', handleMouseMove)
      window.removeEventListener('mouseleave', handleMouseLeave)
    }
  }, [])

  const formatTime = (secs) => {
    const mins = Math.floor(secs / 60)
    const rem = secs % 60
    return `${String(mins).padStart(2, '0')}:${String(rem).padStart(2, '0')}`
  }

  return (
    <div className="relative min-h-screen overflow-x-clip bg-[#fff7fa] text-[#3d3047]">
      {/* Pola titik tipis di seluruh latar belakang */}
      <div
        aria-hidden="true"
        className="pastel-dot-bg pointer-events-none fixed inset-0 z-0 opacity-85"
      />

      {/* Elemen dekoratif & doodle ★, ♡, ✦, ~ tipis mengambang */}
      <div
        ref={blobLeftRef}
        aria-hidden="true"
        className="pointer-events-none fixed -left-16 top-28 z-0 h-56 w-56 rounded-full bg-[#f8d7e7]/50 blur-2xl will-change-transform"
      />
      <div
        ref={blobRightRef}
        aria-hidden="true"
        className="pointer-events-none fixed -right-20 top-64 z-0 h-64 w-64 rounded-full bg-[#eadff9]/50 blur-2xl will-change-transform"
      />
      <div
        ref={ringTopRef}
        aria-hidden="true"
        className="pointer-events-none fixed right-[14%] top-28 z-0 h-24 w-24 rounded-full border-2 border-[#f3c6db]/45 bg-[#fff0f6]/25 will-change-transform"
      />
      <div
        ref={pillBottomRef}
        aria-hidden="true"
        className="pointer-events-none fixed bottom-20 left-[10%] z-0 h-12 w-28 rounded-full border border-[#dfd0f5]/55 bg-[#f7f2fc]/35 will-change-transform"
      />

      {BG_DOODLES.map((item, idx) => (
        <div
          key={`${item.symbol}-${idx}`}
          ref={(el) => {
            doodleRefs.current[idx] = el
          }}
          aria-hidden="true"
          className={`pointer-events-none fixed z-0 select-none will-change-transform ${item.className}`}
        >
          {item.symbol}
        </div>
      ))}

      {/* Navbar */}
      <header className="sticky top-0 z-20 border-b border-[#f5d9e5] bg-white/85 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
          <div className="flex items-center gap-2.5">
            <div className="soft-nyoy-pill flex h-9 w-9 items-center justify-center rounded-xl border border-[#fce4ee] bg-[#fff0f5]">
              <img src="/images/logo.png" alt="Logo" className="h-5 w-5 object-contain" />
            </div>
            <span className="text-nyoy-wiggle text-base font-extrabold tracking-tight text-[#3d3047]">
              pilahrasa
            </span>
          </div>

          <nav className="hidden items-center gap-7 text-sm font-medium text-[#776a80] md:flex">
            <a href="#fitur" className="text-nyoy-wiggle transition hover:text-[#3d3047]">
              Fitur
            </a>
            <a href="#cara-kerja" className="text-nyoy-wiggle transition hover:text-[#3d3047]">
              Cara Kerja
            </a>
          </nav>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={onLogin}
              className="soft-nyoy-btn rounded-full px-4 py-2 text-xs font-semibold text-[#776a80] hover:bg-[#fcf2f6] hover:text-[#3d3047]"
            >
              Masuk
            </button>
            <button
              type="button"
              onClick={onGetStarted}
              className="soft-nyoy-btn rounded-full bg-[#efa0c5] px-5 py-2 text-xs font-semibold text-[#492d40] shadow-sm hover:bg-[#e98bb8]"
            >
              Mulai Gratis
            </button>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative z-10 mx-auto grid max-w-6xl items-center gap-12 px-6 py-16 lg:grid-cols-2 lg:py-24">
        <div>
          <span className="soft-nyoy-pill inline-flex items-center gap-1.5 rounded-full border border-[#f5d9e5] bg-[#fcf2f6] px-3.5 py-1 text-xs font-semibold text-[#776a80]">
            ✦ Pomodoro + To-Do List anti drama ★
          </span>

          <h1 className="mt-5 text-4xl font-extrabold leading-tight tracking-tight text-[#3d3047] sm:text-5xl">
            Selesaikan tugas lebih tenang, satu sesi fokus setiap waktu.
          </h1>

          <p className="mt-4 max-w-xl text-base leading-relaxed text-[#776a80]">
            Atur daftar tugas, hitung waktu fokus otomatis lengkap dengan jeda istirahat, dan pantau
            progres harianmu tanpa ribet.
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={onGetStarted}
              className="soft-nyoy-btn inline-flex items-center gap-2 rounded-full bg-[#efa0c5] px-7 py-3 text-sm font-semibold text-[#492d40] shadow-sm hover:bg-[#e98bb8]"
            >
              Mulai Sesi Fokus <ArrowRight size={16} />
            </button>
            <a
              href="#cara-kerja"
              className="soft-nyoy-btn rounded-full border border-[#f2e8ef] bg-white px-6 py-3 text-sm font-semibold text-[#776a80] hover:bg-[#fcf2f6]"
            >
              Lihat Cara Kerja
            </a>
          </div>
        </div>

        {/* Kartu Pratinjau Timer */}
        <div
          ref={timerCardRef}
          className="rounded-3xl border border-[#f5d9e5] bg-white/95 p-7 shadow-[0_10px_30px_rgba(239,160,197,0.16)] backdrop-blur-[2px] will-change-transform"
        >
          <div className="mx-auto flex max-w-xs rounded-xl border border-[#f5d9e5] bg-[#fcf2f6] p-1 text-xs">
            <span className="flex-1 rounded-lg bg-white py-1.5 text-center font-semibold text-[#44364d] shadow-sm">
              Waktu Fokus
            </span>
            <span className="flex-1 py-1.5 text-center text-[#887b91]">Istirahat</span>
          </div>

          <div className="my-7 flex justify-center">
            <div
              className={`flex h-44 w-44 flex-col items-center justify-center rounded-full border-[9px] border-[#efa0c5] bg-[#fff7fa] transition-transform duration-300 ${
                isRunning ? 'scale-[1.03]' : 'scale-100'
              }`}
            >
              <span className="text-nyoy-wiggle text-3xl font-extrabold tracking-tight text-[#3d3047]">
                {formatTime(secondsLeft)}
              </span>
              <span className="text-nyoy-wiggle mt-1 text-xs font-medium text-[#887b91]">
                nyicil bab 2 ♡
              </span>
            </div>
          </div>

          <p className="mb-4 text-center text-[11px] font-medium text-[#9a8ba3]">
            {isRunning
              ? 'psst... fokus dulu ya, tab lain nungguin kok! ✦'
              : 'klik coba timer buat pemanasan otak~ ★'}
          </p>

          <div className="flex items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => setIsRunning((r) => !r)}
              className="soft-nyoy-btn inline-flex items-center gap-2 rounded-full bg-[#efa0c5] px-6 py-2.5 text-xs font-semibold text-[#492d40] hover:bg-[#e98bb8]"
            >
              {isRunning ? <Pause size={14} /> : <Play size={14} />}
              {isRunning ? 'Jeda Dulu' : 'Coba Timer'}
            </button>
            <button
              type="button"
              onClick={() => {
                setIsRunning(false)
                setSecondsLeft(25 * 60)
              }}
              className="soft-nyoy-btn inline-flex items-center gap-1.5 rounded-full border border-[#f2e8ef] bg-white px-4 py-2.5 text-xs font-semibold text-[#776a80] hover:bg-[#fff7fa]"
            >
              <RotateCcw size={13} /> Reset
            </button>
          </div>
        </div>
      </section>

      {/* Fitur Utama */}
      <section id="fitur" className="relative z-10 border-t border-[#f5d9e5] bg-white/85 py-20 backdrop-blur-[1px]">
        <div className="mx-auto max-w-6xl px-6">
          <div className="max-w-xl">
            <h2 className="text-nyoy-wiggle text-3xl font-extrabold tracking-tight text-[#3d3047]">
              Dirancang agar fokus terasa ringan
            </h2>
            <p className="text-nyoy-wiggle mt-2 text-sm leading-relaxed text-[#776a80]">
              Semua kebutuhan mencatat tugas dan menjaga ritme belajar dalam satu ruang kerja.
            </p>
          </div>

          <div className="mt-10 grid gap-6 md:grid-cols-3">
            {FEATURES.map((item, idx) => {
              const Icon = item.icon
              return (
                <div
                  key={item.title}
                  ref={(el) => {
                    featureRefs.current[idx] = el
                  }}
                  className="rounded-2xl border border-[#f5d9e5] bg-[#fff7fa]/95 p-6 will-change-transform"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white text-[#d66fa1] shadow-sm">
                      <Icon size={20} />
                    </div>
                    <span className="soft-nyoy-pill rounded-full border border-[#f3d4e3] bg-white px-2.5 py-0.5 text-[10px] font-semibold text-[#c96294]">
                      {item.tag} ♡
                    </span>
                  </div>
                  <h3 className="text-nyoy-wiggle mt-4 text-base font-bold text-[#3d3047]">
                    {item.title}
                  </h3>
                  <p className="text-nyoy-wiggle mt-2 text-sm leading-relaxed text-[#776a80]">
                    {item.desc}
                  </p>
                </div>
              )
            })}
          </div>
        </div>
      </section>

      {/* Cara Kerja */}
      <section id="cara-kerja" className="relative z-10 mx-auto max-w-6xl px-6 py-20">
        <h2 className="text-nyoy-wiggle text-3xl font-extrabold tracking-tight text-[#3d3047]">
          Cara kerja singkat
        </h2>

        <div className="mt-10 grid gap-6 md:grid-cols-3">
          {STEPS.map((item, idx) => (
            <div
              key={item.step}
              ref={(el) => {
                stepRefs.current[idx] = el
              }}
              className="rounded-2xl border border-[#f2e8ef] bg-white/95 p-6 will-change-transform"
            >
              <span className="text-nyoy-wiggle inline-block text-xs font-extrabold tracking-wider text-[#d66fa1]">
                LANGKAH {item.step} ✦
              </span>
              <h3 className="text-nyoy-wiggle mt-2 text-base font-bold text-[#3d3047]">
                {item.title}
              </h3>
              <p className="text-nyoy-wiggle mt-2 text-sm leading-relaxed text-[#776a80]">
                {item.desc}
              </p>
            </div>
          ))}
        </div>

        {/* CTA Penutup */}
        <div className="mt-16 flex flex-col items-start justify-between gap-6 rounded-3xl border border-[#f5d9e5] bg-[#fcf2f6]/95 p-8 sm:flex-row sm:items-center">
          <div>
            <h3 className="text-nyoy-wiggle text-2xl font-extrabold text-[#3d3047]">
              Siap mulai sesi pertamamu?
            </h3>
            <p className="text-nyoy-wiggle mt-1 text-sm text-[#776a80]">
              Masuk ke dashboard dan pilih tugas yang ingin kamu selesaikan hari ini.
            </p>
          </div>
          <button
            type="button"
            onClick={onGetStarted}
            className="soft-nyoy-btn rounded-full bg-[#efa0c5] px-7 py-3 text-sm font-semibold text-[#492d40] shadow-sm hover:bg-[#e98bb8]"
          >
            Buka Aplikasi
          </button>
        </div>
      </section>

      {/* Footer */}
      <footer className="relative z-10 border-t border-[#f5d9e5] bg-white/90 py-8 text-xs text-[#887b91]">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-6 sm:flex-row">
          <span className="text-nyoy-wiggle">
            © {new Date().getFullYear()} pilahrasa. Semua hak dilindungi.
          </span>
          <div className="flex gap-6">
            <a href="#fitur" className="text-nyoy-wiggle hover:text-[#3d3047]">
              Fitur
            </a>
            <a href="#cara-kerja" className="text-nyoy-wiggle hover:text-[#3d3047]">
              Cara Kerja
            </a>
          </div>
        </div>
      </footer>
    </div>
  )
}