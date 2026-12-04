/* eslint-disable @typescript-eslint/no-explicit-any */
"use client"
import React from 'react'
import { useThemeContext } from '../assets/contexts'
import { ClinicType, ClinicPostType } from '../assets/assets'
import ClinicPost from './ClinicPost'
import { useTranslation } from 'react-i18next'
import "../../reacti18"

export default function ClinicPosts({ clinic, post }: { clinic: ClinicType, post: ClinicPostType }) {
    const { mode } = useThemeContext()
    const { t } = useTranslation()

    return (
        <section className={`mt-3.5 ${mode === "light" ? "bg-gray-300 text-black" : "bg-[#1e293b] text-white"} p-3 md:px-20 lg:px-40 rounded-2xl border-b-8 border-blue-600`}>
            <h3 className="text-3xl font-bold text-blue-600 mb-4">
                {t("clinics.clinic_posts.title") || "Clinic Posts"}
            </h3>
            
            <ClinicPost clinic={clinic} post={post} />
        </section>
    )
}