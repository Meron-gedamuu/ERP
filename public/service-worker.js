// self.addEventListener('push', (event) => {
//     const data = event.data.json();
//     self.registration.showNotification(data.title, {
//       body: data.body,
//       icon: '/4loopLogo.png', // Optional: Add an icon
//     });
//   });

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
        icon: "/4loopLogo.png",
        badge: "/4loopLogo.png",
      });
    }
  });
  
  self.addEventListener("notificationclick", (event) => {
    event.notification.close();
    event.waitUntil(
      self.clients.matchAll({ type: "window", includeUncontrolled: true }).then((clientList) => {
        if (clientList.length > 0) {
          return clientList[0].focus();
        } else {
          return self.clients.openWindow("/");
        }
      })
    );
  });
  