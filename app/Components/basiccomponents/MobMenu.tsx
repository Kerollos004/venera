/* eslint-disable react-hooks/set-state-in-effect */
"use client"
import React, { useState, useEffect } from 'react'
import { HouseFill, PeopleFill, PersonFill, PlusLg, List } from 'react-bootstrap-icons'
import { useOpenOverlayContext, useThemeContext } from '../assets/contexts'
import Link from 'next/link'
import { supabase } from '../assets/supabase-client'
import { Session } from '@supabase/supabase-js'
import { ProfileType } from '../assets/assets'
import Image from 'next/image'
import subImg from "../../../public/images/doc-removebg-preview.png"
import MobMenuOverlay from './MobMenuOverlay'
import { useTranslation } from 'react-i18next'
import "../../reacti18"

export default function MobMenu() {
    const [session, setSession] = useState<Session | null>(null)
    const [user, setUser] = useState<ProfileType | null>(null)
    const [isDoctor, setIsDoctor] = useState<boolean>(false)
    const { setOpenOverlay } = useOpenOverlayContext()
    const { t } = useTranslation()
    
    const { mode } = useThemeContext()

    const getSession = async () => {
        const { data } = await supabase.auth.getSession()
        setSession(data?.session)
    }

    const fetchUserData = async () => {
        const { data: authUser, error: authError } = await supabase.auth.getUser()
        const userId = authUser?.user?.id
        
        if (authError || !userId) {
            setUser(null)
            setIsDoctor(false)
            return
        }
        
        const { data, error } = await supabase
            .from("users")
            .select("*")
            .eq("id", userId)
            .maybeSingle()

        if (!error && data) {
            setUser(data)
            // التحقق هل هو دكتور فعلاً
            setIsDoctor(data.doctorType === "dentist")
        } else {
            setUser(null)
            setIsDoctor(false)
        }
    }

    useEffect(() => {
        getSession()
        fetchUserData()
    }, [])

    useEffect(() => {
        const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, currentSession) => {
            setSession(currentSession)
            if (currentSession?.user) {
                fetchUserData()
            } else {
                setUser(null)
                setIsDoctor(false)
            }
        })
        return () => subscription.unsubscribe()
    }, [])

    // رابط داشبورد الدكتور خاص بالدكاترة المسجلين فقط
    const doctorDashboardLink = session?.user && user?.id && isDoctor
        ? `/doctor_dashboard/${user.id}`
        : null;

    return (
        <>
            {/* Bottom Mobile Navigation Bar */}
            <article className={` ${mode === "light" ? "bg-gray-200 text-black" : "text-white bg-[#06142a]"} fixed bottom-0 z-30 left-1/2 items-center w-full -translate-x-1/2 flex justify-around gap-1 px-2 py-2 md:hidden rounded-t-3xl shadow-2xl border-t border-blue-600/30`}>
                
                {/* 1. Home */}
                <Link href={"/"} className='flex flex-col items-center justify-center p-1 text-xs font-semibold gap-0.5 hover:text-blue-600 transition'>
                    <HouseFill size={20} />
                    <span>{t("navbar.home")}</span>
                </Link>

                {/* 2. Community */}
                <Link href={"/feed"} className='flex flex-col items-center justify-center p-1 text-xs font-semibold gap-0.5 hover:text-blue-600 transition'>
                    <PeopleFill size={20} />
                    <span>{t("navbar.community")}</span>
                </Link>

                {/* 3. Center Plus Button (يظهر حصرياً للدكاترة فقط، ويختفي للزوار أو المستخدمين العاديين) */}
                {isDoctor && doctorDashboardLink && (
                    <Link 
                        href={doctorDashboardLink} 
                        className={`flex flex-col items-center justify-center p-2.5 bg-blue-600 text-white rounded-full shadow-lg -mt-5 border-4 border-[#06142a] hover:bg-blue-700 transition`}
                    >
                        <PlusLg size={22} />
                    </Link>
                )}

                {/* 4. Profile / Person Icon */}
                {session?.user && user?.id ? (
                    <Link href={isDoctor ? `/doctors/${user.id}` : `/visitors/${user.id}`} className='flex flex-col items-center justify-center p-1 text-xs font-semibold gap-0.5 hover:text-blue-600 transition'>
                        <Image
                            src={user?.doctorImage ? user.doctorImage : subImg}
                            alt='img'
                            width={22}
                            height={22}
                            className='w-5 h-5 object-cover border border-blue-600 rounded-full cursor-pointer'
                        />
                        <span>{t("navbar.profile") || "الملف"}</span>
                    </Link>
                ) : (
                    <Link href={"/login"} className='flex flex-col items-center justify-center p-1 text-xs font-semibold gap-0.5 hover:text-blue-600 transition'>
                        <PersonFill size={20} />
                        <span>{t("navbar.login")}</span>
                    </Link>
                )}

                {/* 5. Menu List Button */}
                <button 
                    onClick={() => setOpenOverlay(true)}
                    className='flex flex-col items-center justify-center p-1 text-xs font-semibold gap-0.5 focus:outline-none cursor-pointer hover:text-blue-600 transition'
                >
                    <List size={22} />
                    <span>{t("mob_menu.title") || "القائمة"}</span>
                </button>
            </article>

            <MobMenuOverlay userId={user?.id} />
        </>
    )
}