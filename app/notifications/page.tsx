"use client";

import React, { useEffect, useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import { Bell, Check2All, Clock } from "react-bootstrap-icons";
import { useTranslation } from "react-i18next"
import "../reacti18"
import { supabase } from "../Components/assets/supabase-client";
import { useThemeContext } from "../Components/assets/contexts";
import Header from "../Components/basiccomponents/Header";
import Footer from "../Components/basiccomponents/Footer";

type NotificationItem = {
  id: string;
  user_id: string;
  post_id?: string | null;
  type?: string | null;
  title: string;
  body: string;
  url?: string | null;
  is_read: boolean;
  created_at: string;
};

type TranslateFn = (key: string, options?: Record<string, unknown>) => string;

function formatTimeAgo(dateStr: string, t: TranslateFn) {
  const diffSec = Math.max(0, Math.floor((Date.now() - new Date(dateStr).getTime()) / 1000));
  if (diffSec < 60) return t("notifications.time.now", { defaultValue: "الآن" });
  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60) {
    return t("notifications.time.minutes", {
      count: diffMin,
      defaultValue: `منذ ${diffMin} د`,
    });
  }
  const diffHr = Math.floor(diffMin / 60);
  if (diffHr < 24) {
    return t("notifications.time.hours", {
      count: diffHr,
      defaultValue: `منذ ${diffHr} س`,
    });
  }
  const diffDay = Math.floor(diffHr / 24);
  return t("notifications.time.days", {
    count: diffDay,
    defaultValue: `منذ ${diffDay} ي`,
  });
}

