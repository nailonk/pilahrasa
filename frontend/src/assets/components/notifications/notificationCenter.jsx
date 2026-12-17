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

      await navigator.serviceWorker.register('/sw.js');
      const registration = await navigator.serviceWorker.ready;
      let subscription =
        await registration.pushManager.getSubscription();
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
        className="relative flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-full text-[#2A3D34]/80 transition hover:bg-[#F4D6DC]/55 hover:text-[#2A3D34] active:bg-[#F4D6DC]"
        title="Notifikasi"
        aria-label="Buka notifikasi"
        aria-expanded={isOpen}
      >
        <Bell size={19} />

        {unreadCount > 0 && (
          <span
            style={{ backgroundColor: '#2A3D34', color: '#F5F4F2' }}
            className="absolute -right-0.5 -top-0.5 flex h-[17px] min-w-[17px] items-center justify-center rounded-full border border-[#F5F4F2] px-1 text-[9px] font-bold"
          >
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
            style={{ backgroundColor: 'rgba(42, 61, 52, 0.14)' }}
            className="fixed inset-0 z-40 cursor-default sm:bg-transparent"
            onClick={() => setIsOpen(false)}
            aria-label="Tutup panel notifikasi"
          />

          {/* PANEL */}
          <div
            style={{ backgroundColor: '#F5F4F2', color: '#2A3D34' }}
            className="
              fixed left-3 right-3 top-16 z-50
              flex max-h-[calc(100dvh-5rem)] flex-col
              overflow-hidden rounded-2xl
              border border-[#D99BA8]/80 shadow-[0_14px_34px_rgba(42,61,52,0.12)]

              sm:absolute sm:left-auto sm:right-0 sm:top-12
              sm:w-[350px] sm:max-h-[min(500px,calc(100dvh-6rem))]
            "
          >
            {/* HEADER */}
            <div className="flex shrink-0 items-center justify-between gap-2 border-b border-dashed border-[#D99BA8]/80 px-3 py-3 sm:px-4">
              <div className="min-w-0">
                <h3 className="text-[14px] font-bold text-[#2A3D34]">
                  Notifikasi
                </h3>

                <p className="text-[11px] text-[#2A3D34]/65">
                  {unreadCount} belum dibaca
                </p>
              </div>

              <div className="flex shrink-0 items-center gap-1 sm:gap-1.5">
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
                  className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg text-[#2A3D34]/80 transition hover:bg-[#F4D6DC]/65 hover:text-[#2A3D34] disabled:cursor-wait disabled:opacity-50"
                >
                  <BellRing
                    size={16}
                    className={pushSubscribed ? 'text-[#788E6C]' : 'text-[#2A3D34]'}
                  />
                </button>

                {/* TANDAI SEMUA DIBACA */}
                {unreadCount > 0 && (
                  <button
                    type="button"
                    onClick={handleMarkAllAsRead}
                    className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg text-[#788E6C] transition hover:bg-[#F4D6DC]/65 hover:text-[#2A3D34]"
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
                    className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg text-[#2A3D34]/60 transition hover:bg-[#F4D6DC] hover:text-[#2A3D34] disabled:opacity-50"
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
                  className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full text-[#2A3D34]/70 transition hover:bg-[#F4D6DC]/65 hover:text-[#2A3D34]"
                  aria-label="Tutup"
                >
                  <X size={17} />
                </button>
              </div>
            </div>

            {/* ERROR BROWSER PUSH */}
            {browserError && (
              <div
                style={{ backgroundColor: '#F4D6DC' }}
                className="border-b border-[#D99BA8]/80 px-4 py-2"
              >
                <p className="break-words text-xs font-medium text-[#2A3D34]">
                  {browserError}
                </p>
              </div>
            )}

            {/* STATUS BROWSER */}
            {browserPermission === 'denied' && (
              <div
                style={{ backgroundColor: 'rgba(244, 214, 220, 0.55)' }}
                className="border-b border-[#D99BA8]/75 px-4 py-2"
              >
                <p className="text-xs text-[#2A3D34]/85">
                  Izin notifikasi browser sedang diblokir.
                  Ubah izin melalui pengaturan situs di browser.
                </p>
              </div>
            )}

            {/* ERROR OPERASI NOTIFIKASI */}
            {error && (
              <div
                style={{ backgroundColor: '#F4D6DC' }}
                className="border-b border-[#D99BA8]/80 px-4 py-2"
              >
                <p className="break-words text-xs font-medium text-[#2A3D34]">
                  {error}
                </p>
              </div>
            )}

            {/* DAFTAR NOTIFIKASI */}
            <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain">
              {loading ? (
                <div className="px-4 py-10 text-center text-xs text-[#2A3D34]/70">
                  Memuat notifikasi...
                </div>
              ) : notifications.length === 0 ? (
                <div className="flex flex-col items-center px-4 py-10 text-center">
                  <div
                    style={{ backgroundColor: 'rgba(244, 214, 220, 0.55)' }}
                    className="mb-3 flex h-12 w-12 items-center justify-center rounded-full border border-[#D99BA8]/75"
                  >
                    <BellOff
                      size={22}
                      className="text-[#2A3D34]/75"
                    />
                  </div>

                  <p className="text-[13px] font-bold text-[#2A3D34]">
                    Belum ada notifikasi
                  </p>

                  <p className="mt-1 max-w-[230px] text-[11px] leading-relaxed text-[#2A3D34]/65">
                    Notifikasi aktivitasmu akan muncul di sini.
                  </p>
                </div>
              ) : (
                notifications.map((item) => (
                  <div
                    key={item.id}
                    style={
                      !item.is_read
                        ? { backgroundColor: 'rgba(244, 214, 220, 0.35)' }
                        : { backgroundColor: '#F5F4F2' }
                    }
                    className="border-b border-[#D99BA8]/50 px-3 py-3 transition hover:bg-[#F4D6DC]/50 sm:px-4"
                  >
                    <div className="flex items-start gap-3">
                      {/* INDIKATOR STATUS */}
                      <div className="mt-1.5 flex h-2 w-2 shrink-0 items-center justify-center">
                        <span
                          style={{
                            backgroundColor: !item.is_read
                              ? '#D99BA8'
                              : 'transparent',
                          }}
                          className="h-2 w-2 rounded-full"
                        />
                      </div>

                      <div className="min-w-0 flex-1">
                        <p className="break-words text-[13px] font-bold text-[#2A3D34]">
                          {item.title}
                        </p>

                        <p className="mt-1 whitespace-pre-wrap break-words text-[11px] leading-relaxed text-[#2A3D34]/75">
                          {item.message}
                        </p>

                        <p className="mt-2 text-[10px] text-[#2A3D34]/60">
                          {formatDate(item.created_at)}
                        </p>

                        {/* AKSI NOTIFIKASI */}
                        <div className="mt-2 flex items-center gap-1.5">
                          {!item.is_read && (
                            <button
                              type="button"
                              onClick={() =>
                                handleMarkAsRead(item.id)
                              }
                              title="Tandai dibaca"
                              aria-label="Tandai dibaca"
                              className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg text-[#788E6C] transition hover:bg-[#F4D6DC]/75 hover:text-[#2A3D34]"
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
                            className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg text-[#2A3D34]/65 transition hover:bg-[#F4D6DC] hover:text-[#2A3D34]"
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
            <div
              style={{ backgroundColor: 'rgba(244, 214, 220, 0.35)' }}
              className="shrink-0 border-t border-[#D99BA8]/70 px-3 py-2 sm:px-4"
            >
              <p className="text-center text-[10px] text-[#2A3D34]/65">
                PilahRasa · Notification Center
              </p>
            </div>

            {/* DIALOG KONFIRMASI HAPUS SEMUA */}
            {showDeleteConfirm && (
              <div
                style={{ backgroundColor: 'rgba(42, 61, 52, 0.32)' }}
                className="absolute inset-0 z-[60] flex items-center justify-center p-4"
              >
                <div
                  role="alertdialog"
                  aria-modal="true"
                  aria-labelledby="delete-confirm-title"
                  style={{ backgroundColor: '#F5F4F2', color: '#2A3D34' }}
                  className="w-full max-w-[290px] rounded-2xl border border-[#D99BA8] p-5 shadow-xl"
                >
                  <div
                    style={{ backgroundColor: '#F4D6DC' }}
                    className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full border border-[#D99BA8]/75"
                  >
                    <Trash2
                      size={22}
                      className="text-[#2A3D34]"
                    />
                  </div>

                  <h3
                    id="delete-confirm-title"
                    className="text-center text-[14px] font-bold text-[#2A3D34]"
                  >
                    Hapus Semua Notifikasi?
                  </h3>

                  <p className="mt-2 text-center text-xs leading-relaxed text-[#2A3D34]/70">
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
                      style={{ backgroundColor: '#F5F4F2' }}
                      className="flex-1 cursor-pointer rounded-xl border border-[#D99BA8]/80 px-3 py-2.5 text-xs font-semibold text-[#2A3D34] transition hover:bg-[#F4D6DC]/60 disabled:opacity-50"
                    >
                      Batal
                    </button>

                    <button
                      type="button"
                      onClick={handleDeleteAll}
                      disabled={deleteAllLoading}
                      style={{ backgroundColor: '#2A3D34', color: '#F5F4F2' }}
                      className="flex-1 cursor-pointer rounded-xl px-3 py-2.5 text-xs font-semibold transition hover:opacity-95 disabled:cursor-wait disabled:opacity-50"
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