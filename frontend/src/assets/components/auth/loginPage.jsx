import { useState } from 'react'
import { Lock, Mail, Eye, EyeOff, ArrowLeft } from 'lucide-react'
import { supabase } from '../../../lib/supabase'

export default function LoginPage({
  onLogin,
  onNavigateRegister,
  onNavigateLanding,
  initialMessage = '',
}) {
  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const [googleLoading, setGoogleLoading] = useState(false)
  const [resetLoading, setResetLoading] = useState(false)
  const [errorMsg, setErrorMsg] = useState('')
  const [successMsg, setSuccessMsg] = useState(initialMessage)

  const [formData, setFormData] = useState({
    email: '',
    password: '',
    rememberMe: false,
  })

  // LOGIN EMAIL DAN PASSWORD
  const handleSubmit = async (e) => {
    e.preventDefault()

    setErrorMsg('')
    setSuccessMsg('')
    setLoading(true)

    const email = formData.email.trim().toLowerCase()
    const password = formData.password

    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      })

      if (error) {
        console.error('LOGIN ERROR:', error)

        if (error.code === 'email_not_confirmed') {
          setErrorMsg(
            'Email belum diverifikasi. Silakan cek email konfirmasi terlebih dahulu.'
          )
        } else if (error.code === 'invalid_credentials') {
          setErrorMsg(
            'Email atau password salah. Pastikan akun email dan password sudah terdaftar.'
          )
        } else {
          setErrorMsg(error.message || 'Login gagal. Silakan coba kembali.')
        }

        return
      }

      if (!data?.session || !data?.user) {
        setErrorMsg('Session login tidak ditemukan. Silakan coba kembali.')
        return
      }

      console.log('LOGIN BERHASIL:', data.user.email)
    } catch (error) {
      console.error('LOGIN ERROR:', error)
      setErrorMsg(error.message || 'Terjadi kesalahan saat login.')
    } finally {
      setLoading(false)
    }
  }

  // LOGIN DENGAN GOOGLE
  const handleGoogleClick = async () => {
    setErrorMsg('')
    setSuccessMsg('')
    setGoogleLoading(true)

    try {
      await onLogin?.()
    } catch (error) {
      console.error('GOOGLE LOGIN ERROR:', error)
      setErrorMsg('Gagal memulai login Google. Silakan coba kembali.')
      setGoogleLoading(false)
    }
  }

  // LUPA PASSWORD
  const handleForgotPassword = async () => {
    const email = formData.email.trim().toLowerCase()

    setErrorMsg('')
    setSuccessMsg('')

    if (!email) {
      setErrorMsg('Masukkan email terlebih dahulu untuk reset password.')
      return
    }

    setResetLoading(true)

    try {
      const { error } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: `${window.location.origin}/?auth=password-reset`,
      })

      if (error) throw error

      setSuccessMsg(
        'Jika email terdaftar, tautan reset password akan dikirim ke email tersebut.'
      )
    } catch (error) {
      console.error('RESET PASSWORD ERROR:', error)
      setErrorMsg(error.message || 'Gagal mengirim email reset password.')
    } finally {
      setResetLoading(false)
    }
  }

  const inputClass =
    'w-full rounded-xl border border-[#D99BA8]/75 bg-[#faf9f7] py-3 pl-10 pr-10 text-[13px] text-[#2A3D34] placeholder:text-[#2A3D34]/45 outline-none transition focus:border-[#D99BA8] focus:bg-[#F5F4F2] focus:ring-2 focus:ring-[#F4D6DC]'

  return (
    <div
      style={{ backgroundColor: '#F5F4F2', color: '#2A3D34' }}
      className="flex min-h-screen w-full"
    >
      {/* SISI KIRI */}
      <div
        style={{
          background:
            'linear-gradient(155deg, #F5F4F2 0%, rgba(244, 214, 220, 0.35) 100%)',
        }}
        className="relative hidden flex-col justify-between overflow-hidden border-r border-[#D99BA8]/75 p-12 lg:flex lg:w-1/2"
      >
        <div>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div
                style={{ backgroundColor: '#F4D6DC' }}
                className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#D99BA8]/75"
              >
                <img
                  src="/images/logo.png"
                  alt="Logo"
                  className="h-6 w-6 object-contain"
                />
              </div>

              <span className="text-[17px] font-bold tracking-tight text-[#2A3D34]">
                pilahrasa
              </span>
            </div>

            {onNavigateLanding && (
              <button
                type="button"
                onClick={onNavigateLanding}
                className="inline-flex cursor-pointer items-center gap-1.5 text-[12px] font-semibold text-[#2A3D34]/75 transition hover:text-[#2A3D34]"
              >
                <ArrowLeft size={14} className="text-[#D99BA8]" /> Kembali ke Beranda
              </button>
            )}
          </div>

          <div className="mt-24 max-w-lg">
            <h1 className="text-[36px] font-extrabold leading-tight tracking-tight text-[#2A3D34]">
              Mulai Hari Produktifmu!
            </h1>

            <p className="mt-3 text-[14px] leading-relaxed text-[#2A3D34]/75">
              Kelola tugas, atur waktu fokus, dan capai tujuanmu dengan lebih terorganisir.
            </p>

            <div
              style={{ backgroundColor: '#F5F4F2' }}
              className="mt-8 rounded-2xl border border-[#D99BA8]/80 p-5 shadow-[0_8px_24px_rgba(42,61,52,0.05)]"
            >
              <div className="mb-4 flex items-center justify-between">
                <span className="text-[13px] font-bold text-[#2A3D34]">
                  Target Fokus Hari Ini
                </span>

                <span
                  style={{ backgroundColor: '#F4D6DC' }}
                  className="rounded-full border border-[#D99BA8]/70 px-2.5 py-0.5 text-[10px] font-semibold text-[#2A3D34]"
                >
                  25:00
                </span>
              </div>

              <div className="space-y-2">
                <div
                  style={{ backgroundColor: 'rgba(244, 214, 220, 0.3)' }}
                  className="flex items-center justify-between rounded-xl border border-[#D99BA8]/65 p-3"
                >
                  <div className="flex items-center gap-2">
                    <span
                      style={{ backgroundColor: '#788E6C' }}
                      className="h-2 w-2 rounded-full"
                    />
                    <span className="text-[12px] font-medium text-[#2A3D34]/75 line-through">
                      Menyusun Laporan Mingguan
                    </span>
                  </div>

                  <span
                    style={{ backgroundColor: 'rgba(120, 142, 108, 0.16)' }}
                    className="rounded-full border border-[#788E6C]/45 px-2 py-0.5 text-[9px] font-semibold text-[#2A3D34]"
                  >
                    Selesai
                  </span>
                </div>

                <div
                  style={{ backgroundColor: 'rgba(244, 214, 220, 0.3)' }}
                  className="flex items-center justify-between rounded-xl border border-[#D99BA8]/65 p-3"
                >
                  <div className="flex items-center gap-2">
                    <span className="h-2 w-2 rounded-full border border-[#D99BA8]" />
                    <span className="text-[12px] font-medium text-[#2A3D34]">
                      Revisi Presentasi Klien
                    </span>
                  </div>

                  <span
                    style={{ backgroundColor: '#F4D6DC' }}
                    className="rounded-full border border-[#D99BA8]/80 px-2 py-0.5 text-[9px] font-semibold text-[#2A3D34]"
                  >
                    Mendesak
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>

        <p className="text-[11px] text-[#2A3D34]/65">
          Tenang, terarah, dan produktif setiap hari bersama pilahrasa.
        </p>
      </div>

      {/* SISI KANAN */}
      <div className="flex w-full items-center justify-center p-8 sm:p-12 lg:w-1/2">
        <div className="w-full max-w-[420px]">
          {onNavigateLanding && (
            <button
              type="button"
              onClick={onNavigateLanding}
              className="mb-6 inline-flex cursor-pointer items-center gap-1.5 text-[12px] font-semibold text-[#2A3D34]/75 transition hover:text-[#2A3D34] lg:hidden"
            >
              <ArrowLeft size={14} className="text-[#D99BA8]" /> Kembali ke Beranda
            </button>
          )}

          <div className="mb-8">
            <h2 className="text-[26px] font-bold tracking-tight text-[#2A3D34]">
              Selamat Datang Kembali!
            </h2>

            <p className="mt-1 text-[13px] text-[#2A3D34]/75">
              Masuk ke akun pilahrasa untuk melanjutkan aktivitasmu.
            </p>
          </div>

          {/* PESAN ERROR */}
          {errorMsg && (
            <div
              style={{ backgroundColor: '#F4D6DC', color: '#2A3D34' }}
              className="mb-4 rounded-xl border border-[#D99BA8] px-3.5 py-2.5 text-[12px] font-medium"
            >
              {errorMsg}
            </div>
          )}

          {/* PESAN SUKSES */}
          {successMsg && (
            <div
              style={{ backgroundColor: 'rgba(120, 142, 108, 0.16)', color: '#2A3D34' }}
              className="mb-4 rounded-xl border border-[#788E6C]/50 px-3.5 py-2.5 text-[12px] font-medium"
            >
              {successMsg}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {/* EMAIL */}
            <div>
              <label className="mb-1.5 block text-[12px] font-semibold text-[#2A3D34]">
                Email
              </label>

              <div className="relative">
                <Mail
                  size={16}
                  className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#D99BA8]"
                />

                <input
                  type="email"
                  required
                  autoComplete="email"
                  placeholder="Masukkan email kamu"
                  value={formData.email}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      email: e.target.value,
                    })
                  }
                  className={`${inputClass} pr-4`}
                />
              </div>
            </div>

            {/* PASSWORD */}
            <div>
              <label className="mb-1.5 block text-[12px] font-semibold text-[#2A3D34]">
                Password
              </label>

              <div className="relative">
                <Lock
                  size={16}
                  className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#D99BA8]"
                />

                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  autoComplete="current-password"
                  placeholder="Masukkan password kamu"
                  value={formData.password}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      password: e.target.value,
                    })
                  }
                  className={inputClass}
                />

                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 cursor-pointer text-[#2A3D34]/65 transition hover:text-[#2A3D34]"
                >
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            {/* INGAT SAYA & LUPA PASSWORD */}
            <div className="flex items-center justify-between pt-1">
              <div className="flex items-center gap-2">
                <input
                  type="checkbox"
                  id="remember"
                  checked={formData.rememberMe}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      rememberMe: e.target.checked,
                    })
                  }
                  style={{ accentColor: '#2A3D34' }}
                  className="h-4 w-4 cursor-pointer rounded border-[#D99BA8]"
                />

                <label
                  htmlFor="remember"
                  className="cursor-pointer text-[12px] text-[#2A3D34]/75"
                >
                  Ingat Saya
                </label>
              </div>

              <button
                type="button"
                disabled={resetLoading}
                onClick={handleForgotPassword}
                className="cursor-pointer text-[12px] font-semibold text-[#2A3D34] underline-offset-4 hover:underline disabled:opacity-60"
              >
                {resetLoading ? 'Mengirim...' : 'Lupa Password?'}
              </button>
            </div>

            {/* TOMBOL MASUK */}
            <button
              type="submit"
              disabled={loading || googleLoading || resetLoading}
              style={{ backgroundColor: '#2A3D34', color: '#F5F4F2' }}
              className="mt-2 w-full cursor-pointer rounded-xl py-3 text-[13px] font-semibold shadow-2xs transition hover:opacity-95 disabled:opacity-60"
            >
              {loading ? 'Memproses...' : 'Masuk'}
            </button>
          </form>

          {/* PEMISAH */}
          <div className="relative my-6 text-center">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-[#D99BA8]/70" />
            </div>

            <span
              style={{ backgroundColor: '#F5F4F2' }}
              className="relative px-3 text-[11px] text-[#2A3D34]/65"
            >
              atau
            </span>
          </div>

          {/* GOOGLE */}
          <button
            type="button"
            disabled={loading || googleLoading || resetLoading}
            onClick={handleGoogleClick}
            style={{ backgroundColor: '#F5F4F2' }}
            className="flex w-full cursor-pointer items-center justify-center gap-2.5 rounded-xl border border-[#D99BA8]/80 py-3 text-[13px] font-semibold text-[#2A3D34] shadow-2xs transition hover:bg-[#F4D6DC]/55 disabled:opacity-60"
          >
            <svg className="h-4 w-4" viewBox="0 0 24 24">
              <path fill="#4285F4" d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.66-5.17 3.66-9.17z" />
              <path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.95H1.2v3.15C3.16 21.32 7.22 24 12 24z" />
              <path fill="#FBBC05" d="M5.28 14.25c-.25-.72-.38-1.49-.38-2.25s.13-1.53.38-2.25V6.6H1.2C.44 8.14 0 9.87 0 12s.44 3.86 1.2 5.4l4.08-3.15z" />
              <path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.22 0 3.16 2.68 1.2 6.6l4.08 3.15c.95-2.84 3.6-4.95 6.72-4.95z" />
            </svg>

            {googleLoading
              ? 'Mengalihkan ke Google...'
              : 'Masuk dengan Google'}
          </button>

          {/* DAFTAR */}
          <p className="mt-6 text-center text-[12px] text-[#2A3D34]/75">
            Belum punya akun?{' '}
            <button
              type="button"
              onClick={onNavigateRegister}
              className="cursor-pointer font-semibold text-[#2A3D34] underline-offset-4 hover:underline"
            >
              Daftar Sekarang
            </button>
          </p>
        </div>
      </div>
    </div>
  )
}