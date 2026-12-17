import { useEffect, useState } from 'react'
import { supabase } from '../../lib/supabase'
import {
  Lock,
  ArrowLeft,
  Eye,
  EyeOff,
  CheckCircle,
  CalendarDays,
} from 'lucide-react'

export default function AccountSettings({
  session,
  onBack,
  calendarConnected,
  calendarLoading,
}) {
  const [hasPassword, setHasPassword] = useState(null)
  const [checkingAccount, setCheckingAccount] = useState(true)

  const [currentPassword, setCurrentPassword] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')

  const [showCurrentPassword, setShowCurrentPassword] = useState(false)
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)

  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState('')
  const [errorMessage, setErrorMessage] = useState('')

  const email = session?.user?.email || '-'

  // MEMERIKSA STATUS PASSWORD DARI DATA USER SUPABASE
  useEffect(() => {
    let active = true

    const checkPasswordMethod = async () => {
      setCheckingAccount(true)
      setErrorMessage('')

      try {
        const { data, error } = await supabase.auth.getUser()

        if (error) throw error

        const user = data.user

        if (!user) {
          throw new Error('Data akun tidak ditemukan. Silakan login ulang.')
        }

        const identities = user.identities || []
        const providers = user.app_metadata?.providers || []

        const passwordExists =
          user.user_metadata?.has_password === true ||
          identities.some((identity) => identity.provider === 'email') ||
          providers.includes('email')

        if (active) {
          setHasPassword(passwordExists)
        }
      } catch (error) {
        console.error('CHECK PASSWORD METHOD ERROR:', error)

        if (active) {
          setHasPassword(null)
          setErrorMessage(
            'Gagal memeriksa metode login akun. Silakan muat ulang halaman.'
          )
        }
      } finally {
        if (active) {
          setCheckingAccount(false)
        }
      }
    }

    checkPasswordMethod()

    return () => {
      active = false
    }
  }, [session?.user?.id])

  // MEMBUAT ATAU MENGUBAH PASSWORD
  const handleSubmit = async (event) => {
    event.preventDefault()

    setMessage('')
    setErrorMessage('')

    if (hasPassword === null) {
      setErrorMessage('Status password akun belum dapat diperiksa.')
      return
    }

    if (hasPassword && !currentPassword) {
      setErrorMessage('Masukkan password saat ini terlebih dahulu.')
      return
    }

    if (!password || !confirmPassword) {
      setErrorMessage('Silakan isi password baru dan konfirmasinya.')
      return
    }

    if (password.length < 8) {
      setErrorMessage('Password baru minimal 8 karakter.')
      return
    }

    if (password !== confirmPassword) {
      setErrorMessage('Konfirmasi password baru tidak sama.')
      return
    }

    if (hasPassword && currentPassword === password) {
      setErrorMessage('Password baru harus berbeda dari password saat ini.')
      return
    }

    try {
      setLoading(true)

      // AMBIL DATA USER TERBARU
      const { data: userData, error: userError } =
        await supabase.auth.getUser()

      if (userError) throw userError

      const user = userData.user

      if (!user) {
        throw new Error('Sesi akun tidak ditemukan. Silakan login ulang.')
      }

      // VERIFIKASI PASSWORD LAMA JIKA SUDAH PUNYA PASSWORD
      if (hasPassword) {
        const { data, error } =
          await supabase.auth.signInWithPassword({
            email: user.email,
            password: currentPassword,
          })

        if (error) {
          throw new Error('Password saat ini salah.')
        }

        if (data.user?.id !== user.id) {
          throw new Error('Identitas akun tidak cocok. Silakan login ulang.')
        }
      }

      // BUAT ATAU PERBARUI PASSWORD SEKALIGUS SIMPAN PENANDA
      const { error: updateError } = await supabase.auth.updateUser({
        password,
        data: {
          ...user.user_metadata,
          has_password: true,
        },
      })

      if (updateError) throw updateError

      setHasPassword(true)
      setCurrentPassword('')
      setPassword('')
      setConfirmPassword('')

      setMessage(
        hasPassword
          ? 'Password berhasil diperbarui!'
          : 'Password berhasil dibuat! Sekarang kamu bisa login menggunakan email dan password.'
      )
    } catch (error) {
      console.error('UPDATE PASSWORD ERROR:', error)

      setErrorMessage(
        error.message || 'Gagal membuat atau memperbarui password.'
      )
    } finally {
      setLoading(false)
    }
  }

  const inputClass =
    'w-full rounded-xl border border-[#D99BA8]/75 bg-[#faf9f7] px-4 py-3 pr-12 text-[13px] text-[#2A3D34] placeholder:text-[#2A3D34]/45 outline-none transition focus:border-[#D99BA8] focus:bg-[#F5F4F2] focus:ring-2 focus:ring-[#F4D6DC]'

  return (
    <main className="page-content">
      <div
        style={{ backgroundColor: '#F5F4F2', color: '#2A3D34' }}
        className="panel mx-auto max-w-2xl rounded-[20px] border border-[#D99BA8]/75 p-6 shadow-[0_4px_14px_rgba(42,61,52,0.03)] sm:p-8"
      >
        <button
          type="button"
          onClick={onBack}
          className="mb-6 inline-flex cursor-pointer items-center gap-2 text-[13px] font-medium text-[#2A3D34]/75 transition hover:text-[#2A3D34]"
        >
          <ArrowLeft size={17} className="text-[#D99BA8]" />
          Kembali
        </button>

        <div className="mb-6 border-b border-dashed border-[#D99BA8]/80 pb-5">
          <p className="text-xs font-semibold uppercase tracking-[.18em] text-[#2A3D34]/65">
            PilahRasa
          </p>

          <h1 className="mt-2 text-[25px] font-bold tracking-tight text-[#2A3D34]">
            Pengaturan Akun
          </h1>

          <p className="mt-2 text-[13px] text-[#2A3D34]/75">
            Kelola informasi dan metode login akun PilahRasa kamu.
          </p>
        </div>

        {/* INFORMASI EMAIL */}
        <div
          style={{ backgroundColor: 'rgba(244, 214, 220, 0.35)' }}
          className="mb-5 rounded-xl border border-[#D99BA8]/75 p-4"
        >
          <p className="text-xs text-[#2A3D34]/70">
            Email akun
          </p>

          <p className="mt-1 break-all text-[13px] font-semibold text-[#2A3D34]">
            {email}
          </p>
        </div>

        {/* STATUS GOOGLE CALENDAR */}
        <div
          style={{ backgroundColor: 'rgba(244, 214, 220, 0.35)' }}
          className="mb-6 rounded-xl border border-[#D99BA8]/75 p-4"
        >
          <div className="flex items-center gap-3">
            <div
              style={{ backgroundColor: '#F4D6DC' }}
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#D99BA8]/75 text-[#2A3D34]"
            >
              <CalendarDays size={20} />
            </div>

            <div className="min-w-0 flex-1">
              <p className="text-[13px] font-semibold text-[#2A3D34]">
                Google Calendar
              </p>

              <p className="mt-1 text-xs text-[#2A3D34]/70">
                {calendarLoading
                  ? 'Sedang memeriksa koneksi kalender...'
                  : calendarConnected
                    ? 'Kalender berhasil terhubung dengan PilahRasa.'
                    : 'Kalender belum terhubung dengan PilahRasa.'}
              </p>
            </div>

            {!calendarLoading && (
              <span
                style={
                  calendarConnected
                    ? { backgroundColor: 'rgba(120, 142, 108, 0.16)', color: '#2A3D34' }
                    : { backgroundColor: '#F5F4F2', color: 'rgba(42, 61, 52, 0.65)' }
                }
                className="shrink-0 rounded-full border border-[#D99BA8]/75 px-3 py-1 text-xs font-semibold"
              >
                {calendarConnected ? 'Aktif' : 'Tidak aktif'}
              </span>
            )}
          </div>
        </div>

        {/* STATUS PASSWORD */}
        <div className="mb-5">
          <div className="flex items-center gap-2">
            <Lock size={18} className="text-[#D99BA8]" />

            <h2 className="text-[14px] font-bold text-[#2A3D34]">
              Keamanan Password
            </h2>
          </div>

          <p className="mt-2 text-[13px] text-[#2A3D34]/75">
            {checkingAccount
              ? 'Memeriksa metode login akun...'
              : hasPassword
                ? 'Akun kamu sudah memiliki password. Masukkan password saat ini untuk menggantinya.'
                : 'Akun kamu belum memiliki password. Buat password agar bisa login menggunakan email dan password.'}
          </p>
        </div>

        {/* FORM PASSWORD */}
        {!checkingAccount && hasPassword !== null && (
          <form onSubmit={handleSubmit} className="space-y-4">
            {/* PASSWORD SAAT INI */}
            {hasPassword && (
              <div>
                <label className="mb-2 block text-[13px] font-medium text-[#2A3D34]">
                  Password saat ini
                </label>

                <div className="relative">
                  <input
                    type={showCurrentPassword ? 'text' : 'password'}
                    value={currentPassword}
                    onChange={(event) =>
                      setCurrentPassword(event.target.value)
                    }
                    placeholder="Masukkan password saat ini"
                    autoComplete="current-password"
                    className={inputClass}
                    required
                  />

                  <button
                    type="button"
                    onClick={() =>
                      setShowCurrentPassword(!showCurrentPassword)
                    }
                    className="absolute right-4 top-1/2 -translate-y-1/2 cursor-pointer text-[#2A3D34]/65 transition hover:text-[#2A3D34]"
                    aria-label={
                      showCurrentPassword
                        ? 'Sembunyikan password'
                        : 'Tampilkan password'
                    }
                  >
                    {showCurrentPassword
                      ? <EyeOff size={18} />
                      : <Eye size={18} />}
                  </button>
                </div>
              </div>
            )}

            {/* PASSWORD BARU */}
            <div>
              <label className="mb-2 block text-[13px] font-medium text-[#2A3D34]">
                {hasPassword ? 'Password baru' : 'Buat password'}
              </label>

              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  placeholder="Minimal 8 karakter"
                  autoComplete="new-password"
                  className={inputClass}
                  minLength={8}
                  required
                />

                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 cursor-pointer text-[#2A3D34]/65 transition hover:text-[#2A3D34]"
                  aria-label={
                    showPassword
                      ? 'Sembunyikan password'
                      : 'Tampilkan password'
                  }
                >
                  {showPassword
                    ? <EyeOff size={18} />
                    : <Eye size={18} />}
                </button>
              </div>
            </div>

            {/* KONFIRMASI PASSWORD */}
            <div>
              <label className="mb-2 block text-[13px] font-medium text-[#2A3D34]">
                Konfirmasi password baru
              </label>

              <div className="relative">
                <input
                  type={showConfirmPassword ? 'text' : 'password'}
                  value={confirmPassword}
                  onChange={(event) =>
                    setConfirmPassword(event.target.value)
                  }
                  placeholder="Ulangi password baru"
                  autoComplete="new-password"
                  className={inputClass}
                  minLength={8}
                  required
                />

                <button
                  type="button"
                  onClick={() =>
                    setShowConfirmPassword(!showConfirmPassword)
                  }
                  className="absolute right-4 top-1/2 -translate-y-1/2 cursor-pointer text-[#2A3D34]/65 transition hover:text-[#2A3D34]"
                  aria-label={
                    showConfirmPassword
                      ? 'Sembunyikan password'
                      : 'Tampilkan password'
                  }
                >
                  {showConfirmPassword
                    ? <EyeOff size={18} />
                    : <Eye size={18} />}
                </button>
              </div>
            </div>

            {/* PESAN ERROR */}
            {errorMessage && (
              <p
                role="alert"
                style={{ backgroundColor: '#F4D6DC', color: '#2A3D34' }}
                className="rounded-xl border border-[#D99BA8] p-3 text-[13px] font-medium"
              >
                {errorMessage}
              </p>
            )}

            {/* PESAN BERHASIL */}
            {message && (
              <p
                role="status"
                style={{ backgroundColor: 'rgba(120, 142, 108, 0.16)', color: '#2A3D34' }}
                className="flex items-center gap-2 rounded-xl border border-[#788E6C]/50 p-3 text-[13px] font-medium"
              >
                <CheckCircle size={17} className="shrink-0 text-[#788E6C]" />
                {message}
              </p>
            )}

            <button
              type="submit"
              disabled={loading}
              style={{ backgroundColor: '#2A3D34', color: '#F5F4F2' }}
              className="w-full cursor-pointer rounded-xl px-5 py-3 text-[13px] font-semibold transition hover:opacity-95 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading
                ? 'Memproses...'
                : hasPassword
                  ? 'Ubah Password'
                  : 'Buat Password'}
            </button>
          </form>
        )}

        {checkingAccount && (
          <p className="text-[13px] text-[#2A3D34]/70">
            Memuat pengaturan akun...
          </p>
        )}

        {!checkingAccount && hasPassword === null && errorMessage && (
          <p
            role="alert"
            style={{ backgroundColor: '#F4D6DC', color: '#2A3D34' }}
            className="rounded-xl border border-[#D99BA8] p-3 text-[13px] font-medium"
          >
            {errorMessage}
          </p>
        )}
      </div>
    </main>
  )
}