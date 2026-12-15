/* eslint-disable react-hooks/set-state-in-effect */
"use client"
import React, { useEffect } from 'react'
import { useState } from 'react'
import { HeartFill , ChatDotsFill } from 'react-bootstrap-icons'
import { useOpenGalleryContext, useSelectedCommentContext, useSelectedPostContext, useThemeContext } from '../assets/contexts'
import { triggerPushNotification } from '../assets/assets'

import "../../reacti18"
import { postType  } from '../assets/assets'
import { useTranslation } from 'react-i18next'
import Gallery from '../basiccomponents/Gallery'
import Image from 'next/image'
import { supabase } from '../assets/supabase-client'

export default function PostContent({ post }: { post: postType }) {
    const [heart, setHeart] = useState(false)
    const [reacts, setReacts] = useState<number>(post?.likes ? post?.likes : 0)
    const [comments, setComments] = useState<number>(0)
    const [more , setMore] = useState<boolean>(false)
    const { mode } = useThemeContext()
    const { setSelectedComment } = useSelectedCommentContext()
    const limit = 150;
    const { t } = useTranslation()
    const { setOpenGallery } = useOpenGalleryContext()
    const { setSelectedPost } = useSelectedPostContext()

    // توحيد الصور في Array
    const postImages: string[] = Array.isArray(post?.images) && post.images.length > 0
        ? post.images
        : typeof post?.images === 'string' && post.images
            ? [post.images]
            : [];

    const checkUserLikeStatus = async () => {
        if (!post?.id) return;
        const { data: {session}, error: authErr } = await supabase.auth.getSession()
        if (authErr || !session) {
            return;
        }

        const userId = session?.user?.id;
        if (userId) {
            const oldLikers: string[] = post?.post_likers || [];
            if (oldLikers.includes(userId)) {
                setHeart(true);
            } else {
                setHeart(false);
            }
        }
    }

    useEffect(() => {
        if (post?.id) {
            checkUserLikeStatus()
        }
    }, [post?.post_likers, post?.id])

    // دالة جلب عدد التعليقات مع حماية كاملة ضد الـ undefined
    const handleDisplayPostComments = async () => {
        if (!post?.id) return; // حماية ضد الـ 400 Bad Request

        const { data, error } = await supabase
            .from("comments")
            .select("*") 
            .eq("post_id", post.id)    

        if (error) {
            console.log("error in getting post comments", error.message);
            return;
        }
        if (data) {
            setComments(data.length);
        }
    }

    useEffect(() => {
        if (post?.id) {
            handleDisplayPostComments();
        }
    }, [post?.id]); 

const sendNotification = async () => {
  try {
    if (!post?.id) {
      console.log("❌ مفيش post.id");
      return;
    }

    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      console.log("❌ المستخدم مش مسجل دخول");
      return;
    }

    const postOwnerId = post?.user_id;
    if (!postOwnerId) {
      console.log("❌ مفيش post.user_id");
      return;
    }

    // لو المستخدم بيعمل لايك على بوست نفسه، مش لازم يبعت لنفسه إشعار (احذف السطر ده لو عايز يوصلك للتجربة)
    if (user.id === postOwnerId) return;

    const { data: senderData } = await supabase
      .from("users")
      .select("doctorName")
      .eq("id", user.id)
      .maybeSingle();

    const senderName = senderData?.doctorName || "أحد الأطباء";
    const notifTitle = "إعجاب جديد ❤️";
    const notifBody = `قام ${senderName} بالإعجاب بمنشورك "${post.name || "الخاص بك"}"`;
    const notifUrl = "/feed";

    const { error } = await supabase.from("notifications").insert([{
      user_id: postOwnerId,
      post_id: post.id,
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

    // دالة تحديث قائمة الليك 
    const handleAddLikeOwner = async (willBeLiked: boolean) => {
        if (!post?.id) return;
        const { data: owner, error: authErr } = await supabase.auth.getUser()
        if (authErr || !owner.user) {
            return;
        }
        const ownerId = owner.user.id
        const oldLovers: string[] = post?.post_likers ? post.post_likers : []
        
        let updatedLovers: string[];
        if (willBeLiked) {
            updatedLovers = Array.from(new Set([...oldLovers, ownerId]));
        } else {
            updatedLovers = oldLovers.filter(id => id !== ownerId);
        }

        const { error: updateErr } = await supabase
            .from("posts")
            .update({ post_likers: updatedLovers })
            .eq("id", post.id)

        if (updateErr) {
            console.log("error in updating like owner", updateErr.message);
        }
    }

    const handleReact = async () => {
        if (!post?.id) return;
        const willBeLiked = !heart;
        setHeart(willBeLiked);
        const newCount = willBeLiked ? reacts + 1 : reacts - 1;
        setReacts(newCount);

        const { error } = await supabase
            .from("posts")
            .update({ likes: newCount })
            .eq("id", post.id);
        
        await handleAddLikeOwner(willBeLiked);

        if (willBeLiked) {
            await sendNotification();
        }

        if (error) {
            console.log("error in adding like", error.message);
        }
    }
    
    const handleDoubleReact = async () => {
        if (!post?.id || heart) return; 
        setHeart(true);
        const newCount = reacts + 1;
        setReacts(newCount);

        const { error } = await supabase
            .from("posts")
            .update({ likes: newCount })
            .eq("id", post.id);
        
        if (error) {
            console.log("error in adding like", error.message);
        }
        await handleAddLikeOwner(true);
        await sendNotification(); 
    }

const hasMoreImages = postImages.length > 1;
const displayedImages = hasMoreImages ? postImages.slice(0, 1) : postImages;
const extraImagesCount = postImages.length - 1

    return (
        <div className=''>
            <div className="">
                <h3 className='mb-2.5 text-3xl'> {post?.name} </h3>
                <p className="mb-2.5">
                    {more ? post?.description : `${post?.description?.substring(0, limit)}`}
                    
                    {(post?.description?.length ?? 0) > limit && (
                        <span 
                            onClick={() => setMore(!more)} 
                            className="text-blue-500 cursor-pointer font-bold ml-2 hover:underline"
                        >
                            {more ? t("community.seeLess") : t("community.seeMore")}
                        </span>
                    )}
                </p>
            </div>

            {/* عرض الصور والأيقونات */}
            {postImages.length > 0 ? (
                <div className="relative mt-2.5"> 
                    <div className={`grid gap-2 rounded-xl overflow-hidden ${
                        postImages.length === 1 ? 'grid-cols-1' : 'grid-cols-2' 
                    }`}>
                        {displayedImages.map((imgUrl, index) => (
                            <div 
                                key={index} 
                                className={`relative w-full overflow-hidden rounded-xl bg-slate-800 ${
                                    postImages.length === 1 ? 'h-[400px]' : 'h-56'
                                }`}
                            >
                                <Image
                                    onDoubleClick={handleDoubleReact}
                                    src={imgUrl}
                                    alt={`post image ${index}`}
                                    fill
                                    draggable={false}
                                    loading='lazy'
                                />
                            </div>
                        ))}

                        {hasMoreImages && (
                            <div 
                                onClick={() => {
                                    setOpenGallery(true)
                                    setSelectedPost(post?.id ? post.id : "")
                                }}
                                className="relative w-full h-56 overflow-hidden rounded-xl bg-slate-800/90 border-2 border-dashed border-slate-600 cursor-pointer flex flex-col items-center justify-center text-white transition hover:bg-slate-800 hover:border-blue-500 group"
                            >
                                <div className="absolute inset-0 opacity-20">
                                    <Image
                                        src={postImages[2]}
                                        alt="background extra"
                                        fill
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
                    
                    <div className={`${postImages.length === 1 ? 'absolute bottom-4 left-4 z-10' : 'mt-3 w-fit'} flex py-2 px-4 ${mode === "light" ? "bg-gray-300 text-black" : "bg-[#101620] text-white"} rounded-3xl gap-2.5 shadow-md`}>
                        <div className={`flex items-center gap-1.5`}>
                            <HeartFill
                                className={`cursor-pointer ${heart ? "text-red-500" : ""}`}
                                onClick={async () => {
                                    await handleReact()
                                }}
                            />
                            <span> {reacts} </span>
                        </div>
                        <div className={`flex items-center gap-1.5`}>
                            <ChatDotsFill 
                                onClick={() => {
                                    setSelectedComment(post?.id ? post.id : '')
                                }}
                                className={`cursor-pointer`}
                            />
                            <span> {comments} </span>
                        </div>
                    </div>
                </div>
            ) : (
                <div className={`mt-3 flex w-fit py-2 px-4 ${mode === "light" ? "bg-gray-300 text-black" : "bg-[#101620] text-white"} rounded-3xl gap-2.5 shadow-sm`}>
                    <div className={`flex items-center gap-1.5`}>
                        <HeartFill
                            className={`cursor-pointer ${heart ? "text-red-500" : ""}`}
                            onClick={async () => {
                                await handleReact()
                            }}
                        />
                        <span> {reacts} </span>
                    </div>
                    <div className={`flex items-center gap-1.5`}>
                        <ChatDotsFill 
                            onClick={() => {
                                setSelectedComment(post?.id ? post.id : '')
                            }}
                            className={`cursor-pointer`}
                        />
                        <span> {comments} </span>
                    </div>
                </div>
            )}
            <Gallery id={post?.id ? post.id : ''} images={post?.images ? post.images : []}/>
        </div>
    )
}