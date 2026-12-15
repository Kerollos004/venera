"use client"
import React, { useEffect, useState } from 'react'
import { useThemeContext } from '../assets/contexts'
import { BuildingGear, CalendarEventFill, PlusCircleFill,  XCircleFill ,PeopleFill, MoonFill, SunFill, Globe, PersonBadge } from 'react-bootstrap-icons'
import { useTranslation } from 'react-i18next'
import Link from 'next/link'
import Image from 'next/image'
import { supabase } from '../assets/supabase-client'
import subImg from "../../../public/images/doc-removebg-preview.png"
import { ProfileType } from '../assets/assets'

export type SideMenuTab =
    | 'booked_appointments'
    | 'my_appointments'
    | 'appointments'
    | 'add_appointment'
    | 'patients'

export interface SideMenuProps {
    activeTab: SideMenuTab
    setActiveTab: React.Dispatch<React.SetStateAction<SideMenuTab>>
}

export default function SideMenu({ activeTab, setActiveTab }: SideMenuProps) {
    const { mode, setMode } = useThemeContext()
    const { t, i18n } = useTranslation()
    const [profile, setProfile] = useState<ProfileType | null>(null)
    const [activeSideMenu , setActiveSideMenu] = useState<boolean>(false)

    useEffect(() => {
        const fetchCurrentDoctor = async () => {
            const { data: { session } } = await supabase.auth.getSession()
            if (session?.user) {
                const { data } = await supabase
                    .from('users')
                    .select('*')
                    .eq('id', session.user.id)
                    .single()
                if (data) setProfile(data)
            }
        }
        fetchCurrentDoctor()
    }, [])

    const toggleLanguage = () => {
        const newLang = i18n.language === 'ar' ? 'en' : 'ar';
        i18n.changeLanguage(newLang);
        localStorage.setItem("i18nextLng", newLang);
    }

    const handleMode = () => {
        if (mode === "light") {
            setMode("dark")
            localStorage.setItem("mode", "dark")
            document.body.classList.add("dark-mode")
            document.body.classList.remove("light-mode")
        } else {
            setMode("light")
            localStorage.setItem("mode", 'light')
            document.body.classList.add("light-mode")
            document.body.classList.remove("dark-mode")
        }
    }

    useEffect(() => {
        const currentMode = localStorage.getItem("mode")
        if (currentMode === "light") {
            setMode("light")
        } else {
            setMode("dark")
        }
    } , [])

    const getNavItemClass = (tab: SideMenuTab) => {
        const isActive = activeTab === tab
        if (isActive) {
            return "bg-blue-600 text-white"
        }
        return mode === "light" ? "hover:bg-gray-300" : "hover:bg-gray-900"
    }

    const getIconClass = (tab: SideMenuTab) => {
        return activeTab === tab ? "text-white" : "text-blue-500"
    }

    return (
        <aside className={`fixed top-0 md:left-0 ${activeSideMenu?"left-0":"-left-[200%]"}  p-5 min-h-screen  md:w-[300px]  w-full flex flex-col justify-between border-r-2 border-blue-600 z-60 ${
            mode === "light" ? "bg-gray-300 text-black" : "text-white bg-[#1e293b]"
        }   [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden`}>
            
            <div className="space-y-6">
            <XCircleFill  onClick={()=>{setActiveSideMenu(false)}} className='text-2xl  md:hidden hover:text-red-600 ' />
                {/* صندوق بيانات صاحب الأكونت وزرار الرجوع لبروفايله */}
                <div className={`p-3 rounded-2xl border flex items-center justify-between gap-2 ${
                    mode === "light" ? "bg-white border-gray-300" : "bg-[#102034] border-gray-700"
                }`}>
                    <div className="flex items-center gap-2.5 overflow-hidden">
                        <Image
                            src={profile?.doctorImage || subImg}
                            alt={profile?.doctorName || "Doctor"}
                            width={40}
                            height={40}
                            className="rounded-full w-10 h-10 object-cover border border-blue-500 shrink-0"
                        />
                        <div className="overflow-hidden">
                            <h4 className="text-sm font-bold truncate">{profile?.doctorName}</h4>
                        </div>
                    </div>

                    {/* زرار الرجوع للأكونت */}
                    {profile?.id && (
                        <Link 
                            href={`/doctors/${profile.id}`} 
                            title={t("sideMenu.backToProfile")}
                            className="p-2 rounded-xl bg-blue-600 text-white hover:bg-blue-700 transition shrink-0"
                        >
                            <PersonBadge size={16} />
                        </Link>
                    )}
                </div>

                <nav className="space-y-2.5">
                    <div 
                        onClick={() => setActiveTab('booked_appointments')}
                        className={`flex items-center gap-3.5 px-4 py-3 rounded-2xl font-medium cursor-pointer transition ${getNavItemClass('booked_appointments')}`}
                    >
                        <BuildingGear size={20} className={getIconClass('booked_appointments')} />
                        <span>{t("sideMenu.bookedAppointments")}</span>
                    </div>

                    <div 
                        onClick={() => setActiveTab('my_appointments')}
                        className={`flex items-center gap-3.5 px-4 py-3 rounded-2xl font-medium cursor-pointer transition ${getNavItemClass('my_appointments')}`}
                    >
                        <CalendarEventFill size={20} className={getIconClass('my_appointments')} />
                        <span>{t("sideMenu.myAppointments")}</span>
                    </div>


                    <div 
                        onClick={() => setActiveTab('add_appointment')}
                        className={`flex items-center gap-3.5 px-4 py-3 rounded-2xl font-medium cursor-pointer transition ${getNavItemClass('add_appointment')}`}
                    >
                        <PlusCircleFill size={20} className={getIconClass('add_appointment')} />
                        <span>{t("sideMenu.addAppointment")}</span>
                    </div>

                    <div 
                        onClick={() => setActiveTab('patients')}
                        className={`flex items-center gap-3.5 px-4 py-3 rounded-2xl font-medium cursor-pointer transition ${getNavItemClass('patients')}`}
                    >
                        <PeopleFill size={20} className={getIconClass('patients')} />
                        <span>{t("sideMenu.patients")}</span>
                    </div>
                </nav>
            </div>

            {/* الأزرار السفلية */}
            <div className="pt-4 border-t border-blue-600/30 space-y-2">
                <div 
                    onClick={handleMode}
                    className={`flex items-center gap-3.5 px-4 py-3 rounded-2xl font-medium cursor-pointer transition ${
                        mode === "light" ? "hover:bg-gray-300" : "hover:bg-gray-900"
                    }`}
                >
                    {mode === "light" ? <MoonFill size={20} className="text-blue-500" /> : <SunFill size={20} className="text-blue-500" />}
                    <span>{mode === "light" ? t("sideMenu.darkMode") : t("sideMenu.lightMode")}</span>
                </div>

                <div 
                    onClick={toggleLanguage}
                    className={`flex items-center gap-3.5 px-4 py-3 rounded-2xl font-medium cursor-pointer transition ${
                        mode === "light" ? "hover:bg-gray-300" : "hover:bg-gray-900"
                    }`}
                >
                    <Globe size={20} className="text-blue-500" />
                    <span>{i18n.language === 'ar' ? t("sideMenu.english") : t("sideMenu.arabic")}</span>
                </div>
            </div>
        </aside>
    )
}