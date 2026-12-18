# Pilah Rasa

**Status:** Tahap Testing (Prototype untuk Lomba TechComfest)  
**Tim:** pak tolong acc laporan kami | **Kategori:** Web App  
**Demo:** `https://pilahrasa.vercel.app`

---

## 📌 Catatan Penting

Aplikasi ini masih dalam **tahap testing**. Fitur **login sudah berfungsi penuh**, sedangkan fitur **integrasi Kalender** membutuhkan akses akun Google khusus. Untuk memudahkan penilaian, kami menyediakan **akun uji coba** berikut:

| Keterangan | Data |
|---|---|
| Email | `halloduniaku890@gmail.com` |
| Password | `hallodunia` |

> ⚠️ **Akun ini adalah akun khusus untuk testing/lomba**, bukan akun pribadi, dan tidak berisi data sensitif. Akun akan dinonaktifkan/diganti password-nya setelah masa penilaian selesai.

---

## 🎯 Latar Belakang & Masalah

- **Masalah:** Banyak orang sering stres dan kesulitan mengatur waktu, sehingga menumpuk tugas, lupa tenggat waktu, dan kewalahan menentukan kapan harus mulai bekerja.
- **Target pengguna:** Mahasiswa, pelajar, atau pekerja yang mudah stres akibat beban tugas dan butuh cara sederhana untuk mengatur jadwal serta fokus.
- **Urgensi:** Tanpa pengingat *deadline* yang jelas dan ritme kerja yang terukur, stres makin menumpuk dan tugas makin tertinggal.

## 💡 Solusi

**Pilah Rasa** menggabungkan **To-Do List**, **Pomodoro Timer**, dan **Grafik Produktivitas** yang terintegrasi dengan kalender dalam satu web app agar riwayat fokus langsung berdampak pada metrik harian.

---

## ✨ Fitur Utama

| Fitur | Deskripsi | Status |
|---|---|---|
| Login / Autentikasi | Masuk dan keluar akun pengguna serta pengelolaan sesi | ✅ Selesai |
| Dashboard | Ringkasan progres tugas, waktu fokus, pengingat mendatang, widget Pomodoro, catatan harian, dan kalender bulanan | ✅ Selesai |
| To-Do List | Tambah, edit, hapus, centang selesai, cari, filter, estimasi durasi, deadline, dan status tugas | ✅ Selesai |
| Pomodoro Timer | Timer fokus otomatis (3 sesi; jika durasi > 30 menit disertai *short break* kelipatan), *long break*, tugas aktif, dan riwayat sesi | ✅ Selesai |
| Produktivitas | Skor produktivitas, grafik (Hari/Minggu/Bulan/Tahun), rasio selesai vs belum, dan durasi per sesi | ✅ Selesai |
| Integrasi Kalender | Sinkronisasi jadwal/agenda dengan Google Calendar | 🔧 Testing |

---

## 📖 Cara Menggunakan Aplikasi

1. Login ke aplikasi memakai akun uji coba untuk masuk ke **Dashboard**.
2. Di **To-Do List**, klik **+ Tambah Tugas**, isi nama, estimasi menit, dan *deadline* (bisa juga edit, hapus, cari, atau filter).
3. Buka **Pomodoro**, pilih tugas aktif, lalu tekan **Mulai** agar timer berjalan mundur sesuai aturan sistem.
4. Buka **Kalender** untuk melihat jadwal tugas dan memantau *reminder* saat mendekati/masuk waktu *deadline*.
5. Centang tugas yang rampung, lalu cek rekap skor dan grafik di **Produktivitas**.

---

## 🔄 Alur Kerja Sistem

1. **Autentikasi & Pemetaan Awal:** Sesi login memuat data tugas, status *deadline*, dan rekap fokus milik pengguna ke **Dashboard**.
2. **Penjadwalan Otomatis:** Tugas baru dari **To-Do List** disimpan ke database lalu diproyeksikan ke kalender dan antrean *reminder* berdasarkan waktu *deadline*.
3. **Eksekusi Fokus Anti-Stres:** Pemilihan tugas aktif mengunci skema timer di **Pomodoro** (3 sesi fokus; jika sesi > 30 menit disisipi *short break* kelipatan, lalu ditutup *long break* tanpa perlu setel manual).
4. **Sinkronisasi Kalender:** Jadwal dan pengingat sudah terhubung di kalender (tanpa *Allow* ulang Google Calendar), sehingga perubahan status tugas tercermin pada tampilan jadwal.
5. **Agregasi Metrik:** Penyelesaian sesi dan tugas menulis ulang riwayat fokus, lalu menghitung ulang persentase progres, skor, dan grafik di **Produktivitas** serta **Dashboard**.

---

## 🛠️ Teknologi yang Digunakan

- **Frontend:** Vite (deploy di Vercel)
- **Backend:** Express (deploy di Render)
- **Database:** Supabase
- **Autentikasi:** Autentikasi akun pengguna & Google OAuth 2.0 (untuk integrasi kalender)
- **API Eksternal:** Google Calendar API

---

## 🏗️ Arsitektur Singkat

```text
[Pengguna] → [Frontend (Vite / Vercel)] → [Backend (Express API / Render)] → [Database (Supabase)]
                                                            ↓
                                                   [Google Calendar API]
