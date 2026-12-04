/* eslint-disable @typescript-eslint/no-explicit-any */
"use client"
import React from 'react'
import { useThemeContext } from '../assets/contexts'
import ClinicDashboardPost from './ClinicDashboardPost'
import "../../reacti18"
import { useTranslation } from 'react-i18next'

export default function ClinicDashboardPosts({ posts }: { posts: any[] }) {
    const { mode } = useThemeContext()
    const { t } = useTranslation()

    const postsMap = posts && posts.length > 0 ? posts.map(post => {
        return (
            <ClinicDashboardPost post={post} key={post?.id} />
        )
    }) : (
        <p className='text-center text-blue-500 py-6 font-semibold'>
            {t("clinics.clinic_dashboard.no_posts") || "No clinic posts found."}
        </p>
    )

    return (
        <article className={` ${mode === "light" ? "bg-gray-300" : "bg-[#1e293b]"} rounded-3xl h-[400px] overflow-y-scroll p-4 shadow-md`}>
            <h3 className="capitalize text-3xl text-blue-600 mb-2.5">
                {t("clinics.clinic_dashboard.posts_title") || "Clinic Posts"}
            </h3>
            {postsMap}
        </article>
    )
}