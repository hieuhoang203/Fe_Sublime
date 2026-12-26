/* eslint-disable no-undef */
importScripts(
  "https://www.gstatic.com/firebasejs/11.6.0/firebase-app-compat.js"
);
importScripts(
  "https://www.gstatic.com/firebasejs/11.6.0/firebase-messaging-compat.js"
);

firebase.initializeApp({
  apiKey: "AIzaSyBZW44tsCBTtiKJAZ61lRVCqMBLqrVPlzc",
  authDomain: "sublime-b8032.firebaseapp.com",
  projectId: "sublime-b8032",
  storageBucket: "sublime-b8032.firebasestorage.app",
  messagingSenderId: "338811831294",
  appId: "1:338811831294:web:ac9840745f8d29384336af",
  measurementId: "G-RJH66HB3B7",
});

const messaging = firebase.messaging();

// Handle background push notifications when Sublime tab is not focused
messaging.onBackgroundMessage((payload) => {
  const title =
    payload.notification?.title || payload.data?.title || "Sublime";
  const body = payload.notification?.body || payload.data?.message || "";
  const icon = payload.notification?.icon || "/logo.png";
  const image = payload.notification?.image || payload.data?.imageUrl;
  const link = payload.data?.link || payload.fcmOptions?.link || "/";

  self.registration.showNotification(title, {
    body,
    icon,
    badge: "/logo.png",
    image,
    data: { link },
  });
});

self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  const targetLink = event.notification?.data?.link || "/";

  event.waitUntil(
    clients
      .matchAll({ type: "window", includeUncontrolled: true })
      .then((clientList) => {
        for (const client of clientList) {
          if ("focus" in client) {
            client.focus();
            if ("navigate" in client) {
              client.navigate(targetLink);
            }
            return;
          }
        }
        if (clients.openWindow) {
          return clients.openWindow(targetLink);
        }
      })
  );
});
