/* eslint-disable react-hooks/set-state-in-effect */
"use client"
import { useThemeContext } from '../assets/contexts'
import Image from 'next/image'
import img from "../../../public/images/doc-removebg-preview.png"
import { HeartFill } from 'react-bootstrap-icons'
import { CommentType, ProfileType } from '../assets/assets'
import { supabase } from '../assets/supabase-client'
import { useEffect, useState } from 'react'
import Link from 'next/link'

export default function Comment({ comment }: { comment: CommentType }) {
    const [commentOwner, setCommentOwner] = useState<ProfileType | null>(null)
    const [heart, setHeart] = useState<boolean>(false)
    const [reacts, setReacts] = useState<number>(comment?.comment_likes ? comment?.comment_likes : 0)
    const [loading, setLoading] = useState<boolean>(true)
    const { mode } = useThemeContext()

    useEffect(() => {
        const fetchCommentData = async () => {
            setLoading(true);

            const { data: ownerData, error: ownerError } = await supabase
                .from("users")
                .select("*")
                .eq("id", comment?.owner_id)
                .single();

            if (ownerError) {
                console.log("error in getting comment owner", ownerError.message);
            } else if (ownerData) {
                setCommentOwner(ownerData);
            }

            const { data: authUser, error: authErr } = await supabase.auth.getUser();
            if (!authErr && authUser?.user?.id) {
                const userId = authUser.user.id;
                const oldLikers: string[] = comment?.comment_likers ? comment?.comment_likers : [];
                setHeart(oldLikers.includes(userId));
            }

            setLoading(false);
        };

        fetchCommentData();
    }, [comment]);

    const sendCommentLikeNotification = async () => {
        try {
            if (!comment?.id || !comment?.owner_id) return;

            const { data: { user } } = await supabase.auth.getUser();
            if (!user || user.id === comment.owner_id) return;

            const { data: senderData } = await supabase
                .from("users")
                .select("doctorName")
                .eq("id", user.id)
                .maybeSingle();

            const senderName = senderData?.doctorName || "أحد الأطباء";
            const notifTitle = "إعجاب بتعليقك ❤️";
            const notifBody = `قام ${senderName} بالإعجاب بتعليقك "${comment.comment_text?.slice(0, 40) || ""}"`;
            const notifUrl = "/feed";

            const { error } = await supabase.from("notifications").insert([{
                user_id: comment.owner_id,
                post_id: comment.post_id ?? null,
                title: notifTitle,
                body: notifBody,
                url: notifUrl,
                type: "like",
                is_read: false,
            }]);

            if (error) {
                console.error("🔥 Supabase Insert Error:", error.message);
                return;
            }

            await fetch("/api/send-push", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    userId: comment.owner_id,
                    title: notifTitle,
                    message: notifBody,
                    url: notifUrl,
                }),
            });
        } catch (err) {
            console.error("Error sending comment like notification:", err);
        }
    };

    const handleAddLikeOwner = async (willBeLiked: boolean) => {
        const { data: owner, error: authErr } = await supabase.auth.getUser()
        if (authErr || !owner?.user?.id) {
            if (authErr) console.log("error in getting user", authErr.message)
            return;
        }
        const ownerId = owner.user.id
        const oldCommentLovers: string[] = comment?.comment_likers ? comment?.comment_likers : []

        const updatedLovers: string[] = willBeLiked
            ? Array.from(new Set([...oldCommentLovers, ownerId]))
            : oldCommentLovers.filter(id => id !== ownerId)

        await supabase.from("comments").update({ comment_likers: updatedLovers }).eq("id", comment?.id)
    }

    const addCommentsToDb = async (count: number) => {
        const { error } = await supabase
            .from("comments")
            .update({ comment_likes: count })
            .eq("id", comment?.id);

        if (error) {
            console.log("error in adding like", error.message);
        }
    }

    const handleReact = async () => {
        const willBeLiked = !heart;
        setHeart(willBeLiked);
        const newCount = willBeLiked ? reacts + 1 : reacts - 1;
        setReacts(newCount);
        await addCommentsToDb(newCount);
        await handleAddLikeOwner(willBeLiked);

        if (willBeLiked) {
            await sendCommentLikeNotification();
        }
    }

    return (
        <article className={`${mode === "light" ? "bg-gray-400 text-black" : "bg-gray-900 text-white"} flex mb-2 justify-between items-center p-3 px-3.5 rounded-3xl`}>
            <div className="flex items-center gap-2.5 w-full">
                {loading ? (
                    <div className="flex items-center gap-3 w-full animate-pulse">
                        <div className="w-20 h-20 md:w-24 md:h-24 shrink-0 bg-gray-600 rounded-full" />
                        <div className="flex flex-col gap-2 w-full">
                            <div className="h-5 bg-gray-600 rounded w-1/3" />
                            <div className="h-4 bg-gray-600 rounded w-2/3" />
                        </div>
                    </div>
                ) : (
                    <>
                        <Link
                            href={`${commentOwner?.doctorType === "dentist" ? `/doctors/${commentOwner?.id}` : `/visitors/${commentOwner?.id}`}`}
                            className="shrink-0"
                        >
                            <Image
                                src={commentOwner?.doctorImage ? commentOwner?.doctorImage : img}
                                alt='img'
                                width={200}
                                height={200}
                                loading='lazy'
                                className='w-20 h-20 md:w-24 md:h-24 border-4 shrink-0 border-blue-600 rounded-full object-cover'
                            />
                        </Link>
                        <div className="w-full">
                            <h2 className='text-xl md:text-2xl mb-1 text-blue-600 font-bold'> {commentOwner?.doctorName || "User"} </h2>
                            <p className='text-[18px] break-word'> {comment?.comment_text} </p>
                        </div>
                    </>
                )}
            </div>

            <div className="flex items-center gap-2 shrink-0">
                <HeartFill
                    onClick={async () => {
                        await handleReact()
                    }}
                    className={`text-2xl cursor-pointer transition ${
                        heart ? "text-red-600" : mode === "light" ? "text-gray-700" : "text-gray-400"
                    }`}
                />
                <span className="font-semibold"> {reacts} </span>
            </div>
        </article>
    )
}