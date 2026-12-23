"use client"
import React, { useEffect, useState } from "react"
import Link from "next/link"
import Image from "next/image"
import { useParams } from "next/navigation"
import { BookmarkFill, PersonCheckFill, PersonPlusFill } from "react-bootstrap-icons"
import { useThemeContext } from "../assets/contexts"
import { supabase } from "../assets/supabase-client"
import { SinglePostCase } from "./singlePostCase"
import subImg from "../../../public/images/doc-removebg-preview.png"
import { useTranslation } from "react-i18next"
import "../../reacti18"

interface LibraryPostItem {
    id: string
    user_id: string
    created_at?: string
    doctorName?: string | null
    doctorTitle?: string | null
    doctorImage?: string | null
    doctorType?: string | null
    [key: string]: unknown
}

interface OwnerInfo {
    id: string
    doctorName?: string | null
    doctorType?: string | null
}

export default function DoctorLibraryPage() {
    const params = useParams<{ id: string }>()
    const targetUserId = params?.id ?? ""

    const { mode } = useThemeContext()
    const { t } = useTranslation()

    const [owner, setOwner] = useState<OwnerInfo | null>(null)
    const [viewerId, setViewerId] = useState<string | null>(null)
    const [followingIds, setFollowingIds] = useState<string[]>([])
    const [busyFollowId, setBusyFollowId] = useState<string | null>(null)
    const [posts, setPosts] = useState<LibraryPostItem[]>([])
    const [loading, setLoading] = useState<boolean>(true)

    useEffect(() => {
        if (!targetUserId) return
        let cancelled = false

        const loadDoctorLibrary = async () => {
            setLoading(true)
            try {
                const [{ data: { session } }, ownerRes, savedRes] = await Promise.all([
                    supabase.auth.getSession(),
                    supabase
                        .from("users")
                        .select("id, doctorName, doctorType")
                        .eq("id", targetUserId)
                        .maybeSingle(),
                    supabase
                        .from("saved_posts")
                        .select("post_id, created_at")
                        .eq("user_id", targetUserId)
                        .order("created_at", { ascending: false }),
                ])

                if (cancelled) return
                const currentViewerId = session?.user?.id ?? null
                setViewerId(currentViewerId)
                setOwner(ownerRes.data ?? null)

                if (currentViewerId) {
                    const { data: followRows, error: followErr } = await supabase
                        .from("follows")
                        .select("following_id")
                        .eq("follower_id", currentViewerId)

                    if (!followErr && !cancelled) {
                        setFollowingIds(
                            Array.from(
                                new Set((followRows ?? []).map((r) => r.following_id).filter(Boolean))
                            )
                        )
                    }
                } else if (!cancelled) {
                    setFollowingIds([])
                }

                if (savedRes.error) throw savedRes.error

                const postIds = Array.from(
                    new Set((savedRes.data ?? []).map((r) => r.post_id).filter(Boolean))
                )

                if (postIds.length === 0) {
                    setPosts([])
                    return
                }

                const { data: postsData, error: postsErr } = await supabase
                    .from("posts")
                    .select("*")
                    .in("id", postIds)

                if (postsErr) throw postsErr

                const authorIds = Array.from(
                    new Set((postsData ?? []).map((p) => p.user_id).filter(Boolean))
                )

                const { data: doctorsData } = authorIds.length > 0
                    ? await supabase
                        .from("users")
                        .select("id, doctorName, doctorTitle, doctorImage, doctorType")
                        .in("id", authorIds)
                    : { data: [] }

                const doctorsMap = new Map((doctorsData ?? []).map((d) => [d.id, d]))
                const postsMap = new Map((postsData ?? []).map((p) => [p.id, p]))

                const ordered: LibraryPostItem[] = postIds
                    .map((id) => postsMap.get(id))
                    .filter((p): p is Record<string, unknown> => Boolean(p))
                    .map((p) => {
                        const doc = doctorsMap.get(String(p.user_id))
                        return {
                            ...p,
                            id: String(p.id),
                            user_id: String(p.user_id),
                            doctorName: doc?.doctorName ?? null,
                            doctorTitle: doc?.doctorTitle ?? null,
                            doctorImage: doc?.doctorImage ?? null,
                            doctorType: doc?.doctorType ?? null,
                        }
                    })

                if (!cancelled) setPosts(ordered)
            } catch (err) {
                console.error("Error loading doctor library:", err)
                if (!cancelled) setPosts([])
            } finally {
                if (!cancelled) setLoading(false)
            }
        }

        loadDoctorLibrary()
        return () => {
            cancelled = true
        }
    }, [targetUserId])

    const handleToggleFollow = async (authorId: string) => {
        if (!viewerId || !authorId || viewerId === authorId || busyFollowId) return
        setBusyFollowId(authorId)

        const alreadyFollowing = followingIds.includes(authorId)
        setFollowingIds((prev) =>
            alreadyFollowing ? prev.filter((id) => id !== authorId) : [...prev, authorId]
        )

        try {
            if (alreadyFollowing) {
                const { error } = await supabase
                    .from("follows")
                    .delete()
                    .eq("follower_id", viewerId)
                    .eq("following_id", authorId)
                if (error) throw error
            } else {
                const { error } = await supabase.from("follows").insert({
                    follower_id: viewerId,
                    following_id: authorId,
                })
                if (error) throw error
            }
        } catch (err) {
            console.error("Error toggling follow:", err)
            setFollowingIds((prev) =>
                alreadyFollowing ? [...prev, authorId] : prev.filter((id) => id !== authorId)
            )
        } finally {
            setBusyFollowId(null)
        }
    }

    if (loading) {
        return (
            <main className={`min-h-screen px-3.5 pt-20 md:px-40 lg:px-80 py-10 space-y-5 animate-pulse ${mode === "light" ? "bg-gray-100 text-black" : "bg-[#0f172a] text-white"}`}>
                {[1, 2, 3].map((n) => (
                    <div key={n} className={`h-64 rounded-2xl ${mode === "light" ? "bg-gray-300" : "bg-[#1e293b]"}`} />
                ))}
            </main>
        )
    }

    return (
        <main className={`min-h-screen px-3.5 pt-20 md:px-40 lg:px-80 py-10 ${mode === "light" ? "text-black" : "text-white"}`}>
            <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
                <div className="flex items-center gap-2.5 min-w-0">
                    <BookmarkFill className="text-blue-500 shrink-0" size={22} />
                    <h1 className="text-2xl md:text-3xl font-bold truncate">
                        {t("library.title")}
                    </h1>
                </div>
            </div>

            {posts.length === 0 ? (
                <div className={`p-10 rounded-3xl text-center border ${mode === "light" ? "bg-white border-gray-200" : "bg-[#102034] border-slate-700"}`}>
                    <p className="text-lg font-semibold mb-3">{t("library.empty")}</p>
                    <Link href="/feed" className="inline-block px-5 py-2.5 rounded-full bg-blue-600 text-white text-sm font-semibold hover:bg-blue-700">
                        {t("navbar.community")}
                    </Link>
                </div>
            ) : (
                posts.map((post) => {
                    const isFollowingAuthor = followingIds.includes(post.user_id)
                    const showFollowBtn = Boolean(viewerId && post.user_id && viewerId !== post.user_id)

                    return (
                        <article
                            key={post.id}
                            className={`p-4 rounded-2xl border mb-5 ${mode === "light" ? "bg-white border-gray-200 text-black" : "bg-[#102034] border-slate-800 text-white"}`}
                        >
                            <div className="flex items-center justify-between gap-3 mb-3">
                                <Link
                                    href={post.doctorType === "dentist" ? `/doctors/${post.user_id}` : `/visitors/${post.user_id}`}
                                    className="flex items-center gap-3 min-w-0"
                                >
                                    <Image
                                        src={post.doctorImage || subImg}
                                        alt={post.doctorName || t("follows.defaultDoctor")}
                                        width={80}
                                        height={80}
                                        className="w-20 h-20 rounded-full object-cover object-top shrink-0 border-2 border-blue-500/40"
                                    />
                                    <div className="min-w-0">
                                        <h3 className="md:text-3xl text-xl font-bold text-blue-500 truncate">
                                            {post.doctorName || t("follows.defaultDoctor")}
                                        </h3>
                                        {post.doctorTitle && (
                                            <p className="text-xs opacity-75 truncate">{post.doctorTitle}</p>
                                        )}
                                    </div>
                                </Link>

                                {showFollowBtn && (
                                    <button
                                        type="button"
                                        disabled={busyFollowId === post.user_id}
                                        onClick={() => handleToggleFollow(post.user_id)}
                                        className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-semibold transition cursor-pointer shrink-0 disabled:opacity-50 ${
                                            isFollowingAuthor
                                                ? "bg-slate-700/80 text-slate-200 border border-slate-500 hover:bg-slate-600"
                                                : "bg-blue-600 text-white hover:bg-blue-700"
                                        }`}
                                    >
                                        {isFollowingAuthor ? <PersonCheckFill size={13} /> : <PersonPlusFill size={13} />}
                                        <span>
                                            {busyFollowId === post.user_id
                                                ? "..."
                                                : isFollowingAuthor
                                                    ? t("follows.followingBtn")
                                                    : t("follows.follow")}
                                        </span>
                                    </button>
                                )}
                            </div>

                            <SinglePostCase currentCase={post as never} />
                        </article>
                    )
                })
            )}
        </main>
    )
}