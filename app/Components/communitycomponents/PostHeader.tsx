/* eslint-disable react-hooks/set-state-in-effect */
"use client"
import React, { useEffect, useState } from "react"
import subImg from "../../../public/images/doc-removebg-preview.png"
import Image from "next/image"
import Link from "next/link"
import { PersonCheckFill, PersonPlusFill } from "react-bootstrap-icons"
import { ProfileType } from "../assets/assets"
import { supabase } from "../assets/supabase-client"
import { useTranslation } from "react-i18next"
import "../../reacti18"

export default function PostHeader({ profile }: { profile: ProfileType }) {
    const { t } = useTranslation()
    const [currentUserId, setCurrentUserId] = useState<string | null>(null)
    const [isFollowing, setIsFollowing] = useState<boolean>(false)
    const [loading, setLoading] = useState<boolean>(false)

    useEffect(() => {
        let cancelled = false

        const loadFollowState = async () => {
            const { data: { session } } = await supabase.auth.getSession()
            const viewerId = session?.user?.id ?? null

            if (cancelled) return
            setCurrentUserId(viewerId)

            if (!viewerId || !profile?.id || viewerId === profile.id) {
                setIsFollowing(false)
                return
            }

            const { data, error } = await supabase
                .from("follows")
                .select("id")
                .eq("follower_id", viewerId)
                .eq("following_id", profile.id)
                .maybeSingle()

            if (!error && !cancelled) {
                setIsFollowing(Boolean(data))
            }
        }

        loadFollowState()

        const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
            if (!cancelled) {
                setCurrentUserId(session?.user?.id ?? null)
            }
        })

        return () => {
            cancelled = true
            subscription.unsubscribe()
        }
    }, [profile?.id])

    const handleToggleFollow = async (e: React.MouseEvent) => {
        e.preventDefault()
        e.stopPropagation()

        if (!currentUserId || !profile?.id || currentUserId === profile.id || loading) return
        setLoading(true)

        const nextFollow = !isFollowing
        setIsFollowing(nextFollow)

        try {
            if (nextFollow) {
                const { error } = await supabase.from("follows").insert({
                    follower_id: currentUserId,
                    following_id: profile.id,
                })
                if (error) throw error
            } else {
                const { error } = await supabase
                    .from("follows")
                    .delete()
                    .eq("follower_id", currentUserId)
                    .eq("following_id", profile.id)
                if (error) throw error
            }
        } catch (err) {
            console.error("Error toggling follow in PostHeader:", err)
            setIsFollowing(!nextFollow)
        } finally {
            setLoading(false)
        }
    }

    const showFollowButton = Boolean(currentUserId && profile?.id && currentUserId !== profile.id)

    return (
        <div className="flex items-center justify-between gap-3 my-4">
            <div className="flex items-center gap-3 min-w-0">
                <Link href={`/doctors/${profile?.id}`} className="shrink-0">
                    <Image
                        src={profile?.doctorImage ? profile?.doctorImage : subImg}
                        alt="img"
                        width={100}
                        height={100}
                        className="w-24 h-24 rounded-full object-cover object-top border-2 border-blue-500/40"
                        loading="lazy"
                    />
                </Link>
                <div className="min-w-0">
                    <h3 className="md:text-4xl text-2xl text-blue-500 mb-1 font-bold truncate">
                        {profile?.doctorName}
                    </h3>
                    <p className="truncate">{profile?.doctorTitle}</p>
                </div>
            </div>

            {showFollowButton && (
                <button
                    type="button"
                    disabled={loading}
                    onClick={handleToggleFollow}
                    className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-sm font-semibold transition cursor-pointer shrink-0 disabled:opacity-50 ${
                        isFollowing
                            ? "bg-slate-700/80 text-slate-200 border border-slate-500 hover:bg-slate-600"
                            : "bg-blue-600 text-white hover:bg-blue-700"
                    }`}
                >
                    {isFollowing ? <PersonCheckFill size={15} /> : <PersonPlusFill size={15} />}
                    <span>
                        {loading ? "..." : isFollowing ? t("follows.followingBtn") : t("follows.follow")}
                    </span>
                </button>
            )}
        </div>
    )
}