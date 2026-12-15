// Helper ekstrak ID playlist agar konsisten dengan frontend
function extractPlaylistId(input) {
  const trimmed = (input || '').trim()
  if (!trimmed) return ''

  const urlMatch = /open\.spotify\.com\/(?:intl-[a-z]{2}\/)?playlist\/([a-zA-Z0-9]+)/.exec(trimmed)
  if (urlMatch?.[1]) return urlMatch[1]

  const uriMatch = /^spotify:playlist:([a-zA-Z0-9]+)$/.exec(trimmed)
  if (uriMatch?.[1]) return uriMatch[1]

  return trimmed
}

export async function getMusicSettings(req, res) {
  try {
    const userId = req.user?.id
    // Ganti dengan query database milikmu (misal tabel user_music_settings)
    // const setting = await db.musicSettings.findUnique({ where: { user_id: userId } })
    return res.json({
      data: {
        user_id: userId ?? null,
        playlist_id: '37i9dQZF1DXcBWIGoYBM5M',
        auto_play_with_timer: false,
      },
    })
  } catch (err) {
    console.error('GET MUSIC SETTINGS ERROR:', err)
    return res.status(500).json({ message: 'Gagal memuat pengaturan musik' })
  }
}

export async function updateMusicSettings(req, res) {
  try {
    const userId = req.user?.id
    const { playlist_id, auto_play_with_timer = false } = req.body
    const cleanId = extractPlaylistId(playlist_id)

    if (!cleanId) {
      return res.status(400).json({ message: 'ID atau tautan playlist tidak valid' })
    }

    // Simpan ke database user jika sudah tersedia
    // await db.musicSettings.upsert(...)
    return res.json({
      data: {
        user_id: userId ?? null,
        playlist_id: cleanId,
        auto_play_with_timer: Boolean(auto_play_with_timer),
      },
    })
  } catch (err) {
    console.error('UPDATE MUSIC SETTINGS ERROR:', err)
    return res.status(500).json({ message: 'Gagal menyimpan pengaturan musik' })
  }
}

export async function getSpotifyAuthUrl(req, res) {
  const clientId = process.env.SPOTIFY_CLIENT_ID
  const redirectUri = process.env.SPOTIFY_REDIRECT_URI

  if (!clientId || !redirectUri) {
    return res.status(400).json({
      message: 'SPOTIFY_CLIENT_ID dan SPOTIFY_REDIRECT_URI belum diatur di .env',
    })
  }

  const scope = encodeURIComponent('playlist-read-private playlist-read-collaborative')
  const authUrl =
    `https://accounts.spotify.com/authorize?client_id=${encodeURIComponent(clientId)}` +
    `&response_type=code&redirect_uri=${encodeURIComponent(redirectUri)}&scope=${scope}`

  return res.json({ authUrl })
}

export async function spotifyCallback(req, res) {
  const { code } = req.query
  if (!code) {
    return res.status(400).json({ message: 'Authorization code tidak ditemukan' })
  }
  // Tukar `code` dengan access_token & refresh_token ke https://accounts.spotify.com/api/token
  return res.json({ message: 'Callback Spotify diterima', code })
}

export async function getUserPlaylists(req, res) {
  // Ambil daftar playlist user menggunakan access token Spotify yang tersimpan
  return res.status(501).json({
    message: 'Hubungkan token OAuth Spotify terlebih dahulu untuk mengambil daftar playlist pribadi',
  })
}