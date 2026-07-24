
self.addEventListener("install", (event) => {
  console.log("Service Worker installed");
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  console.log("Service Worker activated");
});
self.addEventListener("message", (event) => {
  if (event.data && event.data.type === "NEW_MESSAGE") {
    self.registration.showNotification(event.data.payload.title, {
      body: event.data.payload.body,
      icon: "/mianLogo.svg",
      badge: "/mianLogo.svg",
      data: { url: event.data.payload.url }
    });
  }
});

self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  let targetUrl = event.notification.data?.url || "/" // Default to home
  event.waitUntil(
    self.clients.matchAll({ type: "window", includeUncontrolled: true }).then((clientList) => {
      if (clientList.length > 0) {
        return clientList[0].navigate(targetUrl).then((client) => client.focus());
      } else {
        return self.clients.openWindow(targetUrl);
      }
    })
  );
});
