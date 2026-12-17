import { useState } from 'react'
import { User, Lock, Mail, Eye, EyeOff, ArrowLeft } from 'lucide-react'
import { supabase } from '../../../lib/supabase'

export default function RegisterPage({
  onLogin,
  onNavigateLogin,
  onNavigateLanding,
}) {
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const [googleLoading, setGoogleLoading] = useState(false)
  const [errorMsg, setErrorMsg] = useState('')
  const [infoMsg, setInfoMsg] = useState('')
  const [verificationSent, setVerificationSent] = useState(false)

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
    agree: false,
  })

  // REGISTER EMAIL DAN PASSWORD
  const handleSubmit = async (e) => {
    e.preventDefault()

    setErrorMsg('')
    setInfoMsg('')

    const name = formData.name.trim()
    const email = formData.email.trim().toLowerCase()
    const password = formData.password
    const confirmPassword = formData.confirmPassword

    if (!name || !email) {
      setErrorMsg('Nama dan email wajib diisi.')
      return
    }

    if (password.length < 8) {
      setErrorMsg('Password minimal 8 karakter.')
      return
    }

    if (password !== confirmPassword) {
      setErrorMsg('Password dan konfirmasi password tidak sama.')
      return
    }

    if (!formData.agree) {
      setErrorMsg('Silakan setujui syarat dan ketentuan.')
      return
    }

    setLoading(true)

    try {
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: {
            full_name: name,
          },
          emailRedirectTo: `${window.location.origin}/?auth=email-confirmation`,
        },
      })

      if (error) {
        console.error('REGISTER ERROR:', error)

        if (
          error.code === 'user_already_exists' ||
          error.message?.toLowerCase().includes('already registered')
        ) {
          setErrorMsg('Email ini sudah terdaftar. Silakan login.')
        } else if (error.code === 'weak_password') {
          setErrorMsg('Password terlalu lemah.')
        } else if (error.status === 429) {
          setErrorMsg(
            'Terlalu banyak percobaan registrasi. Silakan tunggu sebelum mencoba lagi.'
          )
        } else {
          setErrorMsg(error.message || 'Registrasi gagal.')
        }

        return
      }

      if (!data?.user) {
        setErrorMsg('Data akun tidak ditemukan.')
        return
      }

      // Periksa kemungkinan email sudah terdaftar
      if (
        Array.isArray(data.user.identities) &&
        data.user.identities.length === 0
      ) {
        setErrorMsg('Email ini sudah terdaftar. Silakan login.')
        return
      }

      // Pastikan pengguna tidak langsung masuk ke Dashboard
      if (data.session) {
        const { error: signOutError } =
          await supabase.auth.signOut({ scope: 'local' })

        if (signOutError) {
          throw signOutError
        }
      }

      console.log('REGISTER BERHASIL:', data.user.email)

      // Tampilkan halaman pemberitahuan verifikasi
      setVerificationSent(true)
    } catch (error) {
      console.error('REGISTER ERROR:', error)
      setErrorMsg(error.message || 'Terjadi kesalahan saat registrasi.')
    } finally {
      setLoading(false)
    }
  }

  // REGISTER DENGAN GOOGLE
  const handleGoogleRegister = async () => {
    setErrorMsg('')
    setInfoMsg('')
    setGoogleLoading(true)

    try {
      await onLogin?.()
    } catch (error) {
      console.error('GOOGLE REGISTER ERROR:', error)

      setErrorMsg('Gagal memulai daftar dengan Google.')
      setGoogleLoading(false)
    }
  }

  const inputClass =
    'w-full rounded-xl border border-[#D99BA8]/75 bg-[#faf9f7] py-3 pl-10 pr-10 text-[13px] text-[#2A3D34] placeholder:text-[#2A3D34]/45 outline-none transition focus:border-[#D99BA8] focus:bg-[#F5F4F2] focus:ring-2 focus:ring-[#F4D6DC]'

  // HALAMAN SETELAH REGISTER BERHASIL
  if (verificationSent) {
    return (
      <div
        style={{ backgroundColor: '#F5F4F2', color: '#2A3D34' }}
        className="flex min-h-screen items-center justify-center p-6"
      >
        <div
          style={{ backgroundColor: '#F5F4F2' }}
          className="w-full max-w-md rounded-2xl border border-[#D99BA8]/80 p-8 text-center shadow-[0_10px_28px_rgba(42,61,52,0.06)]"
        >
          <div
            style={{ backgroundColor: '#F4D6DC' }}
            className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-full border border-[#D99BA8]/75"
          >
            <Mail size={30} className="text-[#2A3D34]" />
          </div>

          <h2 className="text-2xl font-bold text-[#2A3D34]">
            Cek Email Kamu!
          </h2>

          <p className="mt-3 text-sm leading-relaxed text-[#2A3D34]/75">
            Kami sudah mengirimkan link verifikasi ke:
          </p>

          <p className="mt-2 break-all font-semibold text-[#2A3D34]">
            {formData.email.trim().toLowerCase()}
          </p>

          <p className="mt-4 text-sm leading-relaxed text-[#2A3D34]/75">
            Silakan buka email tersebut dan klik tombol verifikasi.
            Setelah berhasil, kamu akan diarahkan kembali ke halaman Login.
          </p>

          <button
            type="button"
            onClick={onNavigateLogin}
            style={{ backgroundColor: '#2A3D34', color: '#F5F4F2' }}
            className="mt-7 w-full cursor-pointer rounded-xl py-3 text-sm font-semibold shadow-2xs transition hover:opacity-95"
          >
            Kembali ke Login
          </button>

          <p className="mt-4 text-xs text-[#2A3D34]/65">
            Tidak menemukan email? Periksa folder Spam.
          </p>
        </div>
      </div>
    )
  }

  return (
    <div
      style={{ backgroundColor: '#F5F4F2', color: '#2A3D34' }}
      className="flex min-h-screen w-full"
    >
      {/* SISI KIRI: BRANDING */}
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
              Bangun Kebiasaan Produktif!
            </h1>

            <p className="mt-3 text-[14px] leading-relaxed text-[#2A3D34]/75">
              Mulai perjalanan produktifmu dengan mengelola tugas dan waktu secara lebih teratur.
            </p>

            {/* PREVIEW CARD */}
            <div
              style={{ backgroundColor: '#F5F4F2' }}
              className="mt-8 rounded-2xl border border-[#D99BA8]/80 p-5 shadow-[0_8px_24px_rgba(42,61,52,0.05)]"
            >
              <div className="mb-3 flex items-center justify-between">
                <span className="text-[13px] font-bold text-[#2A3D34]">
                  Ritme Mingguan
                </span>

                <span
                  style={{ backgroundColor: '#F4D6DC' }}
                  className="rounded-full border border-[#D99BA8]/70 px-2.5 py-0.5 text-[10px] font-semibold text-[#2A3D34]"
                >
                  +18% Fokus
                </span>
              </div>

              <div className="flex items-end justify-between gap-2 pt-2">
                {['Sen', 'Sel', 'Rab', 'Kam', 'Jum'].map((day, idx) => (
                  <div
                    key={day}
                    className="flex flex-1 flex-col items-center gap-1.5"
                  >
                    <div
                      style={
                        idx === 4
                          ? { backgroundColor: '#D99BA8', height: '56px' }
                          : idx % 2 === 0
                            ? { backgroundColor: '#F4D6DC', height: '40px' }
                            : { backgroundColor: 'rgba(244, 214, 220, 0.6)', height: '48px' }
                      }
                      className="w-full rounded-t-lg border border-[#D99BA8]/60"
                    />

                    <span className="text-[10px] text-[#2A3D34]/70">
                      {day}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        <p className="text-[11px] text-[#2A3D34]/65">
          Gratis untuk penggunaan pribadi tanpa fitur yang rumit.
        </p>
      </div>

      {/* SISI KANAN: FORM REGISTER */}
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
              Buat Akun Baru
            </h2>

            <p className="mt-1 text-[13px] text-[#2A3D34]/75">
              Daftar sekarang dan mulai perjalanan produktifmu.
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

          {/* PESAN INFORMASI */}
          {infoMsg && (
            <div
              style={{ backgroundColor: 'rgba(120, 142, 108, 0.16)', color: '#2A3D34' }}
              className="mb-4 rounded-xl border border-[#788E6C]/50 px-3.5 py-2.5 text-[12px] font-medium"
            >
              {infoMsg}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {/* NAMA LENGKAP */}
            <div>
              <label className="mb-1.5 block text-[12px] font-semibold text-[#2A3D34]">
                Nama Lengkap
              </label>

              <div className="relative">
                <User
                  size={16}
                  className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#D99BA8]"
                />

                <input
                  type="text"
                  required
                  autoComplete="name"
                  placeholder="Masukkan nama lengkap kamu"
                  value={formData.name}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      name: e.target.value,
                    })
                  }
                  className={`${inputClass} pr-4`}
                />
              </div>
            </div>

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
                  minLength={8}
                  autoComplete="new-password"
                  placeholder="Buat password baru"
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

              <p className="mt-1 text-[11px] text-[#2A3D34]/65">
                Minimal 8 karakter.
              </p>
            </div>

            {/* KONFIRMASI PASSWORD */}
            <div>
              <label className="mb-1.5 block text-[12px] font-semibold text-[#2A3D34]">
                Konfirmasi Password
              </label>

              <div className="relative">
                <Lock
                  size={16}
                  className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#D99BA8]"
                />

                <input
                  type={showConfirmPassword ? 'text' : 'password'}
                  required
                  minLength={8}
                  autoComplete="new-password"
                  placeholder="Ulangi password kamu"
                  value={formData.confirmPassword}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      confirmPassword: e.target.value,
                    })
                  }
                  className={inputClass}
                />

                <button
                  type="button"
                  onClick={() =>
                    setShowConfirmPassword(!showConfirmPassword)
                  }
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 cursor-pointer text-[#2A3D34]/65 transition hover:text-[#2A3D34]"
                >
                  {showConfirmPassword ? (
                    <EyeOff size={16} />
                  ) : (
                    <Eye size={16} />
                  )}
                </button>
              </div>
            </div>

            {/* SYARAT DAN KETENTUAN */}
            <div className="flex items-center gap-2 pt-1">
              <input
                type="checkbox"
                id="terms"
                required
                checked={formData.agree}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    agree: e.target.checked,
                  })
                }
                style={{ accentColor: '#2A3D34' }}
                className="h-4 w-4 cursor-pointer rounded border-[#D99BA8]"
              />

              <label
                htmlFor="terms"
                className="cursor-pointer text-[12px] text-[#2A3D34]/75"
              >
                Saya menyetujui Syarat dan Ketentuan
              </label>
            </div>

            {/* TOMBOL DAFTAR */}
            <button
              type="submit"
              disabled={loading || googleLoading}
              style={{ backgroundColor: '#2A3D34', color: '#F5F4F2' }}
              className="mt-2 w-full cursor-pointer rounded-xl py-3 text-[13px] font-semibold shadow-2xs transition hover:opacity-95 disabled:opacity-60"
            >
              {loading ? 'Mendaftarkan...' : 'Daftar'}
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

          {/* GOOGLE REGISTER */}
          <button
            type="button"
            disabled={loading || googleLoading}
            onClick={handleGoogleRegister}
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
              : 'Daftar dengan Google'}
          </button>

          {/* NAVIGASI LOGIN */}
          <p className="mt-6 text-center text-[12px] text-[#2A3D34]/75">
            Sudah punya akun?{' '}
            <button
              type="button"
              onClick={onNavigateLogin}
              className="cursor-pointer font-semibold text-[#2A3D34] underline-offset-4 hover:underline"
            >
              Masuk
            </button>
          </p>
        </div>
      </div>
    </div>
  )
}