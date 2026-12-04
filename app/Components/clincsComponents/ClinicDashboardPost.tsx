/* eslint-disable react-hooks/set-state-in-effect */
/* eslint-disable @typescript-eslint/no-explicit-any */
"use client"
import React, { useEffect, useState } from 'react'
import Image from 'next/image'
import { TrashFill } from 'react-bootstrap-icons'
import { supabase } from '../assets/supabase-client'
import "../../reacti18"
import { useTranslation } from 'react-i18next'
import { useThemeContext } from '../assets/contexts'

export default function ClinicDashboardPost({ post }: { post: any }) {
    const [postComments, setPostComments] = useState<any[]>([])
    const { t } = useTranslation()
    const [activeDelAlert, setActiveDelAlert] = useState<boolean>(false)
    const { mode } = useThemeContext()

    const getPostComments = async () => {
        const { data, error } = await supabase.from("comments").select("*").eq("post_id", post?.id)
        if (error) {
            console.log("error in getting comments", error.message)
        }
        if (data) {
            setPostComments(data)
        }
    }

    useEffect(() => {
        getPostComments()
    }, [post?.id])

    const extractStoragePath = (url: string) => {
        const marker = '/images/';
        const index = url.indexOf(marker);
        return index !== -1 ? decodeURIComponent(url.substring(index + marker.length)) : url;
    }

    const handleDeletePost = async () => {
        if (!post?.id) return;

        const rawImages = Array.isArray(post?.images) ? post.images : (post?.image ? [post.image] : []);
        const imagePaths = rawImages.map(extractStoragePath).filter(Boolean);

        if (imagePaths.length > 0) {
            const { error: storageError } = await supabase.storage
                .from('images') 
                .remove(imagePaths);

            if (storageError) {
                console.log("خطأ أثناء مسح الصور من الستوريج:", storageError.message);
            }
        }

        const { error: dbError } = await supabase
            .from('clinic_posts')
            .delete()
            .eq('id', post.id);

        if (dbError) {
            console.log("خطأ أثناء مسح بوست العيادة من الداتابيز:", dbError.message);
        } else {
            setActiveDelAlert(true);
            setTimeout(() => {
                setActiveDelAlert(false);
                window.navigation.reload()
            }, 1000);
        }
    }

    const firstImage = Array.isArray(post?.images) && post.images.length > 0 
        ? post.images[0] 
        : (post?.image || "");

    return (
        <article className={`    ${mode==="light" ? "bg-white border-gray-200 text-black" : "bg-gray-800/90 border-gray-700 text-white"} p-3 rounded-2xl border mb-2.5 flex justify-between gap-2.5 items-center `}>
            <div className='flex items-center gap-2.5 min-w-0'>
                {firstImage ? (
                    <div className="relative w-16 h-16 shrink-0 rounded-full overflow-hidden border border-blue-600">
                        <Image
                            src={firstImage}
                            alt='img'
                            fill
                            className="object-cover"
                        />
                    </div>
                ) : null}
                <div className="min-w-0"> 
                    <h3 className='text-lg md:text-2xl text-blue-600 font-bold truncate'> {post?.name || post?.title} </h3>
                    <div className="flex gap-4 items-center text-sm mt-1">
                        <span> {t("clinics.clinic_dashboard.total_likes") || "Total Likes"} : <strong className="text-blue-500">{post?.likes || 0}</strong> </span>
                        <span> {t("clinics.clinic_dashboard.total_comments") || "Total Comments"} : <strong className="text-blue-500">{postComments?.length}</strong> </span>
                    </div>
                </div>
            </div>

            <TrashFill 
                onClick={async (e: React.MouseEvent) => {
                    e.preventDefault();
                    if (post?.id) {
                        await handleDeletePost();
                    }
                }} 
                className='text-2xl hover:text-red-500 cursor-pointer transition shrink-0 mr-2' 
            />

            <article className={`fixed ${activeDelAlert ? "top-5" : "-top-full"} transition-all  left-1/2 text-center w-75 rounded-3xl z-50 -translate-x-1/2 p-4 text-xl text-red-600 shadow-xl ${mode === "light" ? "bg-gray-300" : "bg-[#1e293b]"}`}> 
                {t("clinics.clinic_dashboard.delete_success") || "Post deleted successfully"} 
            </article>
        </article>
    )
}