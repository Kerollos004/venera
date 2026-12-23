"use client"
import React, { useEffect, useState } from "react"
import Link from "next/link"
import Image from "next/image"
import { PersonCheckFill, PersonPlusFill } from "react-bootstrap-icons"
import { useThemeContext } from "../assets/contexts"
import { supabase } from "../assets/supabase-client"
import { SinglePostCase } from "../profileviewcomponents/singlePostCase"
import subImg from "../../../public/images/doc-removebg-preview.png"
import { useTranslation } from "react-i18next"
import "../../reacti18"

interface DoctorSummary {
    id: string
    doctorName?: string | null
    doctorTitle?: string | null
    doctorImage?: string | null
    doctorType?: string | null
}

interface FollowingFeedPost {
    id: string
    user_id: string
    created_at?: string
    name?: string | null
    description?: string | null
    type?: string | null
    post_likers?: string[] | null
    likes?: number | null
    images?: string[] | null
    clinic_doctor?: string | null
    doctorName?: string | null
    doctorTitle?: string | null
    doctorImage?: string | null
    doctorType?: string | null
    [key: string]: unknown
}

const formatSupabaseError = (err: unknown) => {
    if (!err || typeof err !== "object") return String(err)
    const e = err as { message?: string; details?: string; hint?: string; code?: string }
    return {
        message: e.message ?? null,
        details: e.details ?? null,
        hint: e.hint ?? null,
        code: e.code ?? null,
    }
}

