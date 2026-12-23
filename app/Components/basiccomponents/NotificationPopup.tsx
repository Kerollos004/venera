"use client";

import React, { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { supabase } from "../assets/supabase-client";

const DELAY_SECONDS = 5;
const DISMISS_KEY = "venera_push_dismissed_until";
const DISMISS_HOURS = 24;

function urlBase64ToUint8Array(base64String: string) {
  const padding = "=".repeat((4 - (base64String.length % 4)) % 4);
  const base64 = (base64String + padding).replace(/-/g, "+").replace(/_/g, "/");
  const rawData = window.atob(base64);
  const outputArray = new Uint8Array(rawData.length);
  for (let i = 0; i < rawData.length; ++i) {
    outputArray[i] = rawData.charCodeAt(i);
  }
  return outputArray;
}

async function syncSubscriptionToDb(subscription: PushSubscription, userId: string) {
  const jsonSub = subscription.toJSON();
  const endpoint = jsonSub.endpoint;
  const p256dh = jsonSub.keys?.p256dh;
  const auth = jsonSub.keys?.auth;

  if (!endpoint || !p256dh || !auth || !userId) return;

  const { error } = await supabase
    .from("push_subscriptions")
    .upsert(
      {
        user_id: userId,
        endpoint,
        p256dh,
        auth,
      },
      { onConflict: "endpoint" }
    );

  if (error) {
    console.error("Failed to sync push subscription:", error.message);
  }
}

export default function PushPermissionPopup() {
  const { t, i18n } = useTranslation();
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    let isMounted = true;
    let timer: ReturnType<typeof setTimeout> | null = null;

    async function checkShouldShow() {
      if (typeof window === "undefined") return;
      if (!("Notification" in window) || !("serviceWorker" in navigator)) return;
      if (Notification.permission === "denied") return;

      let registration: ServiceWorkerRegistration | null = null;
      try {
        registration = await navigator.serviceWorker.register("/sw.js");
      } catch (err) {
        console.error("SW registration failed:", err);
      }

      const { data: userData } = await supabase.auth.getUser();
      const userId = userData?.user?.id;

      // لو الإذن متفعل بالفعل، أعد المزامنة لو الاشتراك اتمسح من الداتا بيز
      if (Notification.permission === "granted") {
        if (userId && registration) {
          const { data: existingSub } = await supabase
            .from("push_subscriptions")
            .select("id")
            .eq("user_id", userId)
            .limit(1);

          let sub = await registration.pushManager.getSubscription();
          const vapidPublicKey = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY;

          if (!sub && vapidPublicKey) {
            try {
              sub = await registration.pushManager.subscribe({
                userVisibleOnly: true,
                applicationServerKey: urlBase64ToUint8Array(vapidPublicKey),
              });
            } catch (err) {
              console.error("Failed to resubscribe push:", err);
            }
          }

          if (sub && (!existingSub || existingSub.length === 0)) {
            await syncSubscriptionToDb(sub, userId);
          }
        }
        return;
      }

      const dismissedUntil = Number(localStorage.getItem(DISMISS_KEY) || "0");
      if (dismissedUntil > Date.now()) return;

      if (userId) {
        const { data: existingSub } = await supabase
          .from("push_subscriptions")
          .select("id")
          .eq("user_id", userId)
          .limit(1);

        if (existingSub && existingSub.length > 0) {
          return;
        }
      }

      if (!isMounted) return;

      timer = setTimeout(() => {
        if (isMounted) setOpen(true);
      }, DELAY_SECONDS * 1000);
    }

    checkShouldShow();

    const { data: authListener } = supabase.auth.onAuthStateChange((event) => {
      if (event === "SIGNED_IN") {
        checkShouldShow();
      }
    });

    return () => {
      isMounted = false;
      if (timer) clearTimeout(timer);
      authListener.subscription.unsubscribe();
    };
  }, []);

  function handleDismiss() {
    try {
      localStorage.setItem(DISMISS_KEY, String(Date.now() + DISMISS_HOURS * 60 * 60 * 1000));
    } catch {
      // تجاهل لو storage مقفول
    }
    setOpen(false);
  }

  async function handleEnable() {
    if (loading) return;
    setLoading(true);

    try {
      const vapidPublicKey = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY;
      if (!vapidPublicKey) {
        console.error("NEXT_PUBLIC_VAPID_PUBLIC_KEY is missing");
        setOpen(false);
        return;
      }

      const permission = await Notification.requestPermission();
      if (permission !== "granted") {
        handleDismiss();
        return;
      }

      const registration = await navigator.serviceWorker.ready;
      let subscription = await registration.pushManager.getSubscription();

      if (!subscription) {
        subscription = await registration.pushManager.subscribe({
          userVisibleOnly: true,
          applicationServerKey: urlBase64ToUint8Array(vapidPublicKey),
        });
      }

      const { data: userData } = await supabase.auth.getUser();
      const userId = userData?.user?.id;

      if (userId) {
        await syncSubscriptionToDb(subscription, userId);
      }

      setOpen(false);
    } catch (err) {
      console.error("Failed to subscribe to push notifications:", err);
      setOpen(false);
    } finally {
      setLoading(false);
    }
  }

  if (!open) return null;

  const isRtl = i18n.language?.startsWith("ar");

  return (
    <div
      dir={isRtl ? "rtl" : "ltr"}
      style={{
        position: "fixed",
        bottom: "24px",
        right: "24px",
        zIndex: 2147483647,
        backgroundColor: "#0f172a",
        color: "#ffffff",
        border: "2px solid #3b82f6",
        borderRadius: "16px",
        padding: "16px",
        width: "340px",
        maxWidth: "calc(100vw - 48px)",
        boxShadow: "0 25px 50px -12px rgba(0, 0, 0, 0.75)",
      }}
    >
      <div style={{ fontWeight: 700, fontSize: "15px", color: "#60a5fa", marginBottom: "6px" }}>
        {t("pushPopup.title", "تفعيل إشعارات الموبايل")}
      </div>
      <div style={{ fontSize: "13px", color: "#cbd5e1", marginBottom: "14px", lineHeight: 1.5 }}>
        {t(
          "pushPopup.description",
          "استقبل تنبيهات المتابعات وحجوزات المرضى مباشرة على شاشة تليفونك."
        )}
      </div>
      <div style={{ display: "flex", justifyContent: "flex-end", gap: "8px" }}>
        <button
          type="button"
          onClick={handleDismiss}
          style={{
            padding: "8px 12px",
            borderRadius: "10px",
            border: "1px solid #334155",
            background: "transparent",
            color: "#cbd5e1",
            fontSize: "12px",
            cursor: "pointer",
          }}
        >
          {t("pushPopup.later", "لاحقاً")}
        </button>
        <button
          type="button"
          disabled={loading}
          onClick={handleEnable}
          style={{
            padding: "8px 14px",
            borderRadius: "10px",
            border: "none",
            background: "#2563eb",
            color: "#ffffff",
            fontSize: "12px",
            fontWeight: 700,
            cursor: loading ? "not-allowed" : "pointer",
            opacity: loading ? 0.7 : 1,
          }}
        >
          {t("pushPopup.enable", "تفعيل")}
        </button>
      </div>
    </div>
  );
}