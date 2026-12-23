/* eslint-disable react-hooks/set-state-in-effect */
"use client"
import React, { useEffect, useState, useCallback } from "react"
import Link from "next/link"
import { BellFill } from "react-bootstrap-icons"
import { supabase } from "../assets/supabase-client"
import { useThemeContext } from "../assets/contexts"

export default function NotificationBell({
    userId,
    size = 20,
    onClick,
}: {
    userId: string | null
    size?: number
    onClick?: () => void
}) {
    const { mode } = useThemeContext()
    const [unreadCount, setUnreadCount] = useState(0)

    const fetchUnreadCount = useCallback(async (uid: string) => {
        const { count, error } = await supabase
            .from("notifications")
            .select("id", { count: "exact", head: true })
            .eq("user_id", uid)
            .eq("is_read", false)

        if (!error && typeof count === "number") {
            setUnreadCount(count)
        }
    }, [])

    useEffect(() => {
        if (!userId) {
            setUnreadCount(0)
            return
        }

        fetchUnreadCount(userId)

        const channel = supabase
            .channel(`bell-unread-${userId}-${size}`)
            .on(
                "postgres_changes",
                {
                    event: "*",
                    schema: "public",
                    table: "notifications",
                    filter: `user_id=eq.${userId}`,
                },
                () => {
                    fetchUnreadCount(userId)
                }
            )
            .subscribe()

        return () => {
            supabase.removeChannel(channel)
        }
    }, [userId, fetchUnreadCount, size])

    if (!userId) return null

    const textTone = mode === "light" ? "text-black" : "text-white"

    return (
        <Link
            href="/notifications"
            onClick={onClick}
            aria-label="Notifications"
            className={`relative inline-flex items-center justify-center hover:text-blue-600 transition ${textTone}`}
        >
            <BellFill size={size} />
            {unreadCount > 0 && (
                <span className="absolute -top-1.5 -right-2 min-w-[18px] h-[18px] px-1 rounded-full bg-red-600 text-white text-[10px] font-bold flex items-center justify-center leading-none shadow">
                    {unreadCount > 99 ? "99+" : unreadCount}
                </span>
            )}
        </Link>
    )
}