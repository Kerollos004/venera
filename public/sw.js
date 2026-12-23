self.addEventListener("push", function (event) {
  if (!event.data) return;

  let data = {};
  try {
    data = event.data.json();
  } catch {
    data = {
      title: "Venera",
      body: event.data.text() || "لديك إشعار جديد",
      url: "/notifications",
    };
  }

  const rawUrl = typeof data.url === "string" && data.url.startsWith("/")
    ? data.url
    : "/notifications";

  const title = data.title || "Venera";
  const options = {
    body: data.body || "",
    icon: data.icon || "/icons/icon-192x192.png",
    badge: data.badge || "/icons/icon-192x192.png",
    tag: data.tag || undefined,
    renotify: Boolean(data.tag),
    data: {
      url: rawUrl,
    },
    vibrate: [100, 50, 100],
  };

  event.waitUntil(self.registration.showNotification(title, options));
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
          } catch {
            // fallback لو المتصفح رفض navigate
          }
          return client.focus();
        }
      }
      if (clients.openWindow) {
        return clients.openWindow(targetUrl);
      }
    })
  );
});