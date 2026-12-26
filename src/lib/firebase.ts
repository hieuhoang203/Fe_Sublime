import { initializeApp, getApps, getApp, FirebaseApp } from "firebase/app";
import { getAnalytics, isSupported as isAnalyticsSupported } from "firebase/analytics";
import {
  getMessaging,
  getToken,
  onMessage,
  isSupported as isMessagingSupported,
  MessagePayload,
  Messaging,
} from "firebase/messaging";

export const firebaseConfig = {
  apiKey:
    process.env.NEXT_PUBLIC_FIREBASE_API_KEY ||
    "AIzaSyBZW44tsCBTtiKJAZ61lRVCqMBLqrVPlzc",
  authDomain:
    process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN ||
    "sublime-b8032.firebaseapp.com",
  projectId:
    process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID || "sublime-b8032",
  storageBucket:
    process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET ||
    "sublime-b8032.firebasestorage.app",
  messagingSenderId:
    process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID || "338811831294",
  appId:
    process.env.NEXT_PUBLIC_FIREBASE_APP_ID ||
    "1:338811831294:web:ac9840745f8d29384336af",
  measurementId:
    process.env.NEXT_PUBLIC_FIREBASE_MEASUREMENT_ID || "G-RJH66HB3B7",
};

export const FIREBASE_VAPID_KEY =
  process.env.NEXT_PUBLIC_FIREBASE_VAPID_KEY ||
  "BN62woMkEe7laSTYuJzGO07ESxEqpzFni_lPXlWg_872YJmJCEPPH9FKKQvIv9vDw1vMSWJk-9fIcxhQB_OtMoM";

let firebaseAppInstance: FirebaseApp | null = null;
let analyticsInitialized = false;

export function getFirebaseApp(): FirebaseApp | null {
  if (typeof window === "undefined") return null;
  if (!firebaseAppInstance) {
    firebaseAppInstance = getApps().length
      ? getApp()
      : initializeApp(firebaseConfig);
  }
  if (!analyticsInitialized) {
    analyticsInitialized = true;
    isAnalyticsSupported()
      .then((supported) => {
        if (supported && firebaseAppInstance) {
          getAnalytics(firebaseAppInstance);
        }
      })
      .catch(() => {});
  }
  return firebaseAppInstance;
}

export async function getFirebaseMessaging(): Promise<Messaging | null> {
  if (typeof window === "undefined") return null;
  const supported = await isMessagingSupported().catch(() => false);
  if (!supported) return null;
  const app = getFirebaseApp();
  if (!app) return null;
  return getMessaging(app);
}

export async function requestFcmToken(
  promptPermission = false
): Promise<{ token: string | null; permission: NotificationPermission | "unsupported" }> {
  if (typeof window === "undefined" || !("Notification" in window)) {
    return { token: null, permission: "unsupported" };
  }

  let permission: NotificationPermission = Notification.permission;
  if (permission === "default" && promptPermission) {
    permission = await Notification.requestPermission();
  }

  if (permission !== "granted") {
    return { token: null, permission };
  }

  const messaging = await getFirebaseMessaging();
  if (!messaging) {
    return { token: null, permission: "unsupported" };
  }

  try {
    let swReg: ServiceWorkerRegistration | undefined;
    if ("serviceWorker" in navigator) {
      swReg = await navigator.serviceWorker.register(
        "/firebase-messaging-sw.js"
      );
      await navigator.serviceWorker.ready;
    }

    const token = await getToken(messaging, {
      vapidKey: FIREBASE_VAPID_KEY,
      serviceWorkerRegistration: swReg,
    });

    return { token: token || null, permission };
  } catch (err) {
    console.warn("FCM getToken failed:", err);
    return { token: null, permission };
  }
}

export async function subscribeForegroundFcm(
  handler: (payload: MessagePayload) => void
): Promise<() => void> {
  const messaging = await getFirebaseMessaging();
  if (!messaging) return () => {};
  return onMessage(messaging, handler);
}
