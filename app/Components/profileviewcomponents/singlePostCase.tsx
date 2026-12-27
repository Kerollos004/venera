/* eslint-disable @typescript-eslint/no-explicit-any */
/* eslint-disable react-hooks/set-state-in-effect */
"use client"
import { useState, useEffect } from 'react'
import { HeartFill, ChatDotsFill } from 'react-bootstrap-icons'
import Image from 'next/image'
import { postType, triggerPushNotification } from '../assets/assets'
import { supabase } from '../assets/supabase-client'
import { useThemeContext, useSelectedCommentContext, useOpenGalleryContext, useSelectedPostContext } from '../assets/contexts'
import CommentForm from '../comments/CommentForm'
import PostComment from '../comments/PostComment'
import "../../reacti18"
import { useTranslation } from 'react-i18next'
import Gallery from '../basiccomponents/Gallery'
import SaveActionButton from './SaveActionButton'

type PostClinicalMeta = {
    specialty?: string
    teethFdi?: string[]
    materials?: string[]
    shade?: string
    seekSecondOpinion?: boolean
}

export function SinglePostCase({ currentCase }: { currentCase: postType }) {
    const [heart, setHeart] = useState(false)
    const [reacts, setReacts] = useState<number>(currentCase?.likes ? currentCase.likes : 0)
    const [comments, setComments] = useState<number>(0)
    const [more, setMore] = useState<boolean>(false)

    const limit = 150
    const { mode } = useThemeContext()
    const { setSelectedComment } = useSelectedCommentContext()
    const { t } = useTranslation()
    const { setOpenGallery } = useOpenGalleryContext()
    const { setSelectedPost } = useSelectedPostContext()

    const isLight = mode === "light"

    const clinicalMeta = (currentCase as postType & { clinical_meta?: PostClinicalMeta | null })?.clinical_meta
    const specialty = clinicalMeta?.specialty?.trim()
    const shade = clinicalMeta?.shade?.trim()
    const materials = Array.isArray(clinicalMeta?.materials) ? clinicalMeta.materials.filter(Boolean) : []
    const teeth = Array.isArray(clinicalMeta?.teethFdi) ? clinicalMeta.teethFdi.filter(Boolean) : []
    const seekSecondOpinion = Boolean(clinicalMeta?.seekSecondOpinion)
    const hasClinicalMeta = Boolean(specialty || shade || materials.length > 0 || teeth.length > 0 || seekSecondOpinion)

    const caseImages: string[] = Array.isArray(currentCase?.images) && currentCase.images.length > 0
        ? currentCase.images
        : (currentCase as any)?.image
            ? [(currentCase as any).image]
            : [];

    const checkUserLikeStatus = async () => {
        const { data: owner, error: authErr } = await supabase.auth.getUser()
        if (authErr) {
            console.log("error in getting user", authErr.message)
            return;
        }

        const userId = owner?.user?.id;
        if (userId) {
            const oldLikers: string[] = currentCase?.post_likers || [];
            setHeart(oldLikers.includes(userId));
        }
    }

    useEffect(() => {
        checkUserLikeStatus()
    }, [currentCase?.id, currentCase?.post_likers])

    const handleDisplayPostComments = async () => {
        if (!currentCase?.id) return
        const { data, error } = await supabase
            .from("comments")
            .select("*")
            .eq("post_id", currentCase.id)

        if (error) {
            console.log("error in getting post comments", error.message);
        }
        if (data) {
            setComments(data.length);
        }
    }

    useEffect(() => {
        handleDisplayPostComments()
    }, [currentCase?.id])

    const sendNotification = async () => {
        try {
            if (!currentCase?.id) return;

            const { data: { user } } = await supabase.auth.getUser();
            if (!user) return;

            const postOwnerId = currentCase?.user_id;
            if (!postOwnerId || user.id === postOwnerId) return;

            const { data: senderData } = await supabase
                .from("users")
                .select("doctorName")
                .eq("id", user.id)
                .maybeSingle();

            const senderName = senderData?.doctorName || "أحد الأطباء";
            const notifTitle = "إعجاب جديد ❤️";
            const notifBody = `قام ${senderName} بالإعجاب بمنشورك "${currentCase.name || "الخاص بك"}"`;
            const notifUrl = "/feed";

            const { error } = await supabase.from("notifications").insert([{
                user_id: postOwnerId,
                post_id: currentCase.id,
                title: notifTitle,
                body: notifBody,
                url: notifUrl,
                type: "like",
                is_read: false,
            }]);

            if (error) {
                console.error("Supabase Insert Error:", error.message, error.details);
                return;
            }

            await triggerPushNotification({
                userId: postOwnerId,
                title: notifTitle,
                message: notifBody,
                url: notifUrl,
            });
        } catch (err) {
            console.error("Error sending notification:", err);
        }
    };

    const handleAddLikeOwner = async (willBeLiked: boolean) => {
        const { data: owner, error: authErr } = await supabase.auth.getUser()
        if (authErr) {
            console.log("error in getting user", authErr.message)
            return;
        }
        const ownerId = owner?.user?.id
        if (!ownerId) return;

        const oldLovers: string[] = currentCase?.post_likers ? currentCase?.post_likers : []
        const updatedLovers = willBeLiked
            ? Array.from(new Set([...oldLovers, ownerId]))
            : oldLovers.filter(id => id !== ownerId);

        const { error: updateErr } = await supabase
            .from("posts")
            .update({ post_likers: updatedLovers })
            .eq("id", currentCase?.id)

        if (updateErr) {
            console.log("error in updating like owner", updateErr.message);
        }
    }

    const addLikesToDb = async (count: number) => {
        const { error } = await supabase
            .from("posts")
            .update({ likes: count })
            .eq("id", currentCase?.id);

        if (error) {
            console.log("error in adding like", error.message);
        }
    }

    const handleReact = async () => {
        const prevHeart = heart;
        const prevReacts = reacts;
        const willBeLiked = !heart;
        const newCount = willBeLiked ? reacts + 1 : Math.max(0, reacts - 1);

        setHeart(willBeLiked);
        setReacts(newCount);

        const { error } = await supabase
            .from("posts")
            .update({ likes: newCount })
            .eq("id", currentCase?.id);

        if (error) {
            console.log("error in adding like", error.message);
            setHeart(prevHeart);
            setReacts(prevReacts);
            return;
        }

        await handleAddLikeOwner(willBeLiked);

        if (willBeLiked) {
            await sendNotification();
        }
    }

    const handleDoubleReact = async () => {
        if (heart) return;
        const prevReacts = reacts;
        const newCount = reacts + 1;

        setHeart(true);
        setReacts(newCount);

        const { error } = await supabase
            .from("posts")
            .update({ likes: newCount })
            .eq("id", currentCase?.id);

        if (error) {
            console.log("error in adding like", error.message);
            setHeart(false);
            setReacts(prevReacts);
            return;
        }

        await handleAddLikeOwner(true);
        await sendNotification();
    }

    const hasMoreImages = caseImages.length > 1;
    const displayedImages = hasMoreImages ? caseImages.slice(0, 1) : caseImages;
    const extraImagesCount = caseImages.length - 1;
    const extraPreviewImg = caseImages[1] || caseImages[0];

    const chipStyle = `inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold border ${
        isLight
            ? "bg-white/80 text-slate-800 border-slate-300"
            : "bg-slate-900/70 text-slate-200 border-slate-700"
    }`

    const reactionBar = (hasSingleImage: boolean) => (
        <div className={`${hasSingleImage ? 'absolute bottom-4 left-4 z-10' : 'mt-3 w-fit'} flex py-2 px-4 ${isLight ? "bg-gray-300 text-black" : "bg-[#1e293b] text-white"} rounded-3xl gap-3 shadow-md`}>
            <div className="flex items-center gap-1.5">
                <HeartFill
                    className={`cursor-pointer ${heart ? "text-red-500" : ""}`}
                    onClick={handleReact}
                />
                <span>{reacts}</span>
            </div>
            <div className="flex items-center gap-1.5">
                <ChatDotsFill
                    onClick={() => setSelectedComment(currentCase?.id ? currentCase?.id : "")}
                    className="cursor-pointer"
                />
                <span>{comments}</span>
            </div>
            <SaveActionButton postId={currentCase?.id} />
        </div>
    )

    return (
        <article className="p-3 mb-4">
            <div className="px-1">
                <h3 className='mb-2 text-xl font-semibold'>{currentCase.name}</h3>

                {hasClinicalMeta && (
                    <div className="flex flex-wrap items-center gap-1.5 mb-2.5">
                        {seekSecondOpinion && (
                            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold bg-amber-500/20 text-amber-400 border border-amber-500/40">
                                {t("community.secondOpinionBadge", { defaultValue: "Second Opinion" })}
                            </span>
                        )}
                        {specialty && (
                            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-blue-600/15 text-blue-500 border border-blue-500/30">
                                {t(`community.specialties.${specialty}`, { defaultValue: specialty })}
                            </span>
                        )}
                        {teeth.length > 0 && (
                            <span dir="ltr" className={chipStyle}>
                                {t("community.fdiLabel", { defaultValue: "FDI" })}: {teeth.slice(0, 6).join(", ")}
                                {teeth.length > 6 ? ` +${teeth.length - 6}` : ""}
                            </span>
                        )}
                        {materials.slice(0, 3).map((mat, idx) => (
                            <span key={`${mat}-${idx}`} className={chipStyle}>{mat}</span>
                        ))}
                        {shade && <span className={chipStyle}>{shade}</span>}
                    </div>
                )}

                {currentCase?.description ? (
                    <p>
                        {more ? currentCase.description : `${currentCase.description?.substring(0, limit)}`}
                        {currentCase.description?.length > limit && (
                            <span
                                onClick={() => setMore(!more)}
                                className="text-blue-600 cursor-pointer font-bold ml-2 hover:underline"
                            >
                                {more ? t("community.seeLess") : t("community.seeMore")}
                            </span>
                        )}
                    </p>
                ) : ""}
            </div>

            {caseImages.length > 0 ? (
                <div className="relative mt-2.5">
                    {caseImages.length === 1 ? (
                        <div className="relative w-full h-[450px] overflow-hidden rounded-xl bg-slate-800 flex justify-center">
                            <Image
                                onDoubleClick={handleDoubleReact}
                                src={caseImages[0]}
                                alt="case image 0"
                                fill
                                sizes="100vw"
                                draggable={false}
                                className="object-cover"
                                loading='lazy'
                            />
                        </div>
                    ) : (
                        <div className="grid gap-2 rounded-xl overflow-hidden grid-cols-2">
                            {displayedImages.map((imgUrl, index) => (
                                <div
                                    key={index}
                                    onClick={() => {
                                        setOpenGallery(true)
                                        setSelectedPost(currentCase?.id ? currentCase?.id : "")
                                    }}
                                    className="relative w-full h-56 overflow-hidden rounded-xl bg-slate-800 cursor-pointer"
                                >
                                    <Image
                                        onDoubleClick={(e) => {
                                            e.stopPropagation();
                                            handleDoubleReact();
                                        }}
                                        src={imgUrl}
                                        alt={`case image ${index}`}
                                        fill
                                        draggable={false}
                                        className="object-cover object-top"
                                        loading='lazy'
                                    />
                                </div>
                            ))}

                            {hasMoreImages && extraPreviewImg && (
                                <div
                                    onClick={() => {
                                        setOpenGallery(true)
                                        setSelectedPost(currentCase?.id ? currentCase?.id : "")
                                    }}
                                    className="relative w-full h-56 overflow-hidden rounded-xl bg-slate-900 border-2 border-dashed border-slate-600 cursor-pointer flex flex-col items-center justify-center text-white transition hover:bg-slate-800 hover:border-blue-500 group"
                                >
                                    <div className="absolute inset-0 opacity-25">
                                        <Image
                                            src={extraPreviewImg}
                                            alt="extra background"
                                            fill
                                            className="object-cover group-hover:scale-105 transition duration-300"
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
                    )}

                    {reactionBar(caseImages.length === 1)}
                </div>
            ) : (
                reactionBar(false)
            )}

            <PostComment postId={currentCase?.id ? currentCase?.id : ""} />
            <CommentForm post={currentCase} />
            <Gallery id={currentCase?.id} images={currentCase?.images ? currentCase?.images : []} />
        </article>
    )
}