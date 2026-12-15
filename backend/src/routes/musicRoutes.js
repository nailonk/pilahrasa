import express from 'express'
import {
  getMusicSettings,
  updateMusicSettings,
  getSpotifyAuthUrl,
  spotifyCallback,
  getUserPlaylists,
} from '../controller/musicController.js'
// Jika ada middleware auth di folder src/middleware, import dan pasang di sini, misalnya:
// import { requireAuth } from '../middleware/authMiddleware.js'

const router = express.Router()

// 1. Pengaturan playlist Pomodoro per user (ID/URL playlist tersimpan di DB)
router.get('/music/settings', getMusicSettings)
router.put('/music/settings', updateMusicSettings)

// 2. Opsional: OAuth & ambil playlist akun Spotify user
router.get('/music/spotify/auth-url', getSpotifyAuthUrl)
router.get('/music/spotify/callback', spotifyCallback)
router.get('/music/spotify/playlists', getUserPlaylists)

export default router