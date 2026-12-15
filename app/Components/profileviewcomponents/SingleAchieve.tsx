/* eslint-disable @typescript-eslint/no-explicit-any */
/* eslint-disable react-hooks/set-state-in-effect */
"use client"
import React, { useState, useEffect } from 'react'
import Image from 'next/image'
import { postType, CommentType } from '../assets/assets'
import { HeartFill, ChatDotsFill } from 'react-bootstrap-icons'
import { supabase } from '../assets/supabase-client'
import { useThemeContext, useSelectedCommentContext , useOpenGalleryContext, useSelectedPostContext } from '../assets/contexts'
import { useTranslation } from 'react-i18next'
import CommentForm from '../comments/CommentForm'
import PostComment from '../comments/PostComment'
import Gallery from '../basiccomponents/Gallery'
import { triggerPushNotification } from '../assets/assets'


export default function SingleAchievement({ achievement }: { achievement: postType }) {
    const [heart, setHeart] = useState(false)
    const [reacts, setReacts] = useState<number>(achievement?.likes ? achievement?.likes : 0)
    const [more, setMore] = useState<boolean>(false)
    const [comments, setComments] = useState<CommentType[]>([])
    
    const limit = 150
    const { mode } = useThemeContext()
    const { setSelectedComment } = useSelectedCommentContext()
    const { t } = useTranslation()
    const { setOpenGallery } = useOpenGalleryContext()
    const {setSelectedPost} = useSelectedPostContext()

    // توحيد الصور في Array (سواء في images أو image القديمة)
    const achievementImages: string[] = Array.isArray(achievement?.images) && achievement.images.length > 0
        ? achievement.images
        : Array.isArray((achievement as any)?.image)
            ? (achievement as any).image
            : typeof (achievement as any)?.image === 'string' && (achievement as any).image
                ? [(achievement as any).image]
                : [];

    useEffect(() => {
        const checkUserLikeStatus = async () => {
            const { data: owner, error: authErr } = await supabase.auth.getUser()
            if (authErr) {
                console.log("error in getting user", authErr.message)
                return;
            }

            const userId = owner?.user?.id;
            if (userId) {
                const oldLikers: string[] = achievement?.post_likers || [];
                if (oldLikers.includes(userId)) {
                    setHeart(true);
                } else {
                    setHeart(false);
                }
            }
        }

        checkUserLikeStatus()
    }, [achievement?.post_likers])

    // تحديث قائمة المعجبين في الداتابيز
    const handleAddLikeOwner = async () => {
        const { data: owner, error: authErr } = await supabase.auth.getUser()
        if (authErr) {
            console.log("error in getting owner", authErr.message)
        }
        
        const ownerId = owner?.user?.id;
        if (!ownerId) return;

        const oldLovers: string[] = achievement?.post_likers || [];

        if (!heart) {
            const updatedLovers = oldLovers.includes(ownerId) ? oldLovers : [...oldLovers, ownerId];
            await supabase.from("posts").update({ post_likers: updatedLovers }).eq("id", achievement?.id);
        } else {
            const updatedLoverDelete = oldLovers.filter(id => id !== ownerId);
            await supabase.from("posts").update({ post_likers: updatedLoverDelete }).eq("id", achievement?.id);
        }
    }

    const sendNotification = async () => {
    try {
        if (!achievement?.id) {
            console.log("❌ مفيش achievement.id");
            return;
        }

        const { data: { user } } = await supabase.auth.getUser();
        if (!user) {
            console.log("❌ المستخدم مش مسجل دخول");
            return;
        }

        const achievementOwnerId = achievement?.user_id;
        if (!achievementOwnerId) {
            console.log("❌ مفيش achievement.user_id");
            return;
        }

        if (user.id === achievementOwnerId) return;

        const { data: senderData } = await supabase
            .from("users")
            .select("doctorName")
            .eq("id", user.id)
            .maybeSingle();

        const senderName = senderData?.doctorName || "أحد الأطباء";
        const notifTitle = "إعجاب جديد ❤️";
        const notifBody = `قام ${senderName} بالإعجاب بإنجازك "${achievement.name || "الخاص بك"}"`;
        const notifUrl = "/feed";

        const { error } = await supabase.from("notifications").insert([{
            user_id: achievementOwnerId,
            post_id: achievement.id,
            title: notifTitle,
            body: notifBody,
            url: notifUrl,
            type: "like",
            is_read: false,
        }]);

        if (error) {
            console.error("🔥 Supabase Insert Error:", error.message, error.details);
            return;
        }

        const pushRes = await fetch("/api/send-push", {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
            },
            body: JSON.stringify({
                userId: achievementOwnerId,
                title: notifTitle,
                message: notifBody,
                url: notifUrl,
            }),
        });

        const pushData = await pushRes.json();
        if (!pushRes.ok) {
            console.error("❌ Push API Error:", pushData);
        }
    } catch (err) {
        console.error("Error sending notification:", err);
    }
};

    const addLikesToDb = async (count: number) => {
        await supabase.from("posts").update({ likes: count }).eq("id", achievement?.id);
    }

const handleReact = async () => {
    const newHeartState = !heart;
    setHeart(newHeartState);
    const newCount = newHeartState ? reacts + 1 : reacts - 1;
    setReacts(newCount);
    await addLikesToDb(newCount);
    await handleAddLikeOwner();

    if (newHeartState) {
        await sendNotification();
    }
}

