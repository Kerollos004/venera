self.addEventListener("install", () => {
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(self.clients.claim());
});

self.addEventListener("push", function (event) {
  let data = {
    title: "Venera",
    body: "لديك إشعار جديد",
    url: "/notifications",
  };

  if (event.data) {
    try {
      const parsed = event.data.json();
      data = { ...data, ...parsed };
    } catch {
      data.body = event.data.text() || data.body;
    }
  }

  const rawUrl =
    typeof data.url === "string" && data.url.startsWith("/")
      ? data.url
      : "/notifications";

  const options = {
    body: data.body,
    data: { url: rawUrl },
    vibrate: [200, 100, 200],
  };

  // نضيف الأيقونة فقط لو متبعتة أو متأكدين إنها موجودة
  if (data.icon) options.icon = data.icon;
  if (data.badge) options.badge = data.badge;
  if (data.tag) {
    options.tag = data.tag;
    options.renotify = true;
  }

  event.waitUntil(self.registration.showNotification(data.title, options));
});

self.addEventListener("notificationclick", function (event) {
  event.notification.close();
  const relUrl = event.notification?.data?.url || "/notifications";
  const targetUrl = new URL(relUrl, self.location.origin).href;

  event.waitUntil(
    clients.matchAll({ type: "window", includeUncontrolled: true }).then(async (clientList) => {
      for (const client of clientList) {
        if (client.url.startsWith(self.location.origin) && "focus" in client) {
          try {
            if ("navigate" in client && client.url !== targetUrl) {
              await client.navigate(targetUrl);
            }
          } catch {}
          return client.focus();
        }
      }
      if (clients.openWindow) {
        return clients.openWindow(targetUrl);
      }
    })
  );
});
