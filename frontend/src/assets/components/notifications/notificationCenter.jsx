
import { useEffect, useState } from 'react';
import {
  Bell,
  BellRing,
  CheckCheck,
  Trash2,
  X,
  BellOff,
} from 'lucide-react';

import { apiFetch } from '../../../lib/api';

// Mengubah VAPID Public Key ke format Uint8Array
const urlBase64ToUint8Array = (base64String) => {
  const padding = '='.repeat(
    (4 - (base64String.length % 4)) % 4
  );

  const base64 = (base64String + padding)
    .replace(/-/g, '+')
    .replace(/_/g, '/');

  const rawData = window.atob(base64);

  return Uint8Array.from(
    [...rawData].map((char) => char.charCodeAt(0))
  );
};

export default function NotificationCenter() {
  const [isOpen, setIsOpen] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Status izin notifikasi browser
  const [browserPermission, setBrowserPermission] = useState(
    () =>
      typeof window !== 'undefined' &&
      'Notification' in window
        ? Notification.permission
        : 'unsupported'
  );

  const [browserLoading, setBrowserLoading] = useState(false);
  const [pushSubscribed, setPushSubscribed] = useState(false);
  const [browserError, setBrowserError] = useState('');

  // Status penghapusan semua notifikasi
  const [deleteAllLoading, setDeleteAllLoading] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

  // Mengambil jumlah notifikasi belum dibaca
  const fetchUnreadCount = async () => {
    try {
      const result = await apiFetch('/notification/unread-count');

      setUnreadCount(result.unreadCount || 0);
    } catch (err) {
      console.error(
        'Gagal mengambil jumlah notifikasi:',
        err
      );
    }
  };

  // Mengambil daftar notifikasi
  const fetchNotifications = async () => {
    try {
      setLoading(true);
      setError('');

      const result = await apiFetch('/notification');

      setNotifications(result.data || []);
    } catch (err) {
      setError(
        err.message || 'Gagal mengambil notifikasi.'
      );
    } finally {
      setLoading(false);
    }
  };

  // Mengaktifkan Browser Push Notification
  const handleEnableBrowserNotification = async () => {
    try {
      setBrowserLoading(true);
      setBrowserError('');

      // Periksa dukungan browser
      if (
        !('serviceWorker' in navigator) ||
        !('Notification' in window) ||
        !('PushManager' in window)
      ) {
        throw new Error(
          'Browser ini belum mendukung Web Push Notification.'
        );
      }

      // Periksa VAPID Public Key
      const publicKey = import.meta.env.VITE_VAPID_PUBLIC_KEY;

      if (!publicKey) {
        throw new Error(
          'VAPID Public Key belum diatur di frontend/.env.'
        );
      }

      // Periksa izin browser
      let permission = Notification.permission;

      if (permission !== 'granted') {
        permission = await Notification.requestPermission();
      }

      setBrowserPermission(permission);

      if (permission !== 'granted') {
        throw new Error(
          permission === 'denied'
            ? 'Izin notifikasi ditolak. Ubah melalui pengaturan situs di Chrome.'
            : 'Izin notifikasi belum diberikan.'
        );
      }

      // Daftarkan Service Worker
      await navigator.serviceWorker.register('/sw.js');

      // Tunggu sampai Service Worker siap
      const registration = await navigator.serviceWorker.ready;

      // Periksa subscription yang sudah ada
      let subscription =
        await registration.pushManager.getSubscription();

      // Buat subscription jika belum tersedia
      if (!subscription) {
        subscription = await registration.pushManager.subscribe({
          userVisibleOnly: true,
          applicationServerKey:
            urlBase64ToUint8Array(publicKey),
        });
      }

      // Kirim subscription ke backend
      await apiFetch('/notification/push-subscription', {
        method: 'POST',
        body: JSON.stringify(subscription),
      });

      setPushSubscribed(true);
      setBrowserError('');

      console.log(
        'Push subscription berhasil disimpan.'
      );
    } catch (err) {
      console.error(
        'ENABLE PUSH NOTIFICATION ERROR:',
        err
      );

      setBrowserError(
        err.message || 'Gagal mengaktifkan notifikasi browser.'
      );
    } finally {
      setBrowserLoading(false);
    }
  };

  // Memperbarui jumlah notifikasi secara berkala
  useEffect(() => {
    fetchUnreadCount();

    const interval = setInterval(() => {
      fetchUnreadCount();
    }, 30000);

    return () => clearInterval(interval);
  }, []);

  // Memperbarui status izin browser
  useEffect(() => {
    if (
      typeof window === 'undefined' ||
      !('Notification' in window)
    ) {
      return;
    }

    const updatePermission = () => {
      setBrowserPermission(Notification.permission);
    };

    document.addEventListener(
      'visibilitychange',
      updatePermission
    );

    return () => {
      document.removeEventListener(
        'visibilitychange',
        updatePermission
      );
    };
  }, []);

  // Membuka panel dan mengambil daftar notifikasi
  const handleToggle = () => {
    const nextState = !isOpen;

    setIsOpen(nextState);

    if (nextState) {
      fetchNotifications();
      fetchUnreadCount();
    }
  };

  // Tandai satu notifikasi sudah dibaca
  const handleMarkAsRead = async (id) => {
    try {
      await apiFetch(`/notification/${id}/read`, {
        method: 'PATCH',
      });

      setNotifications((prev) =>
        prev.map((item) =>
          item.id === id
            ? { ...item, is_read: true }
            : item
        )
      );

      setUnreadCount((prev) =>
        Math.max(0, prev - 1)
      );
    } catch (err) {
      setError(
        err.message || 'Gagal memperbarui notifikasi.'
      );
    }
  };

  // Tandai semua notifikasi sudah dibaca
  const handleMarkAllAsRead = async () => {
    try {
      await apiFetch('/notification/read-all', {
        method: 'PATCH',
      });

      setNotifications((prev) =>
        prev.map((item) => ({
          ...item,
          is_read: true,
        }))
      );

      setUnreadCount(0);
    } catch (err) {
      setError(
        err.message || 'Gagal menandai semua notifikasi.'
      );
    }
  };

  // Hapus satu notifikasi
  const handleDelete = async (id) => {
    try {
      const target = notifications.find(
        (item) => item.id === id
      );

      await apiFetch(`/notification/${id}`, {
        method: 'DELETE',
      });

      setNotifications((prev) =>
        prev.filter((item) => item.id !== id)
      );

      if (target && !target.is_read) {
        setUnreadCount((prev) =>
          Math.max(0, prev - 1)
        );
      }
    } catch (err) {
      setError(
        err.message || 'Gagal menghapus notifikasi.'
      );
    }
  };

  // Hapus semua notifikasi
  const handleDeleteAll = async () => {
    try {
      setDeleteAllLoading(true);
      setError('');

      await apiFetch('/notification/delete-all', {
        method: 'DELETE',
      });

      setNotifications([]);
      setUnreadCount(0);
      setShowDeleteConfirm(false);
    } catch (err) {
      setError(
        err.message || 'Gagal menghapus semua notifikasi.'
      );
    } finally {
      setDeleteAllLoading(false);
    }
  };

  // Format tanggal notifikasi
  const formatDate = (date) => {
    return new Intl.DateTimeFormat('id-ID', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    }).format(new Date(date));
  };

  return (
    <div className="relative">
      {/* TOMBOL LONCENG */}
      <button
        type="button"
        onClick={handleToggle}
        className="relative flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-[#76647f] transition hover:bg-pink-50 active:bg-pink-100"
        title="Notifikasi"
        aria-label="Buka notifikasi"
        aria-expanded={isOpen}
      >
        <Bell size={19} />

        {unreadCount > 0 && (
          <span className="absolute -right-0.5 -top-0.5 flex h-[17px] min-w-[17px] items-center justify-center rounded-full bg-pink-500 px-1 text-[9px] font-bold text-white">
            {unreadCount > 99 ? '99+' : unreadCount}
          </span>
        )}
      </button>

      {/* PANEL NOTIFIKASI */}
      {isOpen && (
        <>
          {/* BACKDROP */}
          <button
            type="button"
            className="fixed inset-0 z-40 cursor-default bg-black/10 sm:bg-transparent"
            onClick={() => setIsOpen(false)}
            aria-label="Tutup panel notifikasi"
          />

          {/* PANEL */}
          <div
            className="
              fixed left-3 right-3 top-16 z-50
              flex max-h-[calc(100dvh-5rem)] flex-col
              overflow-hidden rounded-2xl
              border border-pink-100 bg-white shadow-xl

              sm:absolute sm:left-auto sm:right-0 sm:top-12
              sm:w-[350px] sm:max-h-[min(500px,calc(100dvh-6rem))]
            "
          >
            {/* HEADER */}
            <div className="flex shrink-0 items-center justify-between gap-2 border-b border-pink-100 px-3 py-3 sm:px-4">
              <div className="min-w-0">
                <h3 className="text-sm font-bold text-[#4a3b53]">
                  Notifikasi
                </h3>

                <p className="text-[11px] text-[#9b8ba2]">
                  {unreadCount} belum dibaca
                </p>
              </div>

              <div className="flex shrink-0 items-center gap-1 sm:gap-2">
                {/* AKTIFKAN NOTIFIKASI BROWSER */}
                <button
                  type="button"
                  onClick={handleEnableBrowserNotification}
                  disabled={browserLoading}
                  title={
                    browserLoading
                      ? 'Mengaktifkan notifikasi...'
                      : pushSubscribed
                        ? 'Subscription notifikasi tersimpan'
                        : 'Aktifkan notifikasi browser'
                  }
                  aria-label="Aktifkan notifikasi browser"
                  className="flex h-9 w-9 items-center justify-center rounded-lg text-pink-500 transition hover:bg-pink-50 disabled:cursor-wait disabled:opacity-50"
                >
                  <BellRing size={16} />
                </button>

                {/* TANDAI SEMUA DIBACA */}
                {unreadCount > 0 && (
                  <button
                    type="button"
                    onClick={handleMarkAllAsRead}
                    className="flex h-9 w-9 items-center justify-center rounded-lg text-pink-500 transition hover:bg-pink-50 hover:text-pink-700"
                    title="Tandai semua sudah dibaca"
                    aria-label="Tandai semua sudah dibaca"
                  >
                    <CheckCheck size={16} />
                  </button>
                )}

                {/* HAPUS SEMUA */}
                {notifications.length > 0 && (
                  <button
                    type="button"
                    onClick={() => setShowDeleteConfirm(true)}
                    disabled={deleteAllLoading}
                    className="flex h-9 w-9 items-center justify-center rounded-lg text-[#b5a8ba] transition hover:bg-red-50 hover:text-red-500 disabled:opacity-50"
                    title="Hapus semua notifikasi"
                    aria-label="Hapus semua notifikasi"
                  >
                    <Trash2 size={16} />
                  </button>
                )}

                {/* TUTUP PANEL */}
                <button
                  type="button"
                  onClick={() => setIsOpen(false)}
                  className="flex h-9 w-9 items-center justify-center rounded-full text-[#9b8ba2] transition hover:bg-pink-50"
                  aria-label="Tutup"
                >
                  <X size={17} />
                </button>
              </div>
            </div>

            {/* ERROR BROWSER PUSH */}
            {browserError && (
              <div className="border-b border-red-100 bg-red-50 px-4 py-2">
                <p className="break-words text-xs text-red-500">
                  {browserError}
                </p>
              </div>
            )}

            {/* STATUS BROWSER */}
            {browserPermission === 'denied' && (
              <div className="border-b border-amber-100 bg-amber-50 px-4 py-2">
                <p className="text-xs text-amber-700">
                  Izin notifikasi browser sedang diblokir.
                  Ubah izin melalui pengaturan situs di browser.
                </p>
              </div>
            )}

            {/* ERROR OPERASI NOTIFIKASI */}
            {error && (
              <div className="border-b border-red-100 bg-red-50 px-4 py-2">
                <p className="break-words text-xs text-red-500">
                  {error}
                </p>
              </div>
            )}

            {/* DAFTAR NOTIFIKASI */}
            <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain">
              {loading ? (
                <div className="px-4 py-10 text-center text-xs text-[#9b8ba2]">
                  Memuat notifikasi...
                </div>
              ) : notifications.length === 0 ? (
                <div className="flex flex-col items-center px-4 py-10 text-center">
                  <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-pink-50">
                    <BellOff
                      size={22}
                      className="text-pink-300"
                    />
                  </div>

                  <p className="text-sm font-semibold text-[#4a3b53]">
                    Belum ada notifikasi
                  </p>

                  <p className="mt-1 max-w-[230px] text-[11px] leading-relaxed text-[#9b8ba2]">
                    Notifikasi aktivitasmu akan muncul di sini.
                  </p>
                </div>
              ) : (
                notifications.map((item) => (
                  <div
                    key={item.id}
                    className={`border-b border-pink-50 px-3 py-3 transition hover:bg-pink-50/50 sm:px-4 ${
                      !item.is_read
                        ? 'bg-pink-50/40'
                        : 'bg-white'
                    }`}
                  >
                    <div className="flex items-start gap-3">
                      {/* INDIKATOR STATUS */}
                      <div className="mt-1.5 flex h-2 w-2 shrink-0 items-center justify-center">
                        <span
                          className={`h-2 w-2 rounded-full ${
                            !item.is_read
                              ? 'bg-pink-400'
                              : 'bg-transparent'
                          }`}
                        />
                      </div>

                      <div className="min-w-0 flex-1">
                        <p className="break-words text-xs font-bold text-[#4a3b53]">
                          {item.title}
                        </p>

                        <p className="mt-1 whitespace-pre-wrap break-words text-[11px] leading-relaxed text-[#76647f]">
                          {item.message}
                        </p>

                        <p className="mt-2 text-[10px] text-[#aa9eaf]">
                          {formatDate(item.created_at)}
                        </p>

                        {/* AKSI NOTIFIKASI */}
                        <div className="mt-2 flex items-center gap-2">
                          {!item.is_read && (
                            <button
                              type="button"
                              onClick={() =>
                                handleMarkAsRead(item.id)
                              }
                              title="Tandai dibaca"
                              aria-label="Tandai dibaca"
                              className="flex h-8 w-8 items-center justify-center rounded-lg text-pink-500 transition hover:bg-pink-50"
                            >
                              <CheckCheck size={15} />
                            </button>
                          )}

                          <button
                            type="button"
                            onClick={() =>
                              handleDelete(item.id)
                            }
                            title="Hapus notifikasi"
                            aria-label="Hapus notifikasi"
                            className="flex h-8 w-8 items-center justify-center rounded-lg text-[#b5a8ba] transition hover:bg-red-50 hover:text-red-500"
                          >
                            <Trash2 size={15} />
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>

            {/* FOOTER */}
            <div className="shrink-0 border-t border-pink-100 bg-[#fffafd] px-3 py-2 sm:px-4">
              <p className="text-center text-[10px] text-[#aa9eaf]">
                PilahRasa · Notification Center
              </p>
            </div>

            {/* DIALOG KONFIRMASI HAPUS SEMUA */}
            {showDeleteConfirm && (
              <div className="absolute inset-0 z-[60] flex items-center justify-center bg-black/30 p-4">
                <div
                  role="alertdialog"
                  aria-modal="true"
                  aria-labelledby="delete-confirm-title"
                  className="w-full max-w-[290px] rounded-2xl bg-white p-5 shadow-xl"
                >
                  <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-red-50">
                    <Trash2
                      size={22}
                      className="text-red-500"
                    />
                  </div>

                  <h3
                    id="delete-confirm-title"
                    className="text-center text-sm font-bold text-[#4a3b53]"
                  >
                    Hapus Semua Notifikasi?
                  </h3>

                  <p className="mt-2 text-center text-xs leading-relaxed text-[#9b8ba2]">
                    Semua notifikasi akan dihapus secara
                    permanen dan tidak dapat dikembalikan.
                  </p>

                  <div className="mt-5 flex gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        setShowDeleteConfirm(false)
                      }
                      disabled={deleteAllLoading}
                      className="flex-1 rounded-xl border border-pink-100 px-3 py-2.5 text-xs font-semibold text-[#76647f] transition hover:bg-pink-50 disabled:opacity-50"
                    >
                      Batal
                    </button>

                    <button
                      type="button"
                      onClick={handleDeleteAll}
                      disabled={deleteAllLoading}
                      className="flex-1 rounded-xl bg-red-500 px-3 py-2.5 text-xs font-semibold text-white transition hover:bg-red-600 disabled:cursor-wait disabled:opacity-50"
                    >
                      {deleteAllLoading
                        ? 'Menghapus...'
                        : 'Ya, Hapus'}
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
}