const handleDoubleReact = async () => {
    if (heart) return;
    setHeart(true);
    const newCount = reacts + 1;
    setReacts(newCount);
    await addLikesToDb(newCount);
    await handleAddLikeOwner();
    await sendNotification();
}

    const getAchievementComments = async () => {
        const { data, error } = await supabase.from("comments").select("*").eq("post_id", achievement?.id)
        if (error) {
            console.log("error in getting comments", error.message)
        }
        if (data) {
            setComments(data)
        }
    }

    useEffect(() => {
        getAchievementComments()
    }, [])

    // منطق العرض للصور (أول صورتين لو أكتر من 2، والكارت التالت جنبهم)
    const hasMoreImages = achievementImages.length > 2;
    const displayedImages = hasMoreImages ? achievementImages.slice(0, 2) : achievementImages;
    const extraImagesCount = achievementImages.length - 2;

    return (
        <div className={`p-4 relative rounded-2xl ${mode === "light" ? "bg-white text-black" : "bg-[#102034] text-white"}`}>
            {achievement.name ? <h3 className='mb-1 text-2xl text-blue-600 capitalize'>{achievement.name}</h3> : ""}
            
            {achievement?.description ? (
                <p className="mb-3">
                    {more ? achievement.description : `${achievement.description?.substring(0, limit)}`}
                    {achievement.description?.length > limit && (
                        <span
                            onClick={() => setMore(!more)}
                            className="text-blue-500 cursor-pointer font-bold ml-2 hover:underline"
                        >
                            {more ? t("community.seeLess") : t("community.seeMore")}
                        </span>
                    )}
                </p>
            ) : ""}

            {achievementImages.length > 0 ? (
                <div className="relative mt-2">
                    <div className={`grid gap-2 rounded-xl overflow-hidden ${
                        achievementImages.length === 1 ? 'grid-cols-1' :
                        achievementImages.length === 2 ? 'grid-cols-2' :
                        'grid-cols-3'
                    }`}>
                        {displayedImages.map((imgUrl, index) => (
                            <div 
                                key={index} 
                                className={`relative w-full overflow-hidden rounded-lg bg-slate-800 ${
                                    achievementImages.length === 1 ? 'h-[400px]' : 'h-56'
                                }`}
                            >
                                <Image
                                    onDoubleClick={handleDoubleReact}
                                    src={imgUrl}
                                    alt={`achievement image ${index}`}
                                    fill
                                    draggable={false}
                                    className='  hover:scale-105 transition duration-300'
                                    loading='lazy'
                                />
                            </div>
                        ))}

                        {/* كارت عرض المزيد الـ +N */}
                        {hasMoreImages && (
                            <div 
                                onClick={() => {
                                    setOpenGallery(true)
                                    setSelectedPost(achievement?.id ? achievement?.id : ""  )
                                }}
                                className="relative w-full h-56 overflow-hidden rounded-lg bg-slate-900 border-2  border-slate-700 cursor-pointer flex flex-col items-center justify-center text-white transition hover:border-blue-500 group"
                            >
                                <div className="absolute inset-0 opacity-20">
                                    <Image
                                        src={achievementImages[2]}
                                        alt="extra background"
                                        fill
                                        className=" group-hover:scale-105 transition duration-300"
                                    />
                                </div>
                                <div className="absolute inset-0 bg-black/60 flex flex-col items-center justify-center">
                                    <span className="text-2xl font-extrabold text-blue-400 mb-1">
                                        +{extraImagesCount}
                                    </span>
                                    <span className="text-xs font-semibold tracking-wider uppercase text-gray-300">
                                        {t("community.seeMore")}
                                    </span>
                                </div>
                            </div>
                        )}
                    </div>

                    {/* أزرار التفاعل (اللايك والكومنت) */}
                    <div className={`${achievementImages.length === 1 ? 'absolute bottom-3 left-3' : 'mt-3 w-fit'} flex py-1.5 px-3.5 ${mode === "light" ? "bg-gray-300 text-black" : "bg-[#1e293b]/80 text-white"} rounded-3xl gap-2.5 shadow-md z-10`}>
                        <div className={`flex items-center gap-1.5`}>
                            <HeartFill
                                className={`cursor-pointer text-lg ${heart ? "text-red-500" : ""}`}
                                onClick={handleReact}
                            />
                            <span>{reacts}</span>
                        </div>
                        <div className={`flex items-center gap-1.5`}>
                            <ChatDotsFill 
                                onClick={() => setSelectedComment(achievement?.id ? achievement?.id : '')}
                                className={`cursor-pointer text-lg`}
                            />
                            <span> {comments.length} </span>
                        </div>
                    </div>
                </div>
            ) : (
                <div className={`mt-3 flex w-fit py-1.5 px-3.5 ${mode === "light" ? "bg-gray-300 text-black" : "bg-[#1e293b] text-white"} rounded-3xl gap-2.5 shadow-sm`}>
                    <div className={`flex items-center gap-1.5`}>
                        <HeartFill
                            className={`cursor-pointer text-lg ${heart ? "text-red-500" : ""}`}
                            onClick={handleReact}
                        />
                        <span>{reacts}</span>
                    </div>
                    <div className={`flex items-center gap-1.5`}>
                        <ChatDotsFill 
                            onClick={() => setSelectedComment(achievement?.id ? achievement?.id : '')}
                            className={`cursor-pointer text-lg`}
                        />
                        <span> {comments.length} </span>
                    </div>
                </div>
            )}

            <div className="mt-4">
                <PostComment postId={achievement?.id ? achievement?.id : ""} />
                <CommentForm post={achievement} />
            </div>
            <Gallery id={achievement?.id} images={achievement?.images? achievement?.images: []} />
        </div>
    )
}