export default function NotificationsPage() {
  const router = useRouter();
  const { mode } = useThemeContext();
  const { t, i18n } = useTranslation();
  const [items, setItems] = useState<NotificationItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [userId, setUserId] = useState<string | null>(null);

  const isRtl = i18n.language?.startsWith("ar");

  const fetchNotifications = useCallback(async (uid: string) => {
    const { data, error } = await supabase
      .from("notifications")
      .select("*")
      .eq("user_id", uid)
      .order("created_at", { ascending: false })
      .limit(40);

    if (!error && data) {
      setItems(data as NotificationItem[]);
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    let channel: ReturnType<typeof supabase.channel> | null = null;
    let active = true;

    async function init() {
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!active) return;

      if (!user) {
        setUserId(null);
        setLoading(false);
        return;
      }

      setUserId(user.id);
      await fetchNotifications(user.id);

      if (!active) return;

      channel = supabase
        .channel(`notifications-page-${user.id}`)
        .on(
          "postgres_changes",
          {
            event: "INSERT",
            schema: "public",
            table: "notifications",
            filter: `user_id=eq.${user.id}`,
          },
          (payload) => {
            const incoming = payload.new as NotificationItem;
            setItems((prev) =>
              prev.some((n) => n.id === incoming.id) ? prev : [incoming, ...prev]
            );
          }
        )
        .subscribe();
    }

    init();

    return () => {
      active = false;
      if (channel) supabase.removeChannel(channel);
    };
  }, [fetchNotifications]);

  async function handleOpenNotification(notif: NotificationItem) {
    if (!notif.is_read) {
      setItems((prev) =>
        prev.map((n) => (n.id === notif.id ? { ...n, is_read: true } : n))
      );
      await supabase.from("notifications").update({ is_read: true }).eq("id", notif.id);
    }

    const target = notif.url && notif.url.startsWith("/") ? notif.url : "/feed";
    router.push(target);
  }

  async function handleMarkAllRead() {
    if (!userId) return;
    setItems((prev) => prev.map((n) => ({ ...n, is_read: true })));
    await supabase
      .from("notifications")
      .update({ is_read: true })
      .eq("user_id", userId)
      .eq("is_read", false);
  }

  const isLight = mode === "light";
  const unreadCount = items.filter((n) => !n.is_read).length;

  return (
    <>
      <Header />
      <main
        dir={isRtl ? "rtl" : "ltr"}
        className={`min-h-screen pt-20 md:pt-24 pb-12 px-4 transition-colors ${
          isLight ? "text-slate-900" : "text-slate-100"
        }`}
      >
        <div className="max-w-2xl mx-auto">
          <div className="flex items-center justify-between gap-3 mb-6">
            <div className="flex items-center gap-3">
              <div
                className={`w-11 h-11 rounded-2xl flex items-center justify-center border ${
                  isLight
                    ? "bg-blue-50 border-blue-200 text-blue-600"
                    : "bg-blue-500/10 border-blue-500/30 text-blue-400"
                }`}
              >
                <Bell size={20} />
              </div>
              <div>
                <h1 className="text-xl md:text-2xl font-bold leading-tight">
                  {t("notifications.title", { defaultValue: "الإشعارات" })}
                </h1>
                <p className="text-xs md:text-sm opacity-70 mt-0.5">
                  {userId
                    ? unreadCount > 0
                      ? t("notifications.subtitle_unread", {
                          count: unreadCount,
                          defaultValue: `لديك ${unreadCount} إشعار غير مقروء`,
                        })
                      : t("notifications.subtitle_all_read", {
                          defaultValue: "كل الإشعارات مقروءة",
                        })
                    : t("notifications.subtitle_guest", {
                        defaultValue: "سجّل دخولك لمتابعة إشعاراتك",
                      })}
                </p>
              </div>
            </div>

            {userId && unreadCount > 0 && (
              <button
                type="button"
                onClick={handleMarkAllRead}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs md:text-sm font-semibold bg-blue-600 text-white hover:bg-blue-700 active:scale-[0.98] transition cursor-pointer shrink-0"
              >
                <Check2All size={16} />
                <span>{t("notifications.mark_all_read", { defaultValue: "تعليم الكل كمقروء" })}</span>
              </button>
            )}
          </div>

          {loading ? (
            <div className="space-y-2.5">
              {[1, 2, 3, 4].map((i) => (
                <div
                  key={i}
                  className={`h-20 rounded-2xl border animate-pulse ${
                    isLight ? "bg-slate-100 border-slate-200" : "bg-slate-900/60 border-slate-800"
                  }`}
                />
              ))}
            </div>
          ) : !userId ? (
            <div
              className={`rounded-2xl p-8 text-center border ${
                isLight ? "bg-white border-slate-200" : "bg-[#0f172a] border-slate-800"
              }`}
            >
              <p className="text-sm opacity-80 mb-4">
                {t("notifications.login_required", {
                  defaultValue: "لازم تسجل دخول الأول عشان تشوف إشعاراتك.",
                })}
              </p>
              <button
                type="button"
                onClick={() => router.push("/login")}
                className="px-4 py-2 rounded-xl text-sm font-semibold bg-blue-600 text-white hover:bg-blue-700 cursor-pointer"
              >
                {t("notifications.login_cta", { defaultValue: "تسجيل الدخول" })}
              </button>
            </div>
          ) : items.length === 0 ? (
            <div
              className={`rounded-2xl p-10 text-center border ${
                isLight ? "bg-slate-50 border-slate-200" : "bg-[#0f172a]/80 border-slate-800"
              }`}
            >
              <p className="text-sm opacity-75">
                {t("notifications.empty", { defaultValue: "مفيش إشعارات لحد دلوقتي." })}
              </p>
            </div>
          ) : (
            <div className="space-y-2.5">
              {items.map((notif) => (
                <button
                  key={notif.id}
                  type="button"
                  onClick={() => handleOpenNotification(notif)}
                  className={`w-full rounded-2xl p-4 border transition cursor-pointer flex items-start justify-between gap-3 group ${
                    isRtl ? "text-right" : "text-left"
                  } ${
                    notif.is_read
                      ? isLight
                        ? "bg-white/80 border-slate-200/90 hover:bg-slate-50"
                        : "bg-[#0f172a]/60 border-slate-800/80 hover:bg-[#131d33]"
                      : isLight
                        ? "bg-blue-50/80 border-blue-300/90 hover:bg-blue-50"
                        : "bg-[#132238] border-blue-500/50 hover:bg-[#172b47]"
                  }`}
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2 mb-1">
                      <span className="font-bold text-sm truncate group-hover:text-blue-500 transition-colors">
                        {notif.title}
                      </span>
                      <span className="inline-flex items-center gap-1 text-[11px] opacity-60 shrink-0">
                        <Clock size={11} />
                        {formatTimeAgo(notif.created_at, t)}
                      </span>
                    </div>
                    <p className="text-xs md:text-sm opacity-85 leading-relaxed break-words">
                      {notif.body}
                    </p>
                  </div>

                  {!notif.is_read && (
                    <span
                      className="mt-1.5 h-2.5 w-2.5 rounded-full bg-blue-500 shrink-0 ring-4 ring-blue-500/20"
                      aria-label={t("notifications.unread_badge_aria", { defaultValue: "غير مقروء" })}
                    />
                  )}
                </button>
              ))}
            </div>
          )}
        </div>
      </main>
      <Footer />
    </>
  );
}