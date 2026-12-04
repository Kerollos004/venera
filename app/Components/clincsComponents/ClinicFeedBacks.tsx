/* eslint-disable @typescript-eslint/no-explicit-any */
"use client"
import React, { useState, useEffect } from 'react'
import { useThemeContext } from '../assets/contexts'
import { feedBack } from '../assets/assets'
import Feedback from '../profileviewcomponents/FeedBack'
import AddFeedBack from '../profileviewcomponents/AddFeedBack'
import { supabase } from '../assets/supabase-client'
import { useTranslation } from 'react-i18next'
import "../../reacti18"

export default function ClinicFeedBacks({ clinicId, feedbacks }: { clinicId: string, feedbacks: feedBack[] }) {
    const { mode } = useThemeContext()
    const { t } = useTranslation()
    const [openFeedBack, setOpenedFeedBack] = useState(false)
    const [isAuthenticated, setIsAuthenticated] = useState(false)

    // التحقق من حالة تسجيل الدخول عشان زرار إضافة تقييم يظهر للمسجلين فقط
    useEffect(() => {
        const checkAuth = async () => {
            const { data: { session } } = await supabase.auth.getSession()
            if (session) {
                setIsAuthenticated(true)
            }
        }
        checkAuth()
    }, [])

    return (
        <article className={`p-4 md:p-6 rounded-2xl my-4 ${mode === "light" ? "bg-gray-300 text-black" : "bg-[#1e293b] text-white"} border-b-8 border-blue-600`}>
            <h3 className="text-3xl  font-bold text-blue-600 mb-4">
                {t("clinics.clinic_feedbacks.title")}
            </h3>
            
            {feedbacks && feedbacks.length > 0 ? (
                <Feedback feedbacks={feedbacks} />
            ) : (
                <h3 className='text-xl text-center text-blue-600 capitalize py-6'>
                    {t("clinics.clinic_feedbacks.no_feedbacks") || "No feedbacks yet"}
                </h3>
            )}

            <div className="flex mt-4 justify-center">
                <button
                    onClick={(e: React.MouseEvent) => {
                        e.preventDefault()
                        setOpenedFeedBack(true)
                    }}
                    className={`p-3 ${isAuthenticated ? "inline-block" : "hidden"} rounded-3xl bg-blue-600 text-white hover:bg-blue-800 transition cursor-pointer`}
                > 
                    {t("clinics.clinic_feedbacks.add_feedback") || "Add Feedback"}
                </button>
            </div>

            {/* مودال أو كومبوننت إضافة التقييم الخاص بالعيادة */}
            <AddFeedBack id={clinicId} opened={openFeedBack} setOPened={setOpenedFeedBack} />
        </article>
    )
}