export default function FollowersFeedClient({ targetUserId }: { targetUserId: string }) {
    const { mode } = useThemeContext()
    const { t } = useTranslation()

    const [currentUserId, setCurrentUserId] = useState<string | null>(null)
    const [followingIds, setFollowingIds] = useState<string[]>([])
    const [followerUsers, setFollowerUsers] = useState<DoctorSummary[]>([])
    const [posts, setPosts] = useState<FollowingFeedPost[]>([])
    const [activeTab, setActiveTab] = useState<"feed" | "followers">("feed")
    const [loading, setLoading] = useState<boolean>(true)
    const [hideUnfollowed, setHideUnfollowed] = useState<boolean>(false)
    const [busyFollowId, setBusyFollowId] = useState<string | null>(null)

    useEffect(() => {
        if (!targetUserId) return

        let cancelled = false

        const loadData = async () => {
            setLoading(true)
            try {
                const { data: { session } } = await supabase.auth.getSession()
                const viewerId = session?.user?.id ?? null
                if (!cancelled) setCurrentUserId(viewerId)

                const [followingRes, followersRes] = await Promise.all([
                    supabase
                        .from("follows")
                        .select("following_id")
                        .eq("follower_id", targetUserId),
                    supabase
                        .from("follows")
                        .select("follower_id")
                        .eq("following_id", targetUserId),
                ])

                if (followingRes.error) {
                    console.error("follows(following) error:", formatSupabaseError(followingRes.error))
                    throw followingRes.error
                }
                if (followersRes.error) {
                    console.error("follows(followers) error:", formatSupabaseError(followersRes.error))
                    throw followersRes.error
                }

                const fIds = Array.from(
                    new Set((followingRes.data ?? []).map((r) => r.following_id).filter(Boolean))
                )
                const followerIds = Array.from(
                    new Set((followersRes.data ?? []).map((r) => r.follower_id).filter(Boolean))
                )

                if (!cancelled) setFollowingIds(fIds)

                if (followerIds.length > 0) {
                    const { data: followersData, error: followersUsersErr } = await supabase
                        .from("users")
                        .select("id, doctorName, doctorTitle, doctorImage, doctorType")
                        .in("id", followerIds)

                    if (followersUsersErr) {
                        console.error("users(followers) error:", formatSupabaseError(followersUsersErr))
                    } else if (!cancelled) {
                        setFollowerUsers(followersData ?? [])
                    }
                } else if (!cancelled) {
                    setFollowerUsers([])
                }

                if (fIds.length === 0) {
                    if (!cancelled) setPosts([])
                    return
                }

                const [doctorsRes, postsRes] = await Promise.all([
                    supabase
                        .from("users")
                        .select("id, doctorName, doctorTitle, doctorImage, doctorType")
                        .in("id", fIds),
                    supabase
                        .from("posts")
                        .select("*")
                        .in("user_id", fIds)
                        .order("created_at", { ascending: false }),
                ])

                if (doctorsRes.error) {
                    console.error("users(following) error:", formatSupabaseError(doctorsRes.error))
                }
                if (postsRes.error) {
                    console.error("posts query error:", formatSupabaseError(postsRes.error))
                    throw postsRes.error
                }

                const doctorsMap = new Map(
                    (doctorsRes.data ?? []).map((d) => [d.id, d])
                )

                const merged: FollowingFeedPost[] = (postsRes.data ?? [])
                    .filter((p) => Boolean(p.user_id))
                    .map((p) => {
                        const doc = doctorsMap.get(p.user_id)
                        return {
                            ...p,
                            user_id: p.user_id,
                            doctorName: doc?.doctorName ?? null,
                            doctorTitle: doc?.doctorTitle ?? null,
                            doctorImage: doc?.doctorImage ?? null,
                            doctorType: doc?.doctorType ?? null,
                        }
                    })

                if (!cancelled) setPosts(merged)
            } catch (err) {
                console.error("Error loading followers feed:", formatSupabaseError(err))
                if (!cancelled) setPosts([])
            } finally {
                if (!cancelled) setLoading(false)
            }
        }

        loadData()
        return () => {
            cancelled = true
        }
    }, [targetUserId])

    const handleToggleFollow = async (authorId: string) => {
        if (!currentUserId || !authorId || currentUserId === authorId || busyFollowId) return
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
                    .eq("follower_id", currentUserId)
                    .eq("following_id", authorId)
                if (error) throw error
            } else {
                const { error } = await supabase.from("follows").insert({
                    follower_id: currentUserId,
                    following_id: authorId,
                })
                if (error) throw error
            }
        } catch (err) {
            console.error("Error toggling follow:", formatSupabaseError(err))
            setFollowingIds((prev) =>
                alreadyFollowing ? [...prev, authorId] : prev.filter((id) => id !== authorId)
            )
        } finally {
            setBusyFollowId(null)
        }
    }

    const visiblePosts = hideUnfollowed
        ? posts.filter((p) => followingIds.includes(p.user_id))
        : posts

    if (loading) {
        return (
            <main className={`min-h-screen px-3.5 pt-20 md:px-40 lg:px-80 md:pt-20 py-10 space-y-5 animate-pulse ${mode === "light" ? "bg-gray-100 text-black" : "bg-[#0f172a] text-white"}`}>
                {[1, 2, 3].map((n) => (
                    <div key={n} className={`h-64 rounded-2xl ${mode === "light" ? "bg-gray-300" : "bg-[#1e293b]"}`} />
                ))}
            </main>
        )
    }

    return (
        <main className={`min-h-screen px-3.5 pt-20 md:px-40 lg:px-80 md:pt-20 py-10  ${mode === "light" ? " text-black" : " text-white"}`}>
            <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
                <div className="flex flex-wrap items-center gap-2">
                    <Link
                        href="/feed"
                        className={`px-4 py-2 rounded-full text-sm font-semibold border transition ${
                            mode === "light"
                                ? "bg-white border-gray-300 text-black hover:bg-gray-50"
                                : "bg-[#102034] border-slate-700 text-white hover:bg-slate-800"
                        }`}
                    >
                        {t("navbar.community")}
                    </Link>

                    <button
                        type="button"
                        onClick={() => setActiveTab("feed")}
                        className={`px-4 py-2 rounded-full text-sm font-semibold transition cursor-pointer ${
                            activeTab === "feed"
                                ? "bg-blue-600 text-white"
                                : mode === "light"
                                    ? "bg-white border border-gray-300 text-black"
                                    : "bg-[#102034] border border-slate-700 text-white"
                        }`}
                    >
                        {t("follows.following")} ({followingIds.length})
                    </button>

                    <button
                        type="button"
                        onClick={() => setActiveTab("followers")}
                        className={`px-4 py-2 rounded-full text-sm font-semibold transition cursor-pointer ${
                            activeTab === "followers"
                                ? "bg-blue-600 text-white"
                                : mode === "light"
                                    ? "bg-white border border-gray-300 text-black"
                                    : "bg-[#102034] border border-slate-700 text-white"
                        }`}
                    >
                        {t("follows.followers")} ({followerUsers.length})
                    </button>
                </div>


            </div>

            {activeTab === "followers" ? (
                followerUsers.length === 0 ? (
                    <p className={`p-10 rounded-3xl text-center border text-lg font-semibold ${mode === "light" ? "bg-white border-gray-200" : "bg-[#102034] border-slate-700"}`}>
                        {t("follows.noFollowers")}
                    </p>
                ) : (
                    followerUsers.map((doc) => {
                        const isFollowingDoc = followingIds.includes(doc.id)
                        const showFollowBtn = Boolean(currentUserId && doc.id && currentUserId !== doc.id)

                        return (
                            <article
                                key={doc.id}
                                className={`flex items-center justify-between gap-3 p-4 rounded-2xl border mb-3.5 ${
                                    mode === "light" ? "bg-white border-gray-200 text-black" : "bg-[#102034] border-slate-800 text-white"
                                }`}
                            >
                                <Link
                                    href={doc.doctorType === "dentist" ? `/doctors/${doc.id}` : `/visitors/${doc.id}`}
                                    className="flex items-center gap-3 min-w-0 flex-1"
                                >
                                    <Image
                                        src={doc.doctorImage || subImg}
                                        alt={doc.doctorName || t("follows.defaultDoctor")}
                                        width={64}
                                        height={64}
                                        className="w-24 h-24  rounded-full object-cover object-top shrink-0 border-2 border-blue-500/40"
                                    />
                                    <div className="min-w-0">
                                        <h3 className="font-bold md:text-4xl text-2xl text-blue-500 truncate">
                                            {doc.doctorName || t("follows.defaultDoctor")}
                                        </h3>
                                        {doc.doctorTitle && (
                                            <p className="text-xs opacity-75 truncate">{doc.doctorTitle}</p>
                                        )}
                                    </div>
                                </Link>

                                {showFollowBtn && (
                                    <button
                                        type="button"
                                        disabled={busyFollowId === doc.id}
                                        onClick={() => handleToggleFollow(doc.id)}
                                        className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-semibold transition cursor-pointer shrink-0 disabled:opacity-50 ${
                                            isFollowingDoc
                                                ? "bg-slate-700/80 text-slate-200 border border-slate-500 hover:bg-slate-600"
                                                : "bg-blue-600 text-white hover:bg-blue-700"
                                        }`}
                                    >
                                        {isFollowingDoc ? <PersonCheckFill size={13} /> : <PersonPlusFill size={13} />}
                                        <span>{busyFollowId === doc.id ? "..." : isFollowingDoc ? t("follows.followingBtn") : t("follows.follow")}</span>
                                    </button>
                                )}
                            </article>
                        )
                    })
                )
            ) : visiblePosts.length === 0 ? (
                <div className={`p-10 rounded-3xl text-center border ${mode === "light" ? "bg-white border-gray-200" : "bg-[#102034] border-slate-700"}`}>
                    <p className="text-lg font-semibold mb-3">{t("profile.noPosts")}</p>
                    <Link href="/feed" className="inline-block px-5 py-2.5 rounded-full bg-blue-600 text-white text-sm font-semibold hover:bg-blue-700">
                        {t("navbar.community")}
                    </Link>
                </div>
            ) : (
                visiblePosts.map((post) => {
                    const isFollowingAuthor = followingIds.includes(post.user_id)
                    const showFollowBtn = Boolean(currentUserId && post.user_id && currentUserId !== post.user_id)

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
                                        className="w-24 h-24 rounded-full object-cover object-top shrink-0 border-2 border-blue-500/40"
                                    />
                                    <div className="min-w-0">
                                        <h3 className="md:text-4xl text-2xl text-blue-500 truncate">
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
                                        <span>{busyFollowId === post.user_id ? "..." : isFollowingAuthor ? t("follows.followingBtn") : t("follows.follow")}</span>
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