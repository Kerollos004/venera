/* eslint-disable react-hooks/rules-of-hooks */
/* eslint-disable @typescript-eslint/no-explicit-any */
/* eslint-disable react-hooks/set-state-in-effect */
"use client"
import React, { useState, useEffect } from "react"
import { useThemeContext, useSelectedCommentContext, useOpenGalleryContext, useSelectedPostContext } from "../assets/contexts"
import { ClinicPostType, ClinicType } from "../assets/assets"
import subClinic from "../../../public/images/images (9).png"
import subImg from "../../../public/images/doc-removebg-preview.png"
import Image from "next/image"
import Link from "next/link"
import { HeartFill, ChatDotsFill, BookmarkFill } from "react-bootstrap-icons"
import { supabase } from "../assets/supabase-client"
import { useTranslation } from "react-i18next"
import CommentForm from "../comments/CommentForm"
import PostComment from "../comments/PostComment"
import Gallery from "../basiccomponents/Gallery"
import "../../reacti18"

export default function ClinicPost({ clinic, post }: { clinic: ClinicType; post: ClinicPostType }) {
    const [heart, setHeart] = useState(false)
    const [saved, setSaved] = useState(false)
    const [saving, setSaving] = useState(false)
    const [savesCount, setSavesCount] = useState<number>(0)
    const [reacts, setReacts] = useState<number>(post?.likes ? post.likes : 0)
    const [comments, setComments] = useState<number>(0)
    const [more, setMore] = useState<boolean>(false)

    const [doctorInfo, setDoctorInfo] = useState({
        name: (post as any)?.doctorName || "",
        image: (post as any)?.doctorImage || "",
    })

    const limit = 150
    const { mode } = useThemeContext()
    const { setSelectedComment } = useSelectedCommentContext()
    const { t } = useTranslation()
    const { setOpenGallery } = useOpenGalleryContext()
    const { setSelectedPost } = useSelectedPostContext()

    const doctorId = post?.post_doctor || (post as any)?.user_id

    const fetchDoctorData = async () => {
        if (!doctorId) return
        const { data, error } = await supabase
            .from("users")
            .select("doctorName, doctorImage")
            .eq("id", doctorId)
            .maybeSingle()

        if (!error && data) {
            setDoctorInfo({
                name: data.doctorName || "",
                image: data.doctorImage || "",
            })
        }
    }

    useEffect(() => {
        fetchDoctorData()
    }, [doctorId])

    const caseImages: string[] = post?.images && post.images.length > 0
        ? post.images
        : (post as any)?.image ? [(post as any).image] : []

    if (!post?.name && !post?.description && caseImages.length === 0) {
        return null
    }

    const checkUserLikeStatus = async () => {
        const { data: owner, error: authErr } = await supabase.auth.getUser()
        if (authErr) return

        const userId = owner?.user?.id
        if (userId) {
            const oldLikers: string[] = post?.post_likers || []
            setHeart(oldLikers.includes(userId))
        }
    }

    useEffect(() => {
        checkUserLikeStatus()
    }, [post?.post_likers, post?.id])

    const checkUserSavedStatus = async () => {
        if (!post?.id) return

        const countRes = await supabase
            .from("saved_posts")
            .select("id", { count: "exact", head: true })
            .eq("post_id", post.id)

        if (!countRes.error && typeof countRes.count === "number") {
            setSavesCount(countRes.count)
        }

        const { data: { session }, error: authErr } = await supabase.auth.getSession()
        const userId = session?.user?.id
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
        checkUserSavedStatus()
    }, [post?.id])

    const handleDisplayPostComments = async () => {
        if (!post?.id) return

        const { data, error } = await supabase
            .from("comments")
            .select("*")
            .eq("post_id", post.id)

        if (!error && data) {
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

            const postOwnerId = post?.post_doctor || (post as any)?.user_id || (post as any)?.doctor_id
            if (!postOwnerId || user.id === postOwnerId) return

            const { data: senderData } = await supabase
                .from("users")
                .select("doctorName")
                .eq("id", user.id)
                .maybeSingle()

            const senderName = senderData?.doctorName || "أحد الأطباء"

            await supabase.from("notifications").insert([{
                user_id: postOwnerId,
                post_id: post.id,
                title: "إعجاب جديد ❤️",
                body: `قام ${senderName} بالإعجاب بمنشور عيادتك "${post.name || ""}"`,
                url: "/feed",
                type: "like",
                is_read: false,
            }])
        } catch (err) {
            console.error("Unexpected error in clinic notification:", err)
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

        await supabase
            .from("clinic_posts")
            .update({ post_likers: updatedLovers })
            .eq("id", post.id)
    }

    const addLikesToDb = async (count: number) => {
        if (!post?.id) return
        await supabase
            .from("clinic_posts")
            .update({ likes: count })
            .eq("id", post.id)
    }

    const handleReact = async () => {
        if (!post?.id) return
        const willBeLiked = !heart
        setHeart(willBeLiked)
        const newCount = willBeLiked ? reacts + 1 : Math.max(0, reacts - 1)
        setReacts(newCount)
        await addLikesToDb(newCount)
        await handleAddLikeOwner(willBeLiked)

        if (willBeLiked) {
            await sendNotification()
        }
    }

    const handleDoubleReact = async () => {
        if (!post?.id || heart) return
        setHeart(true)
        const newCount = reacts + 1
        setReacts(newCount)
        await addLikesToDb(newCount)
        await handleAddLikeOwner(true)
        await sendNotification()
    }

    const handleSave = async () => {
        if (!post?.id || saving) return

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
            console.error("Error toggling saved clinic post:", err)
            setSaved(!willBeSaved)
            setSavesCount(prevCount)
        } finally {
            setSaving(false)
        }
    }

    const hasMoreImages = caseImages.length > 2
    const displayedImages = hasMoreImages ? caseImages.slice(0, 2) : caseImages
    const extraImagesCount = caseImages.length - 2
    const extraPreviewImg = caseImages[2] || caseImages[1] || caseImages[0]

    const reactionBar = (hasSingleImage: boolean) => (
        <div
            className={`${
                hasSingleImage ? "absolute bottom-4 left-4 z-10" : "mt-3 w-fit"
            } flex py-2 px-4 ${
                mode === "light" ? "bg-gray-300 text-black" : "bg-[#1e293b] text-white"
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
                    onClick={() => setSelectedComment(post?.id ? post.id : "")}
                    className="cursor-pointer"
                />
                <span>{comments}</span>
            </div>

            <button
                type="button"
                disabled={saving}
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
        </div>
    )

    return (
        <>
            <article className={`${mode === "light" ? "bg-white text-black" : "bg-[#102034] text-white"} p-3 rounded-2xl mb-5 shadow-md border ${mode === "light" ? "border-gray-200" : "border-gray-700"}`}>
                <div className="flex mb-4 gap-3.5 items-center">
                    <Link href={`/clinics/${clinic?.id}`} className="relative w-16 h-16 block group">
                        <Image
                            src={clinic?.clinic_image ? clinic.clinic_image : subClinic}
                            alt="clinic"
                            width={64}
                            height={64}
                            className="w-full h-full border-2 border-blue-600 rounded-full object-cover"
                        />
                        <div>
                            <span className="absolute -bottom-1 -right-1 w-7 h-7 rounded-full border-2 border-blue-600 overflow-hidden bg-white">
                                <Image
                                    src={doctorInfo.image ? doctorInfo.image : subImg}
                                    alt="doctor"
                                    width={28}
                                    height={28}
                                    className="w-full h-full object-cover"
                                />
                            </span>
                        </div>
                    </Link>

                    <div>
                        <Link href={`/clinics/${clinic?.id}`}>
                            <h3 className="text-blue-600 text-xl font-bold hover:underline">
                                {clinic?.clinic_name || "Clinic Name"}
                            </h3>
                        </Link>
                        <p className={`text-xs font-medium ${mode === "light" ? "text-gray-600" : "text-gray-400"}`}>
                            {t("clinics.clinic_post.by")}{" "}
                            <Link href={doctorId ? `/doctors/${doctorId}` : "#"} className="font-bold text-blue-500 hover:underline">
                                {doctorInfo.name ? `Dr. ${doctorInfo.name}` : t("clinics.clinic_post.official_doctor")}
                            </Link>
                        </p>
                    </div>
                </div>

                {post?.name && (
                    <div className="px-1 mb-3">
                        <h3 className="mb-2 text-xl font-semibold">{post.name}</h3>
                        {post?.description ? (
                            <p className="text-sm leading-relaxed">
                                {more ? post.description : `${post.description?.substring(0, limit)}`}
                                {post.description?.length > limit && (
                                    <span
                                        onClick={() => setMore(!more)}
                                        className="text-blue-600 cursor-pointer font-bold ml-2 hover:underline"
                                    >
                                        {more ? t("clinics.clinic_post.see_less") : t("clinics.clinic_post.see_more")}
                                    </span>
                                )}
                            </p>
                        ) : ""}
                    </div>
                )}

                {caseImages.length > 0 ? (
                    <div className="relative mt-3">
                        <div className={`grid gap-2 rounded-xl overflow-hidden ${
                            caseImages.length < 2 ? "grid-cols-1" : "grid-cols-2"
                        }`}>
                            {displayedImages.map((imgUrl, index) => (
                                <div
                                    key={index}
                                    onClick={() => {
                                        if (caseImages.length >= 2) {
                                            setOpenGallery(true)
                                            setSelectedPost(post?.id ? post.id : "")
                                        }
                                    }}
                                    className={`relative w-full overflow-hidden bg-slate-800 rounded-lg ${
                                        caseImages.length >= 2 ? "cursor-pointer" : "cursor-default"
                                    } ${
                                        caseImages.length < 2 ? "h-96" : "h-48"
                                    }`}
                                >
                                    <Image
                                        onDoubleClick={(e) => {
                                            e.stopPropagation()
                                            handleDoubleReact()
                                        }}
                                        src={imgUrl}
                                        alt={`case image ${index}`}
                                        fill
                                        draggable={false}
                                        className="object-cover"
                                        loading="lazy"
                                    />
                                </div>
                            ))}

                            {hasMoreImages && extraPreviewImg && (
                                <div
                                    onClick={() => {
                                        setOpenGallery(true)
                                        setSelectedPost(post?.id ? post.id : "")
                                    }}
                                    className="relative w-full h-48 overflow-hidden rounded-lg bg-slate-900 border-2 border-slate-700 cursor-pointer flex flex-col items-center justify-center text-white transition hover:border-blue-500 group"
                                >
                                    <div className="absolute inset-0 opacity-20">
                                        <Image
                                            src={extraPreviewImg}
                                            alt="extra background"
                                            fill
                                            className="object-cover"
                                        />
                                    </div>
                                    <div className="absolute inset-0 bg-black/60 flex flex-col items-center justify-center">
                                        <span className="text-2xl font-extrabold text-blue-400 mb-1">
                                            +{extraImagesCount}
                                        </span>
                                        <span className="text-xs font-semibold tracking-wider uppercase text-gray-300">
                                            {t("clinics.clinic_post.see_more")}
                                        </span>
                                    </div>
                                </div>
                            )}
                        </div>

                        {reactionBar(caseImages.length < 2)}
                    </div>
                ) : (
                    reactionBar(false)
                )}

                <div className="mt-4">
                    <PostComment postId={post?.id ? post.id : ""} />
                    <CommentForm post={post as any} />
                </div>
                <Gallery id={post?.id ? post.id : ""} images={post?.images ? post.images : []} />
            </article>
        </>
    )
}