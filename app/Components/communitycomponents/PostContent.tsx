/* eslint-disable react-hooks/set-state-in-effect */
"use client"
import React, { useEffect, useState } from "react"
import { HeartFill, ChatDotsFill, BookmarkFill } from "react-bootstrap-icons"
import { useOpenGalleryContext, useSelectedCommentContext, useSelectedPostContext, useThemeContext } from "../assets/contexts"
import { triggerPushNotification, postType } from "../assets/assets"
import "../../reacti18"
import { useTranslation } from "react-i18next"
import Gallery from "../basiccomponents/Gallery"
import Image from "next/image"
import { supabase } from "../assets/supabase-client"

type PostClinicalMeta = {
    specialty?: string
    teethFdi?: string[]
    materials?: string[]
    shade?: string
    seekSecondOpinion?: boolean
}

export default function PostContent({ post }: { post: postType }) {
    const [heart, setHeart] = useState(false)
    const [saved, setSaved] = useState(false)
    const [saving, setSaving] = useState(false)
    const [savesCount, setSavesCount] = useState<number>(0)
    const [reacts, setReacts] = useState<number>(post?.likes ? post?.likes : 0)
    const [comments, setComments] = useState<number>(0)
    const [more, setMore] = useState<boolean>(false)
    const { mode } = useThemeContext()
    const { setSelectedComment } = useSelectedCommentContext()
    const limit = 150
    const { t } = useTranslation()
    const { setOpenGallery } = useOpenGalleryContext()
    const { setSelectedPost } = useSelectedPostContext()

    const isLight = mode === "light"

    const clinicalMeta = (post as postType & { clinical_meta?: PostClinicalMeta | null })?.clinical_meta
    const specialty = clinicalMeta?.specialty?.trim()
    const shade = clinicalMeta?.shade?.trim()
    const materials = Array.isArray(clinicalMeta?.materials) ? clinicalMeta.materials.filter(Boolean) : []
    const teeth = Array.isArray(clinicalMeta?.teethFdi) ? clinicalMeta.teethFdi.filter(Boolean) : []
    const seekSecondOpinion = Boolean(clinicalMeta?.seekSecondOpinion)
    const hasClinicalMeta = Boolean(specialty || shade || materials.length > 0 || teeth.length > 0 || seekSecondOpinion)

    const postImages: string[] = Array.isArray(post?.images) && post.images.length > 0
        ? post.images
        : typeof post?.images === "string" && post.images
            ? [post.images]
            : []

    const checkUserLikeStatus = async () => {
        if (!post?.id) return
        const { data: { session }, error: authErr } = await supabase.auth.getSession()
        if (authErr || !session) return

        const userId = session?.user?.id
        if (userId) {
            const oldLikers: string[] = post?.post_likers || []
            setHeart(oldLikers.includes(userId))
        }
    }

    const checkUserSavedStatus = async () => {
        if (!post?.id) return
        const { data: { session }, error: authErr } = await supabase.auth.getSession()
        const userId = session?.user?.id

        const countRes = await supabase
            .from("saved_posts")
            .select("id", { count: "exact", head: true })
            .eq("post_id", post.id)

        if (!countRes.error && typeof countRes.count === "number") {
            setSavesCount(countRes.count)
        }

        if (authErr || !userId) {
            setSaved(false)
            return
        }

        const { data, error } = await supabase
            .from("saved_posts")
            .select("id")
            .eq("user_id", userId)
            .eq("post_id", post.id)
            .maybeSingle()

        if (!error) {
            const isPostSaved = Boolean(data)
            setSaved(isPostSaved)
            if (countRes.error && isPostSaved) {
                setSavesCount((prev) => Math.max(prev, 1))
            }
        }
    }

    useEffect(() => {
        if (post?.id) {
            checkUserLikeStatus()
            checkUserSavedStatus()
        }
    }, [post?.post_likers, post?.id])

    const handleDisplayPostComments = async () => {
        if (!post?.id) return

        const { data, error } = await supabase
            .from("comments")
            .select("*")
            .eq("post_id", post.id)

        if (error) {
            console.log("error in getting post comments", error.message)
            return
        }
        if (data) {
            setComments(data.length)
        }
    }

    useEffect(() => {
        if (post?.id) {
            handleDisplayPostComments()
        }
    }, [post?.id])

    const sendNotification = async () => {
        try {
            if (!post?.id) return

            const { data: { user } } = await supabase.auth.getUser()
            if (!user) return

            const postOwnerId = post?.user_id
            if (!postOwnerId || user.id === postOwnerId) return

            const { data: senderData } = await supabase
                .from("users")
                .select("doctorName")
                .eq("id", user.id)
                .maybeSingle()

            const senderName = senderData?.doctorName || "أحد الأطباء"
            const notifTitle = "إعجاب جديد ❤️"
            const notifBody = `قام ${senderName} بالإعجاب بمنشورك "${post.name || "الخاص بك"}"`
            const notifUrl = "/feed"

            const { error } = await supabase.from("notifications").insert([{
                user_id: postOwnerId,
                post_id: post.id,
                title: notifTitle,
                body: notifBody,
                url: notifUrl,
                type: "like",
                is_read: false,
            }])

            if (error) {
                console.error("Supabase Insert Error:", error.message, error.details)
                return
            }

            await triggerPushNotification({
                userId: postOwnerId,
                title: notifTitle,
                message: notifBody,
                url: notifUrl,
            })
        } catch (err) {
            console.error("Error sending notification:", err)
        }
    }

    const handleAddLikeOwner = async (willBeLiked: boolean) => {
        if (!post?.id) return
        const { data: owner, error: authErr } = await supabase.auth.getUser()
        if (authErr || !owner.user) return

        const ownerId = owner.user.id
        const oldLovers: string[] = post?.post_likers ? post.post_likers : []

        const updatedLovers = willBeLiked
            ? Array.from(new Set([...oldLovers, ownerId]))
            : oldLovers.filter((id) => id !== ownerId)

        const { error: updateErr } = await supabase
            .from("posts")
            .update({ post_likers: updatedLovers })
            .eq("id", post.id)

        if (updateErr) {
            console.log("error in updating like owner", updateErr.message)
        }
    }

    const handleReact = async () => {
        if (!post?.id) return
        const prevHeart = heart
        const prevReacts = reacts
        const willBeLiked = !heart
        const newCount = willBeLiked ? reacts + 1 : Math.max(0, reacts - 1)

        setHeart(willBeLiked)
        setReacts(newCount)

        const { error } = await supabase
            .from("posts")
            .update({ likes: newCount })
            .eq("id", post.id)

        if (error) {
            console.log("error in adding like", error.message)
            setHeart(prevHeart)
            setReacts(prevReacts)
            return
        }

        await handleAddLikeOwner(willBeLiked)

        if (willBeLiked) {
            await sendNotification()
        }
    }

    const handleDoubleReact = async () => {
        if (!post?.id || heart) return
        const prevReacts = reacts
        const newCount = reacts + 1

        setHeart(true)
        setReacts(newCount)

        const { error } = await supabase
            .from("posts")
            .update({ likes: newCount })
            .eq("id", post.id)

        if (error) {
            console.log("error in adding like", error.message)
            setHeart(false)
            setReacts(prevReacts)
            return
        }

        await handleAddLikeOwner(true)
        await sendNotification()
    }

    const handleSave = async () => {
        if (!post?.id || saving) return

        const { data: { session }, error: authErr } = await supabase.auth.getSession()
        const userId = session?.user?.id
        if (authErr || !userId) {
            console.log("error in saving post: user not authenticated")
            return
        }

        setSaving(true)
        const willBeSaved = !saved
        const prevCount = savesCount
        setSaved(willBeSaved)
        setSavesCount(willBeSaved ? prevCount + 1 : Math.max(0, prevCount - 1))

        try {
            if (willBeSaved) {
                const { error } = await supabase.from("saved_posts").insert({
                    user_id: userId,
                    post_id: post.id,
                })
                if (error) throw error
            } else {
                const { error } = await supabase
                    .from("saved_posts")
                    .delete()
                    .eq("user_id", userId)
                    .eq("post_id", post.id)
                if (error) throw error
            }
        } catch (err) {
            console.log("error in saving post", err)
            setSaved(!willBeSaved)
            setSavesCount(prevCount)
        } finally {
            setSaving(false)
        }
    }

    const hasMoreImages = postImages.length > 1
    const displayedImages = hasMoreImages ? postImages.slice(0, 1) : postImages
    const extraImagesCount = postImages.length - 1
    const extraPreviewImage = postImages[2] ?? postImages[1] ?? postImages[0]

    const chipStyle = `inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold border ${
        isLight
            ? "bg-white/80 text-slate-800 border-slate-300"
            : "bg-slate-900/70 text-slate-200 border-slate-700"
    }`

    const reactionBar = (hasSingleImage: boolean) => (
        <div
            className={`${
                hasSingleImage ? "absolute bottom-4 left-4 z-10" : "mt-3 w-fit"
            } flex py-2 px-4 ${
                isLight ? "bg-gray-300 text-black" : "bg-[#101620] text-white"
            } rounded-3xl gap-3 shadow-md`}
        >
            <div className="flex items-center gap-1.5">
                <HeartFill
                    className={`cursor-pointer ${heart ? "text-red-500" : ""}`}
                    onClick={handleReact}
                />
                <span>{reacts}</span>
            </div>

            <div className="flex items-center gap-1.5">
                <ChatDotsFill
                    onClick={() => {
                        setSelectedComment(post?.id ? post.id : "")
                    }}
                    className="cursor-pointer"
                />
                <span>{comments}</span>
            </div>

            <div className="flex items-center gap-1.5">
                <button
                    type="button"
                    disabled={saving}
                    onClick={handleSave}
                    aria-label={saved ? t("saved.remove") : t("saved.save")}
                    className="cursor-pointer flex items-center gap-1.5 disabled:opacity-50"
                >
                    <BookmarkFill
                        className={
                            saved
                                ? "text-blue-600"
                                : isLight
                                    ? "text-black"
                                    : "text-white"
                        }
                    />
                    <span>{savesCount}</span>
                </button>
            </div>
        </div>
    )

    return (
        <div className="">
            <div className="">
                <h3 className="mb-2.5 text-3xl">{post?.name}</h3>

                {hasClinicalMeta && (
                    <div className="flex flex-wrap items-center gap-1.5 mb-3">
                        {seekSecondOpinion && (
                            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold bg-amber-500/20 text-amber-400 border border-amber-500/40">
                                {t("community.secondOpinionBadge", {
                                    defaultValue: "Second Opinion",
                                })}
                            </span>
                        )}

                        {specialty && (
                            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-blue-600/15 text-blue-500 border border-blue-500/30">
                                {t(`community.specialties.${specialty}`, {
                                    defaultValue: specialty,
                                })}
                            </span>
                        )}

                        {teeth.length > 0 && (
                            <span dir="ltr" className={chipStyle}>
                                {t("community.fdiLabel", { defaultValue: "FDI" })}: {teeth.slice(0, 6).join(", ")}
                                {teeth.length > 6 ? ` +${teeth.length - 6}` : ""}
                            </span>
                        )}

                        {materials.slice(0, 3).map((mat, idx) => (
                            <span key={`${mat}-${idx}`} className={chipStyle}>
                                {mat}
                            </span>
                        ))}

                        {shade && <span className={chipStyle}>{shade}</span>}
                    </div>
                )}

                {post?.description && (
                    <p className="mb-2.5">
                        {more ? post.description : post.description.substring(0, limit)}
                        {post.description.length > limit && (
                            <span
                                onClick={() => setMore(!more)}
                                className="text-blue-500 cursor-pointer font-bold ml-2 hover:underline"
                            >
                                {more ? t("community.seeLess") : t("community.seeMore")}
                            </span>
                        )}
                    </p>
                )}
            </div>

            {postImages.length > 0 ? (
                <div className="relative mt-2.5">
                    <div
                        className={`grid gap-2 rounded-xl overflow-hidden ${
                            postImages.length === 1 ? "grid-cols-1" : "grid-cols-2"
                        }`}
                    >
                        {displayedImages.map((imgUrl, index) => (
                            <div
                                key={index}
                                className={`relative w-full overflow-hidden rounded-xl bg-slate-800 ${
                                    postImages.length === 1 ? "h-[400px]" : "h-56"
                                }`}
                            >
                                <Image
                                    onDoubleClick={handleDoubleReact}
                                    src={imgUrl}
                                    alt={`post image ${index}`}
                                    fill
                                    className="object-cover"
                                    draggable={false}
                                    loading="lazy"
                                />
                            </div>
                        ))}

                        {hasMoreImages && extraPreviewImage && (
                            <div
                                onClick={() => {
                                    setOpenGallery(true)
                                    setSelectedPost(post?.id ? post.id : "")
                                }}
                                className="relative w-full h-56 overflow-hidden rounded-xl bg-slate-800/90 border-2 border-dashed border-slate-600 cursor-pointer flex flex-col items-center justify-center text-white transition hover:bg-slate-800 hover:border-blue-500 group"
                            >
                                <div className="absolute inset-0 opacity-20">
                                    <Image
                                        src={extraPreviewImage}
                                        alt="background extra"
                                        fill
                                        className="object-cover"
                                    />
                                </div>
                                <div className="absolute inset-0 bg-black/60 flex flex-col items-center justify-center">
                                    <span className="text-3xl font-extrabold text-blue-400 mb-1">
                                        +{extraImagesCount}
                                    </span>
                                    <span className="text-xs font-semibold tracking-wider uppercase text-gray-300">
                                        {t("community.seeMore")}
                                    </span>
                                </div>
                            </div>
                        )}
                    </div>

                    {reactionBar(postImages.length === 1)}
                </div>
            ) : (
                reactionBar(false)
            )}

            <Gallery id={post?.id ? post.id : ""} images={post?.images ? post.images : []} />
        </div>
    )
}