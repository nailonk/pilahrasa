
self.addEventListener('push', (event) => {
  let data = {};

  try {
    const payload = event.data ? event.data.text() : '';

    if (payload) {
      try {
        data = JSON.parse(payload);
      } catch {
        data = { message: payload };
      }
    }
  } catch (error) {
    console.error('Gagal membaca payload push:', error);
  }

  const title = data.title || 'PilahRasa';

  const options = {
    body: data.message || data.body || 'Kamu memiliki notifikasi baru.',
    icon: '/images/logo.png',
    badge: '/images/logo.png',
    tag: data.tag || 'pilahrasa-notification',
    renotify: true,
    data: {
      url: data.url || '/',
    },
  };

  event.waitUntil(
    self.registration.showNotification(title, options)
  );
});

self.addEventListener('notificationclick', (event) => {
  event.notification.close();

  event.waitUntil(
    (async () => {
      let targetUrl;

      try {
        targetUrl = new URL(
          event.notification.data?.url || '/',
          self.location.origin
        );

        // Pastikan notifikasi tidak mengarahkan ke domain luar.
        if (targetUrl.origin !== self.location.origin) {
          targetUrl = new URL('/', self.location.origin);
        }
      } catch {
        targetUrl = new URL('/', self.location.origin);
      }

      const clientList = await clients.matchAll({
        type: 'window',
        includeUncontrolled: true,
      });

      // Cari tab PilahRasa yang sudah terbuka.
      for (const client of clientList) {
        if (client.url === targetUrl.href && 'focus' in client) {
          return client.focus();
        }
      }

      // Jika belum ada tab yang sesuai, gunakan tab aplikasi yang tersedia.
      for (const client of clientList) {
        if (new URL(client.url).origin === self.location.origin) {
          if ('navigate' in client) {
            await client.navigate(targetUrl.href);
          }

          return client.focus();
        }
      }

      // Jika belum ada tab aplikasi, buka tab baru.
      return clients.openWindow(targetUrl.href);
    })()
  );
});
