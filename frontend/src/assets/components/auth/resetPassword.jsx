import { useState } from 'react'
import { Lock, Eye, EyeOff, CheckCircle } from 'lucide-react'
import { supabase } from '../../../lib/supabase'

export default function ResetPassword({ onComplete }) {
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')

  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)

  const [loading, setLoading] = useState(false)
  const [errorMsg, setErrorMsg] = useState('')
  const [successMsg, setSuccessMsg] = useState('')

  const handleSubmit = async (event) => {
    event.preventDefault()

    setErrorMsg('')
    setSuccessMsg('')

    if (password.length < 8) {
      setErrorMsg('Password minimal 8 karakter.')
      return
    }

    if (password !== confirmPassword) {
      setErrorMsg('Konfirmasi password tidak sama.')
      return
    }

    try {
      setLoading(true)

      const { data: sessionData, error: sessionError } =
        await supabase.auth.getSession()

      if (sessionError) throw sessionError

      if (!sessionData.session) {
        throw new Error(
          'Sesi reset password tidak ditemukan. Silakan minta tautan reset baru.'
        )
      }

      const { error } = await supabase.auth.updateUser({
        password,
        data: {
          ...sessionData.session.user.user_metadata,
          has_password: true,
        },
      })

      if (error) throw error

      setSuccessMsg('Password berhasil diperbarui! Mengarahkan ke halaman login...')

      // Keluar dari sesi pemulihan agar pengguna login kembali.
      const { error: signOutError } =
        await supabase.auth.signOut({ scope: 'local' })

      if (signOutError) throw signOutError

      setTimeout(() => {
        onComplete?.()
      }, 1500)

    } catch (error) {
      console.error('RESET PASSWORD ERROR:', error)
      setErrorMsg(
        error.message || 'Gagal memperbarui password. Silakan coba kembali.'
      )
    } finally {
      setLoading(false)
    }
  }

  const inputClass =
    'w-full rounded-xl border border-[#D99BA8]/75 bg-[#faf9f7] px-4 py-3 pr-12 text-[13px] text-[#2A3D34] placeholder:text-[#2A3D34]/45 outline-none transition focus:border-[#D99BA8] focus:bg-[#F5F4F2] focus:ring-2 focus:ring-[#F4D6DC]'

  return (
    <main
      style={{ backgroundColor: '#F5F4F2', color: '#2A3D34' }}
      className="flex min-h-screen items-center justify-center px-5 py-10"
    >
      <div
        style={{ backgroundColor: '#F5F4F2' }}
        className="w-full max-w-md rounded-2xl border border-[#D99BA8]/80 p-7 shadow-[0_10px_28px_rgba(42,61,52,0.06)] sm:p-9"
      >
        <div className="mb-7 text-center">
          <div
            style={{ backgroundColor: '#F4D6DC' }}
            className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl border border-[#D99BA8]/75"
          >
            <Lock size={22} className="text-[#2A3D34]" />
          </div>

          <h1 className="mt-4 text-[25px] font-bold tracking-tight text-[#2A3D34]">
            Reset Password
          </h1>

          <p className="mt-2 text-[13px] text-[#2A3D34]/75">
            Buat password baru untuk akun PilahRasa kamu.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="mb-2 block text-[13px] font-medium text-[#2A3D34]">
              Password baru
            </label>

            <div className="relative">
              <input
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                placeholder="Minimal 8 karakter"
                autoComplete="new-password"
                minLength={8}
                required
                className={inputClass}
              />

              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-4 top-1/2 -translate-y-1/2 cursor-pointer text-[#2A3D34]/65 transition hover:text-[#2A3D34]"
              >
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
          </div>

          <div>
            <label className="mb-2 block text-[13px] font-medium text-[#2A3D34]">
              Konfirmasi password baru
            </label>

            <div className="relative">
              <input
                type={showConfirmPassword ? 'text' : 'password'}
                value={confirmPassword}
                onChange={(event) => setConfirmPassword(event.target.value)}
                placeholder="Ulangi password baru"
                autoComplete="new-password"
                minLength={8}
                required
                className={inputClass}
              />

              <button
                type="button"
                onClick={() =>
                  setShowConfirmPassword(!showConfirmPassword)
                }
                className="absolute right-4 top-1/2 -translate-y-1/2 cursor-pointer text-[#2A3D34]/65 transition hover:text-[#2A3D34]"
              >
                {showConfirmPassword
                  ? <EyeOff size={18} />
                  : <Eye size={18} />}
              </button>
            </div>
          </div>

          {errorMsg && (
            <p
              role="alert"
              style={{ backgroundColor: '#F4D6DC', color: '#2A3D34' }}
              className="rounded-xl border border-[#D99BA8] p-3 text-[13px] font-medium"
            >
              {errorMsg}
            </p>
          )}

          {successMsg && (
            <p
              role="status"
              style={{ backgroundColor: 'rgba(120, 142, 108, 0.16)', color: '#2A3D34' }}
              className="flex items-center gap-2 rounded-xl border border-[#788E6C]/50 p-3 text-[13px] font-medium"
            >
              <CheckCircle size={17} className="shrink-0 text-[#788E6C]" />
              {successMsg}
            </p>
          )}

          <button
            type="submit"
            disabled={loading || Boolean(successMsg)}
            style={{ backgroundColor: '#2A3D34', color: '#F5F4F2' }}
            className="w-full cursor-pointer rounded-xl px-5 py-3 text-[13px] font-semibold shadow-2xs transition hover:opacity-95 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loading ? 'Memproses...' : 'Simpan Password Baru'}
          </button>
        </form>
      </div>
    </main>
  )
}