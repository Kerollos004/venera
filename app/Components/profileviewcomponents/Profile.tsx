/* eslint-disable react-hooks/set-state-in-effect */
"use client"
import React, { useEffect, useRef, useState } from 'react'
import { useOpenSearchDoctorsContext, useThemeContext } from '../assets/contexts'
import Image from 'next/image'
import { ProfileType } from '../assets/assets'
import Certificate from './Certificate'
import Achievments from './Achievment'
import ProfilePost from './ProfilePost'
import { Whatsapp, Envelope, GeoAltFill , ChevronDown , BuildingGear,Speedometer2 } from 'react-bootstrap-icons'
import Link from 'next/link'
import subImg from "../../../public/images/doc-removebg-preview.png"
import "../../reacti18"
import { useTranslation } from 'react-i18next'
import { supabase } from '../assets/supabase-client'
import { useRouter } from 'next/navigation'
import AddFeedBack from './AddFeedBack'
import Feedback from './FeedBack'
import PatientAppointments from './Appointments'

export default function Profile({ profile }: { profile: ProfileType }) {
    const { mode } = useThemeContext()
    const { t } = useTranslation()
    const router = useRouter()
    const dropdownRef = useRef(null)

    const [activeAlert, setActiveAlert] = useState<boolean>(false)
    const [isOwner, setIsOwner] = useState<boolean>(false)
    const [loading, setLoading] = useState<boolean>(true)
    const [isAuthenticated, setIsAuthenticated] = useState<boolean>(false)
    const [profileOwnerId, setProfileOwnerId] = useState<string | null>(null)
    const [openFeedBack, setOpenedFeedBack] = useState<boolean>(false)
    const { setOpenSearchDoctors } = useOpenSearchDoctorsContext()
    const [isDropdownOpen , setIsDropdownOpen] = useState<boolean>(false)
    
    useEffect(() => {
        setOpenSearchDoctors(false)
    } , [])

    useEffect(() => {
        const verifyUser = async () => {
            setLoading(true)
            const { data: { session }, error } = await supabase.auth.getSession()

            if (error || !session || !session.user) {
                console.log("No active session found", error?.message)
                setIsAuthenticated(false)
                setProfileOwnerId(null)
                setActiveAlert(true)
                setLoading(false)
                router.push("/")
                return
            }

            setIsAuthenticated(true)
            setProfileOwnerId(session.user.id)
            setActiveAlert(false)
            setLoading(false)
        }

        verifyUser()
    }, [router])

    useEffect(() => {
        if (profile?.id && profileOwnerId) {
            setIsOwner(profile.id === profileOwnerId)
        } else {
            setIsOwner(false)
        }
    }, [profile?.id, profileOwnerId])

    if (loading) {
        return (
            <main className={`w-full min-h-screen md:pt-20 py-10 px-3.5 md:px-10 ${mode === "light" ? "bg-gray-100" : "bg-[#0f172a]"}`}>
                {/* 1. سكيلتون الهيدر (الصورة والاسم وأزرار التواصل) */}
                <section className='flex flex-col md:flex-row items-center gap-4 justify-between mb-8 animate-pulse'>
                    <div className='flex flex-col md:flex-row items-center gap-4 w-full md:w-auto'>
                        <div className='w-35 h-35 rounded-full bg-gray-500/30 border-2 border-blue-500/40 shrink-0' />
                        <div className='flex flex-col items-center md:items-start gap-3 w-full'>
                            <div className='h-10 bg-gray-500/30 rounded-xl w-64' />
                            <div className='h-4 bg-gray-500/20 rounded-lg w-40' />
                            <div className='h-10 bg-gray-500/20 rounded-3xl w-32 mt-2' />
                        </div>
                    </div>
                    <div className='flex items-center gap-3 mt-4 md:mt-0'>
                        <div className='w-12 h-12 rounded-full bg-gray-500/30' />
                        <div className='w-12 h-12 rounded-full bg-gray-500/30' />
                        <div className='w-12 h-12 rounded-full bg-gray-500/30' />
                    </div>
                </section>

                {/* 2. سكيلتون الأقسام (نبذة، الشهادات، الإنجازات، الآراء) */}
                <section className='grid grid-cols-1 md:grid-cols-4 gap-3.5 items-start animate-pulse'>
                    <div className={`col-span-1 md:col-span-4 p-5 rounded-2xl ${mode === "light" ? "bg-gray-300" : "bg-[#1e293b]"} h-32`}>
                        <div className='h-6 bg-gray-500/30 rounded w-32 mb-3' />
                        <div className='h-4 bg-gray-500/20 rounded w-full mb-2' />
                        <div className='h-4 bg-gray-500/20 rounded w-3/4' />
                    </div>

                    <div className={`col-span-1 md:col-span-4 p-5 rounded-2xl ${mode === "light" ? "bg-gray-300" : "bg-[#1e293b]"} h-40`}>
                        <div className='h-6 bg-gray-500/30 rounded w-40 mb-4' />
                        <div className='flex gap-4'>
                            <div className='h-24 bg-gray-500/20 rounded-xl w-32' />
                            <div className='h-24 bg-gray-500/20 rounded-xl w-32' />
                        </div>
                    </div>

                    <div className={`col-span-1 md:col-span-4 p-5 rounded-2xl ${mode === "light" ? "bg-gray-300" : "bg-[#1e293b]"} h-40`}>
                        <div className='h-6 bg-gray-500/30 rounded w-40 mb-4' />
                        <div className='flex gap-4'>
                            <div className='h-24 bg-gray-500/20 rounded-xl w-32' />
                            <div className='h-24 bg-gray-500/20 rounded-xl w-32' />
                        </div>
                    </div>
                </section>

                {/* 3. سكيلتون البوستات */}
                <section className={`mt-6 ${mode === "light" ? "bg-gray-300" : "bg-[#1e293b]"} p-5 md:px-20 lg:px-40 rounded-2xl animate-pulse h-64`}>
                    <div className='h-6 bg-gray-500/30 rounded w-36 mb-6' />
                    <div className='h-36 bg-gray-500/20 rounded-xl w-full' />
                </section>
            </main>
        )
    }

    if (!isAuthenticated || !profile) {
        return (
            <main className={`w-full min-h-screen flex flex-col items-center justify-center px-3.5 md:pt-20  py-10 ${mode === "light" ? "bg-gray-100 text-black" : "bg-[#0f172a] text-white"}`}>
                <div className={`p-8 rounded-3xl text-center max-w-md shadow-xl ${mode === "light" ? "bg-white" : "bg-[#1e293b]"}`}>
                    <h3 className='text-2xl font-bold text-red-500 mb-3'>
                        {t("profile.alert")}
                    </h3>
                    <Link href="/login" className='inline-block px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-2xl transition'>
                        {t("navbar.login")}
                    </Link>
                </div>
            </main>
        )
    }

    return (
        <main className={`w-full min-h-screen bg-fixed pt-20 py-10 px-3.5 md:px-10 ${mode === "light" ? "bg-gray-100 text-black" : "bg-[#0f172a] text-white"}`}>
            <section className='flex flex-col md:flex-row items-center gap-2.5 justify-between mb-4'>
                <article className='flex flex-col gap-2.5'>
                    <article className='flex flex-col md:flex-row items-center gap-2.5'>
                        <Image
                            src={profile.doctorImage ? profile.doctorImage : subImg}
                            alt='img'
                            width={130}
                            height={130}
                            className='rounded-full w-35 h-35 border-2 border-blue-500 object-top-left object-cover'
                            loading='lazy'
                        />
                        <article className='text-center md:text-left'>
                            <h3 className='text-4xl text-center text-blue-500 mb-1 font-bold'>{profile.doctorName}</h3>
                            {profile.doctorTitle ? <p>{profile.doctorTitle}</p> : ""}
                        </article>
                    </article>
<article>
    {isOwner && (
        <div className="relative inline-block text-left" ref={dropdownRef}>
            {/* زر فتح القائمة */}
            <button
                onClick={() => setIsDropdownOpen(!isDropdownOpen)}
                className={`flex items-center gap-2.5 p-3 px-8 rounded-3xl border border-blue-600 font-semibold transition cursor-pointer ${
                    mode === "light" 
                        ? "bg-white text-black hover:bg-blue-50" 
                        : "bg-[#102034] text-white hover:bg-blue-900/40"
                }`}
            >
                <span>{t("profile.view")}</span>
                <ChevronDown size={14} className={`transition-transform duration-300 ${isDropdownOpen ? "rotate-180" : ""}`} />
            </button>

            {/* محتوى الـ Dropdown */}
            {isDropdownOpen && (
                <div className={`absolute left-0 mt-2 w-56 rounded-2xl shadow-xl border overflow-hidden z-50  ${
                    mode === "light" 
                        ? "bg-white border-gray-200 text-black" 
                        : "bg-[#102034] border-gray-700 text-white"
                }`}>
                    <div className="p-1.5 space-y-1">
                        {/* لينك الداشبورد */}
                        <Link 
                            href={`/doctor_dashboard/${profile?.id}`}
                            onClick={() => setIsDropdownOpen(false)}
                            className={`flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-medium transition ${
                                mode === "light" ? "hover:bg-gray-100" : "hover:bg-gray-800"
                            }`}
                        >
                            <Speedometer2 size={16} className="text-blue-500" />
                            <span> {t("profile.accountDashboard")} </span>
                        </Link>

                        {/* لينك إدارة الحجوزات */}
                        <Link 
                            href={`/doctor_management/${profile?.id}`}
                            onClick={() => setIsDropdownOpen(false)}
                            className={`hidden items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-medium transition ${
                                mode === "light" ? "hover:bg-gray-100" : "hover:bg-gray-800"
                            }`}
                        >
                            <BuildingGear size={16} className="text-blue-500" />
                            <span> {t("profile.clinicDashboard")} </span>
                        </Link>
                    </div>
                </div>
            )}
        </div>
    )}
</article>
                </article>

                <article className={`${profile?.currentPlan === "free" ? "hidden" : "flex"} items-center gap-2`}>
                    <a href={`https://wa.me/${profile?.doctorPhoneNumber}`} target="_blank" rel="noopener noreferrer" className={`p-3.5 rounded-full border text-[19px] border-blue-600 hover:bg-blue-600 hover:text-white transition`}> 
                        <Whatsapp /> 
                    </a> 
                    
                    <a 
                        href={`https://mail.google.com/mail/?view=cm&fs=1&to=${profile?.doctorEmail}`} 
                        target="_blank" 
                        rel="noopener noreferrer"
                        className={`p-3.5 rounded-full border text-[19px] border-blue-600 hover:bg-blue-600 hover:text-white transition`}
                    > 
                        <Envelope /> 
                    </a>

                    <a
                        href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(profile?.doctorAddress || '')}`}
                        target="_blank" 
                        rel="noopener noreferrer"
                        className={`p-3.5 rounded-full border text-[19px] border-blue-600 hover:bg-blue-600 hover:text-white transition`}
                    >
                        <GeoAltFill/>
                    </a>
                </article>
            </section>

            <section className='grid grid-cols-1 md:grid-cols-4 gap-3.5 items-start'>
                <article className={`col-span-1 md:col-span-4 p-3 rounded-2xl ${mode === "light" ? "bg-gray-300 text-black" : "bg-[#1e293b] text-white"} border-b-8 border-blue-600`}>
                    <h3 className="text-3xl font-bold text-blue-600 mb-2">{t("profile.about")}</h3>
                    {profile?.doctorBio ? <p className='leading-relaxed'>{profile?.doctorBio}</p> : ""}
                </article>

                <article className={`col-span-1 md:col-span-4 p-3 rounded-2xl ${mode === "light" ? "bg-gray-300 text-black" : "bg-[#1e293b] text-white"} border-b-8 border-blue-600`}>
                    <h3 className="text-3xl font-bold text-blue-600 mb-2">{t("profile.certificates")}</h3>
                    {profile?.doctorCertificates && profile.doctorCertificates.length > 0 ? (
                        <Certificate certificates={profile.doctorCertificates} />
                    ) : (
                        <h3 className='text-xl text-center text-blue-600 capitalize'>{t("profile.noCerticates")}</h3>
                    )}
                </article>

                <article className={`col-span-1 md:col-span-4 p-3 rounded-2xl ${mode === "light" ? "bg-gray-300 text-black" : "bg-[#1e293b] text-white"} border-b-8 border-blue-600`}>
                    <h3 className="text-3xl font-bold text-blue-600 mb-2">{t("profile.achievements")}</h3>
                    {profile?.doctorAchievements && profile.doctorAchievements.length > 0 ? (
                        <Achievments achievements={profile.doctorAchievements} />
                    ) : (
                        <h3 className='text-xl text-center text-blue-600 capitalize'>{t("profile.noAchievements")}</h3>
                    )}
                </article>

                <article className={` flex flex-col justify-center col-span-1 md:col-span-4 p-3 rounded-2xl ${mode === "light" ? "bg-gray-300 text-black" : "bg-[#1e293b] text-white"} border-b-8 border-blue-600`}>
                    <h3 className="text-3xl text-left font-bold text-blue-600 mb-2">{t("profile.feedbacks")}</h3>
                    {profile?.doctorFeedbacks && profile.doctorFeedbacks.length > 0 ? (
                        <Feedback feedbacks={profile.doctorFeedbacks} />
                    ) : (
                        <h3 className='text-xl text-center text-blue-600 capitalize'>{t("profile.noFeedbacks")}</h3>
                    )}
                    <div className="flex mt-2 justify-center">
                        <button
                            onClick={(e: React.MouseEvent) => {
                                e.preventDefault()
                                setOpenedFeedBack(true)
                            }}
                            className={`p-3 ${isAuthenticated ? "inline-block" : "hidden"} rounded-3xl bg-blue-600 text-white hover:bg-blue-800 transition cursor-pointer`}> 
                            {t("feedback.title")}
                        </button>
                    </div>
                    <AddFeedBack id={profile?.id} opened={openFeedBack} setOPened={setOpenedFeedBack} />
                </article>

                {/* <article className={` flex flex-col justify-center col-span-1 md:col-span-4 p-3 rounded-2xl ${mode === "light" ? "bg-gray-300 text-black" : "bg-[#1e293b] text-white"} border-b-8 border-blue-600`}>
                    <h3 className="text-3xl text-left font-bold text-blue-600 mb-2"> available appointments </h3>
                    <PatientAppointments/>
                </article> */}
            </section>

            <section className={`mt-3.5 ${mode === "light" ? "bg-gray-300 text-black" : "bg-[#1e293b] text-white"} p-3 md:px-20 lg:px-40 rounded-2xl border-b-8 border-blue-600`}>
                <h3 className="text-3xl font-bold text-blue-600 mb-4">{t("profile.posts")}</h3>
                {profile.doctorPosts && profile.doctorPosts.length > 0 ? (
                    <ProfilePost profile={profile} />
                ) : (
                    <h3 className='text-blue-600 capitalize text-center'>{t("profile.noPosts")}</h3>
                )}
            </section>

            <article className={`fixed ${activeAlert ? "block" : "hidden"} ${mode === "light" ? "bg-gray-300 text-black" : "bg-[#1e293b] text-white"} left-1/2 top-1/2 rounded-3xl z-50 -translate-x-1/2 -translate-y-1/2 p-4 text-xl text-red-600 shadow-lg`}> 
                <h3>{t("profile.alert")}</h3>
            </article>
        </main>
    )
}