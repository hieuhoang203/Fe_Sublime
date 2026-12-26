import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

export async function GET() {
  const firebaseConfig = {
    apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY || "",
    authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN || "",
    projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID || "",
    storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET || "",
    messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID || "",
    appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID || "",
    measurementId: process.env.NEXT_PUBLIC_FIREBASE_MEASUREMENT_ID || "",
  };

  const isConfigured = Boolean(
    firebaseConfig.apiKey && firebaseConfig.projectId && firebaseConfig.appId
  );

  const script = isConfigured
    ? `/* Auto-generated Firebase Cloud Messaging Service Worker */
importScripts("https://www.gstatic.com/firebasejs/11.6.0/firebase-app-compat.js");
importScripts("https://www.gstatic.com/firebasejs/11.6.0/firebase-messaging-compat.js");

firebase.initializeApp(${JSON.stringify(firebaseConfig)});

const messaging = firebase.messaging();

messaging.onBackgroundMessage((payload) => {
  const title =
    (payload.notification && payload.notification.title) ||
    (payload.data && payload.data.title) ||
    "Sublime";
  const body =
    (payload.notification && payload.notification.body) ||
    (payload.data && payload.data.message) ||
    "";
  const icon = (payload.notification && payload.notification.icon) || "/logo.png";
  const image =
    (payload.notification && payload.notification.image) ||
    (payload.data && payload.data.imageUrl);
  const link =
    (payload.data && payload.data.link) ||
    (payload.fcmOptions && payload.fcmOptions.link) ||
    "/";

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
  const targetLink =
    (event.notification && event.notification.data && event.notification.data.link) ||
    "/";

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
`
    : `/* Firebase env vars are not configured yet */`;

  return new NextResponse(script, {
    status: 200,
    headers: {
      "Content-Type": "application/javascript; charset=utf-8",
      "Service-Worker-Allowed": "/",
      "Cache-Control": "no-store, max-age=0",
    },
  });
}
