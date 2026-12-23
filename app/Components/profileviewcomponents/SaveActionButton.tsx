"use client"
import React, { useEffect, useState } from "react"
import { BookmarkFill } from "react-bootstrap-icons"
import { supabase } from "../assets/supabase-client"
import { useThemeContext } from "../assets/contexts"
import { useTranslation } from "react-i18next"
import "../../reacti18"

interface SaveActionButtonProps {
    postId?: string
    onToggle?: (postId: string, nextSaved: boolean) => void
}

export default function SaveActionButton({ postId, onToggle }: SaveActionButtonProps) {
    const { mode } = useThemeContext()
    const { t } = useTranslation()

    const [saved, setSaved] = useState(false)
    const [saving, setSaving] = useState(false)
    const [savesCount, setSavesCount] = useState<number>(0)

    useEffect(() => {
        if (!postId) return
        let cancelled = false

        const loadSaveState = async () => {
            const countRes = await supabase
                .from("saved_posts")
                .select("id", { count: "exact", head: true })
                .eq("post_id", postId)

            if (!countRes.error && typeof countRes.count === "number" && !cancelled) {
                setSavesCount(countRes.count)
            }

            const { data: { session }, error: authErr } = await supabase.auth.getSession()
            const userId = session?.user?.id
            if (authErr || !userId || cancelled) return

            const { data, error } = await supabase
                .from("saved_posts")
                .select("id")
                .eq("user_id", userId)
                .eq("post_id", postId)
                .maybeSingle()

            if (!error && !cancelled) {
                const isPostSaved = Boolean(data)
                setSaved(isPostSaved)
                if (countRes.error && isPostSaved) {
                    setSavesCount((prev) => Math.max(prev, 1))
                }
            }
        }

        loadSaveState()
        return () => {
            cancelled = true
        }
    }, [postId])

    const handleSave = async () => {
        if (!postId || saving) return

        const { data: { session }, error: authErr } = await supabase.auth.getSession()
        const userId = session?.user?.id
        if (authErr || !userId) return

        setSaving(true)
        const willBeSaved = !saved
        const prevCount = savesCount
        setSaved(willBeSaved)
        setSavesCount(willBeSaved ? prevCount + 1 : Math.max(0, prevCount - 1))

        try {
            if (willBeSaved) {
                const { error } = await supabase.from("saved_posts").insert({
                    user_id: userId,
                    post_id: postId,
                })
                if (error) throw error
            } else {
                const { error } = await supabase
                    .from("saved_posts")
                    .delete()
                    .eq("user_id", userId)
                    .eq("post_id", postId)
                if (error) throw error
            }
            onToggle?.(postId, willBeSaved)
        } catch (err) {
            console.error("Error toggling saved post:", err)
            setSaved(!willBeSaved)
            setSavesCount(prevCount)
        } finally {
            setSaving(false)
        }
    }

    return (
        <button
            type="button"
            disabled={saving || !postId}
            onClick={handleSave}
            aria-label={saved ? t("saved.remove") : t("saved.save")}
            className="flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
        >
            <BookmarkFill
                className={
                    saved
                        ? "text-blue-600"
                        : mode === "light"
                            ? "text-black"
                            : "text-white"
                }
            />
            <span>{savesCount}</span>
        </button>
    )
}