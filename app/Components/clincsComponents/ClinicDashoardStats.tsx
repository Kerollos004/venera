/* eslint-disable @typescript-eslint/no-explicit-any */
"use client"
import React from 'react'
import { HeartFill, ChatDotsFill, PostcardFill } from 'react-bootstrap-icons'
import { useThemeContext } from '../assets/contexts'
import "../../reacti18"
import { useTranslation } from 'react-i18next'
import { postType } from '../assets/assets'

export default function ClinicDashboardStats({ posts, comments }: { posts: postType[], comments: number }) {
    const { mode } = useThemeContext()
    const { t } = useTranslation()
    
    // حساب مجموع اللايكات لكل بوستات العيادة
    const clinicLikes = posts?.reduce((acc, curr) => acc + Number(curr?.likes || 0), 0) || 0;
    const postsCount = posts?.length || 0;

    return (
        <section className={`grid grid-cols-1 md:grid-cols-3 gap-2.5 mb-3.5`}>
            
            <article className={`p-3 rounded-3xl shadow-md ${mode === "light" ? "bg-gray-300 text-black" : "text-white bg-[#1e293b]"}`}>
                <div className="flex justify-between items-center mb-2">
                    <h3 className='capitalize text-2xl'>{t('clinics.clinic_dashboard.stats.all_posts') || "All Posts"}</h3>
                    <PostcardFill className='text-2xl' />
                </div>
                <span className='text-3xl'>{postsCount}</span>
            </article>

            <article className={`p-3 rounded-3xl shadow-md ${mode === "light" ? "bg-gray-300 text-black" : "text-white bg-[#1e293b]"}`}>
                <div className="flex justify-between items-center mb-2">
                    <h3 className='capitalize text-2xl'>{t('clinics.clinic_dashboard.stats.all_likes') || "All Likes"}</h3>
                    <HeartFill className='text-2xl' />
                </div>
                <span className='text-3xl'>{clinicLikes}</span>
            </article>

            <article className={`p-3 rounded-3xl shadow-md ${mode === "light" ? "bg-gray-300 text-black" : "text-white bg-[#1e293b]"}`}>
                <div className="flex justify-between items-center mb-2">
                    <h3 className='capitalize text-2xl'>{t('clinics.clinic_dashboard.stats.all_comments') || "All Comments"}</h3>
                    <ChatDotsFill className='text-2xl' />
                </div>
                <span className='text-3xl'>{comments}</span>
            </article>
        </section>
    )
}