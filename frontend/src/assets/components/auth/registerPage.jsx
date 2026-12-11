
import { useState } from 'react'
import { User, Lock, Mail, Eye, EyeOff, ArrowLeft } from 'lucide-react'
import { supabase } from '../../../lib/supabase'

export default function RegisterPage({
  onLogin,
  onNavigateLogin,
<<<<<<< HEAD
=======
  onNavigateLanding,
>>>>>>> dd2a1ad (Upload perbaikan UI/UX Landing Page)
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

  // HALAMAN SETELAH REGISTER BERHASIL
  if (verificationSent) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#fff9fc] p-6">
        <div className="w-full max-w-md rounded-2xl border border-[#f5d9e5] bg-white p-8 text-center shadow-sm">

          <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-full bg-[#fff0f5]">
            <Mail size={30} className="text-[#d46b9a]" />
          </div>

          <h2 className="text-2xl font-bold text-[#3d3047]">
            Cek Email Kamu!
          </h2>

          <p className="mt-3 text-sm leading-relaxed text-[#887b91]">
            Kami sudah mengirimkan link verifikasi ke:
          </p>

          <p className="mt-2 break-all font-semibold text-[#a75c83]">
            {formData.email.trim().toLowerCase()}
          </p>

          <p className="mt-4 text-sm leading-relaxed text-[#887b91]">
            Silakan buka email tersebut dan klik tombol verifikasi.
            Setelah berhasil, kamu akan diarahkan kembali ke halaman Login.
          </p>

          <button
            type="button"
            onClick={onNavigateLogin}
            className="mt-7 w-full rounded-xl bg-[#f3c6db] py-3 text-sm font-semibold text-[#492d40] transition hover:bg-[#efa0c5]"
          >
            Kembali ke Login
          </button>

          <p className="mt-4 text-xs text-[#a99eb2]">
            Tidak menemukan email? Periksa folder Spam.
          </p>

        </div>
      </div>
    )
  }

  return (
    <div className="flex min-h-screen w-full bg-white">

      {/* SISI KIRI: BRANDING */}
      <div className="hidden lg:flex lg:w-1/2 flex-col justify-between bg-[#fff9fc] p-12 border-r border-[#f8eef3] relative overflow-hidden">

        <div>
<<<<<<< HEAD
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#fff0f5] border border-[#fce4ee]">
              <img
                src="/images/logo.png"
                alt="Logo"
                className="h-6 w-6 object-contain"
              />
            </div>

            <span className="text-[17px] font-bold tracking-tight text-[#3b2d45]">
              pilahrasa
            </span>
=======
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#fff0f5] border border-[#fce4ee]">
                <img
                  src="/images/logo.png"
                  alt="Logo"
                  className="h-6 w-6 object-contain"
                />
              </div>

              <span className="text-[17px] font-bold tracking-tight text-[#3b2d45]">
                pilahrasa
              </span>
            </div>

            {onNavigateLanding && (
              <button
                type="button"
                onClick={onNavigateLanding}
                className="inline-flex items-center gap-1.5 text-[12px] font-semibold text-[#887b91] transition hover:text-[#3d3047]"
              >
                <ArrowLeft size={14} /> Kembali ke Beranda
              </button>
            )}
>>>>>>> dd2a1ad (Upload perbaikan UI/UX Landing Page)
          </div>

          <div className="mt-24 max-w-lg">
            <h1 className="text-[36px] font-extrabold leading-tight tracking-tight text-[#3d3047]">
              Bangun Kebiasaan Produktif!
            </h1>

            <p className="mt-3 text-[14px] leading-relaxed text-[#887b91]">
              Mulai perjalanan produktifmu dengan mengelola tugas dan waktu secara lebih teratur.
            </p>

            {/* PREVIEW CARD */}
            <div className="mt-8 rounded-2xl border border-[#f5d9e5] bg-white p-5 shadow-[0_10px_30px_rgba(239,160,197,0.12)]">

              <div className="flex items-center justify-between mb-3">
                <span className="text-[13px] font-bold text-[#3d3047]">
                  Ritme Mingguan
                </span>

                <span className="rounded-full bg-[#fff0f6] px-2.5 py-0.5 text-[10px] font-semibold text-[#d46b9a]">
                  +18% Fokus
                </span>
              </div>

              <div className="flex items-end justify-between gap-2 pt-2">
                {['Sen', 'Sel', 'Rab', 'Kam', 'Jum'].map((day, idx) => (
                  <div
                    key={day}
                    className="flex flex-col items-center gap-1.5 flex-1"
                  >
                    <div
                      className={`w-full rounded-t-lg ${
                        idx === 4
                          ? 'bg-[#f195bd] h-14'
                          : idx % 2 === 0
                            ? 'bg-[#f8d7e7] h-10'
                            : 'bg-[#c9b3e8] h-12'
                      }`}
                    />

                    <span className="text-[10px] text-[#887b91]">
                      {day}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        <p className="text-[11px] text-[#a99eb2]">
          Gratis untuk penggunaan pribadi tanpa fitur yang rumit.
        </p>
      </div>

      {/* SISI KANAN: FORM REGISTER */}
      <div className="flex w-full lg:w-1/2 items-center justify-center p-8 sm:p-12">

        <div className="w-full max-w-[420px]">

<<<<<<< HEAD
=======
          {onNavigateLanding && (
            <button
              type="button"
              onClick={onNavigateLanding}
              className="mb-6 inline-flex items-center gap-1.5 text-[12px] font-semibold text-[#887b91] transition hover:text-[#3d3047] lg:hidden"
            >
              <ArrowLeft size={14} /> Kembali ke Beranda
            </button>
          )}

>>>>>>> dd2a1ad (Upload perbaikan UI/UX Landing Page)
          <div className="mb-8">
            <h2 className="text-[26px] font-bold tracking-tight text-[#3d3047]">
              Buat Akun Baru
            </h2>

            <p className="mt-1 text-[13px] text-[#887b91]">
              Daftar sekarang dan mulai perjalanan produktifmu.
            </p>
          </div>

          {/* PESAN ERROR */}
          {errorMsg && (
            <div className="mb-4 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-[12px] text-red-600">
              {errorMsg}
            </div>
          )}

          {/* PESAN INFORMASI */}
          {infoMsg && (
            <div className="mb-4 rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-[12px] text-emerald-700">
              {infoMsg}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">

            {/* NAMA LENGKAP */}
            <div>
              <label className="mb-1.5 block text-[12px] font-semibold text-[#44364d]">
                Nama Lengkap
              </label>

              <div className="relative">
                <User
                  size={16}
                  className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#9c91a1]"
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
                  className="w-full rounded-xl border border-[#f2e8ef] bg-[#fffbfe] py-3 pl-10 pr-4 text-[13px] text-[#44364d] placeholder-[#b2a6b8] outline-none transition focus:border-[#efa0c5] focus:bg-white"
                />
              </div>
            </div>

            {/* EMAIL */}
            <div>
              <label className="mb-1.5 block text-[12px] font-semibold text-[#44364d]">
                Email
              </label>

              <div className="relative">
                <Mail
                  size={16}
                  className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#9c91a1]"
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
                  className="w-full rounded-xl border border-[#f2e8ef] bg-[#fffbfe] py-3 pl-10 pr-4 text-[13px] text-[#44364d] placeholder-[#b2a6b8] outline-none transition focus:border-[#efa0c5] focus:bg-white"
                />
              </div>
            </div>

            {/* PASSWORD */}
            <div>
              <label className="mb-1.5 block text-[12px] font-semibold text-[#44364d]">
                Password
              </label>

              <div className="relative">
                <Lock
                  size={16}
                  className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#9c91a1]"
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
                  className="w-full rounded-xl border border-[#f2e8ef] bg-[#fffbfe] py-3 pl-10 pr-10 text-[13px] text-[#44364d] placeholder-[#b2a6b8] outline-none transition focus:border-[#efa0c5] focus:bg-white"
                />

                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[#9c91a1]"
                >
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>

              <p className="mt-1 text-[11px] text-[#9c91a1]">
                Minimal 8 karakter.
              </p>
            </div>

            {/* KONFIRMASI PASSWORD */}
            <div>
              <label className="mb-1.5 block text-[12px] font-semibold text-[#44364d]">
                Konfirmasi Password
              </label>

              <div className="relative">
                <Lock
                  size={16}
                  className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#9c91a1]"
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
                  className="w-full rounded-xl border border-[#f2e8ef] bg-[#fffbfe] py-3 pl-10 pr-10 text-[13px] text-[#44364d] placeholder-[#b2a6b8] outline-none transition focus:border-[#efa0c5] focus:bg-white"
                />

                <button
                  type="button"
                  onClick={() =>
                    setShowConfirmPassword(!showConfirmPassword)
                  }
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[#9c91a1]"
                >
                  {showConfirmPassword
                    ? <EyeOff size={16} />
                    : <Eye size={16} />}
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
                className="h-4 w-4 rounded border-[#f2e8ef] accent-[#efa0c5] focus:ring-0 cursor-pointer"
              />

              <label
                htmlFor="terms"
                className="text-[12px] text-[#887b91] cursor-pointer"
              >
                Saya menyetujui Syarat dan Ketentuan
              </label>
            </div>

            {/* TOMBOL DAFTAR */}
            <button
              type="submit"
              disabled={loading || googleLoading}
              className="w-full rounded-xl bg-[#f3c6db] py-3 text-[13px] font-semibold text-[#492d40] transition hover:bg-[#efa0c5] shadow-sm mt-2 disabled:opacity-60"
            >
              {loading ? 'Mendaftarkan...' : 'Daftar'}
            </button>

          </form>

          {/* PEMISAH */}
          <div className="relative my-6 text-center">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-[#f2e8ef]" />
            </div>

            <span className="relative bg-white px-3 text-[11px] text-[#9c91a1]">
              atau
            </span>
          </div>

          {/* GOOGLE REGISTER */}
          <button
            type="button"
            disabled={loading || googleLoading}
            onClick={handleGoogleRegister}
            className="w-full flex items-center justify-center gap-2.5 rounded-xl border border-[#f2e8ef] bg-white py-3 text-[13px] font-semibold text-[#44364d] transition hover:bg-[#fff7fa] shadow-sm disabled:opacity-60"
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
          <p className="mt-6 text-center text-[12px] text-[#887b91]">
            Sudah punya akun?{' '}

            <button
              type="button"
              onClick={onNavigateLogin}
              className="font-semibold text-[#a75c83] hover:underline"
            >
              Masuk
            </button>
          </p>

        </div>
      </div>
    </div>
  )
}
