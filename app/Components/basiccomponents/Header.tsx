/* eslint-disable react-hooks/set-state-in-effect */
"use client"
import Link from 'next/link'
import { useEffect, useState, useRef } from 'react'
import { Icon, MoonFill, BrightnessHighFill, Search, Plus, ChevronDown, BoxArrowRight, PersonFill, Globe2, BookHalf } from 'react-bootstrap-icons'
import { useOpenAddClinicContext, useOpenSearchDoctorsContext, useThemeContext } from '../assets/contexts'
import { useTranslation } from 'react-i18next'
import "../../reacti18"
import logo from "../../../public/images/Gemini_Generated_Image_d2y7e3d2y7e3d2y7.png"
import clinicImage from "../../../public/images/images (9).png"
import Image from 'next/image'
import { motion } from 'motion/react'
import { supabase } from '../assets/supabase-client'
import { Session } from '@supabase/supabase-js'
import { ClinicType, ProfileType } from '../assets/assets'
import subImg from "../../../public/images/doc-removebg-preview.png"
import NotificationBell from './NotificationBell'

export default function Header() {
    const [active, setActive] = useState(false)
    const [ModeIcon, setModeIcon] = useState<Icon>(MoonFill)
    const { mode, setMode } = useThemeContext()
    const { t, i18n } = useTranslation()

    const [session, setSession] = useState<Session | null>(null)
    const [user, setUser] = useState<ProfileType | null>(null)
    const [doctorClinics, setDoctorClinics] = useState<ClinicType[]>([])
    const [menuOpen, setMenuOpen] = useState(false)

    const menuRef = useRef<HTMLDivElement>(null)
    const { setOpenSearchDoctors } = useOpenSearchDoctorsContext()
    const { setOpenAddClinic } = useOpenAddClinicContext()

    const isAr = i18n.language?.startsWith('ar')
    const isLight = mode === "light"
    const textTone = isLight ? "text-slate-900" : "text-slate-100"
    const currentUserId = session?.user?.id ?? user?.id ?? null
    const followingHref = currentUserId ? `/follows/${currentUserId}` : "/login"
    const profileHref = user?.id
        ? (user.doctorType === "dentist" ? `/doctors/${user.id}` : `/visitors/${user.id}`)
        : "/login"

    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
                setMenuOpen(false)
            }
        }
        document.addEventListener("mousedown", handleClickOutside)
        return () => document.removeEventListener("mousedown", handleClickOutside)
    }, [])

    const fetchUserData = async () => {
        const { data: authUser, error: authError } = await supabase.auth.getUser()
        const userId = authUser?.user?.id

        if (authError || !userId) {
            setUser(null)
            setDoctorClinics([])
            return
        }

        const { data, error } = await supabase
            .from("users")
            .select("*")
            .eq("id", userId)
            .maybeSingle()

        if (error || !data) {
            setUser(null)
            return
        }

        setUser(data)

        if (data.doctorType === "dentist") {
            const { data: clinics, error: clinicError } = await supabase
                .from("clinics")
                .select("*")
                .eq("clinic_owner", data.id)

            if (!clinicError && clinics) {
                setDoctorClinics(clinics)
            }
        } else {
            setDoctorClinics([])
        }
    }

    useEffect(() => {
        fetchUserData()

        const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, currentSession) => {
            setSession(currentSession)
            if (currentSession?.user) {
                fetchUserData()
            } else {
                setUser(null)
                setDoctorClinics([])
            }
        })

        return () => subscription.unsubscribe()
    }, [])

    useEffect(() => {
        const handleScroll = () => setActive(window.scrollY > 30)
        window.addEventListener("scroll", handleScroll)
        return () => window.removeEventListener("scroll", handleScroll)
    }, [])

    useEffect(() => {
        const currentMode = localStorage.getItem("mode")
        if (currentMode === "dark") {
            setMode("dark")
            setModeIcon(BrightnessHighFill)
            document.body.classList.add("dark-mode")
            document.body.classList.remove("light-mode")
        } else {
            setMode("light")
            setModeIcon(MoonFill)
            document.body.classList.add("light-mode")
            document.body.classList.remove("dark-mode")
        }
    }, [setMode])

    useEffect(() => {
        document.documentElement.dir = isAr ? 'rtl' : 'ltr'
        document.documentElement.lang = i18n.language
    }, [i18n.language, isAr])

    const handleMode = () => {
        if (isLight) {
            setMode("dark")
            setModeIcon(BrightnessHighFill)
            localStorage.setItem("mode", "dark")
            document.body.classList.add("dark-mode")
            document.body.classList.remove("light-mode")
        } else {
            setMode("light")
            setModeIcon(MoonFill)
            localStorage.setItem("mode", "light")
            document.body.classList.add("light-mode")
            document.body.classList.remove("dark-mode")
        }
    }

    const handleSignOut = async () => {
        setMenuOpen(false)
        await supabase.auth.signOut()
    }

    return (
        <motion.header
            className={`hidden md:flex items-center justify-between h-16 px-6 lg:px-10 fixed top-0 left-0 w-full z-40 transition-all duration-200 border-b ${textTone} ${
                active
                    ? (isLight
                        ? "bg-white/85 backdrop-blur-md border-slate-200/80 shadow-sm"
                        : "bg-[#0f172a]/85 backdrop-blur-md border-slate-800/80 shadow-sm")
                    : "bg-transparent border-transparent"
            }`}
            initial={{ y: -40, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ duration: 0.35 }}
        >
            {/* يسار: اللوجو + 3 لينكات فقط */}
            <div className="flex items-center gap-7">
                <Link href="/" className="flex items-center gap-2.5 shrink-0">
                    <Image
                        src={logo}
                        alt="VeneraUp logo"
                        width={40}
                        height={40}
                        className="w-20 h-10 rounded-full object-cover border border-blue-500/40"
                    />
                    <span className="font-bold text-base tracking-tight">VeneraUp</span>
                </Link>

                <nav>
                    <ul className="flex items-center gap-5 text-[15px] font-medium">
                        <li>
                            <Link href="/" className="hover:text-blue-500 transition">
                                {t("navbar.home")}
                            </Link>
                        </li>
                        <li>
                            <Link href="/feed" className="hover:text-blue-500 transition">
                                {t("navbar.community")}
                            </Link>
                        </li>
                        <li>
                            <Link href={followingHref} className="hover:text-blue-500 transition">
                                {t("follows.following")}
                            </Link>
                        </li>
                    </ul>
                </nav>
            </div>

            {/* يمين: بحث + جرس + منيو حساب مجمّعة */}
            <div className="flex items-center gap-2.5" ref={menuRef}>
                <button
                    type="button"
                    onClick={() => setOpenSearchDoctors(true)}
                    aria-label="Search"
                    className={`p-2 rounded-full transition cursor-pointer ${
                        isLight ? "hover:bg-slate-100" : "hover:bg-slate-800"
                    }`}
                >
                    <Search size={18} />
                </button>

                {currentUserId && (
                    <div className={`p-1.5 rounded-full transition ${isLight ? "hover:bg-slate-100" : "hover:bg-slate-800"}`}>
                        <NotificationBell userId={currentUserId} size={19} />
                    </div>
                )}

                {currentUserId ? (
                    <div className="relative">
                        <button
                            type="button"
                            onClick={() => setMenuOpen((prev) => !prev)}
                            className={`flex items-center gap-2 pl-1.5 pr-2.5 py-1 rounded-full border transition cursor-pointer ${
                                isLight
                                    ? "bg-white border-slate-200 hover:border-blue-500/60"
                                    : "bg-[#102034] border-slate-700 hover:border-blue-500/60"
                            }`}
                        >
                            <Image
                                src={user?.doctorImage || subImg}
                                alt="profile"
                                width={32}
                                height={32}
                                className="w-8 h-8 rounded-full object-cover object-top border border-blue-500"
                            />
                            <ChevronDown size={13} className={`transition-transform ${menuOpen ? "rotate-180" : ""}`} />
                        </button>

                        {menuOpen && (
                            <div
                                className={`absolute end-0 mt-2 w-64 rounded-2xl border shadow-2xl p-2 z-50 backdrop-blur-md ${
                                    isLight
                                        ? "bg-white/95 border-slate-200 text-slate-900"
                                        : "bg-[#0f172a]/95 border-slate-700 text-slate-100"
                                }`}
                            >
                                <Link
                                    href={profileHref}
                                    onClick={() => setMenuOpen(false)}
                                    className={`flex items-center gap-2.5 px-3 py-2 rounded-xl text-sm font-medium transition ${
                                        isLight ? "hover:bg-slate-100" : "hover:bg-slate-800"
                                    }`}
                                >
                                    <PersonFill size={16} className="text-blue-500" />
                                    <span className="truncate">{user?.doctorName || t("navbar.profile") || "Profile"}</span>
                                </Link>

                                <Link
                                    href="/pricing"
                                    onClick={() => setMenuOpen(false)}
                                    className={`flex items-center gap-2.5 px-3 py-2 rounded-xl text-sm font-medium transition ${
                                        isLight ? "hover:bg-slate-100" : "hover:bg-slate-800"
                                    }`}
                                >
                                    <span>{t("navbar.pricing")}</span>
                                </Link>

                                <Link
                                    href="/references"
                                    onClick={() => setMenuOpen(false)}
                                    className={`flex items-center gap-2.5 px-3 py-2 rounded-xl text-sm font-medium transition ${
                                        isLight ? "hover:bg-slate-100" : "hover:bg-slate-800"
                                    }`}
                                >
                                    <BookHalf size={15} className="text-blue-500" />
                                    <span>{t("navbar.references", { defaultValue: isAr ? "المصادر" : "References" })}</span>
                                </Link>

                                {user?.doctorType === "dentist" && (
                                    <div className="my-1.5 pt-1.5 border-t border-slate-500/20">
                                        <div className="px-3 pb-1 text-[11px] font-semibold opacity-60">
                                            {t("navbar.my_clinics")}
                                        </div>

                                        {doctorClinics.map((clinic) => (
                                            <Link
                                                key={clinic.id}
                                                href={`/clinics/${clinic.id}`}
                                                onClick={() => setMenuOpen(false)}
                                                className={`flex items-center gap-2.5 px-3 py-1.5 rounded-xl text-sm transition ${
                                                    isLight ? "hover:bg-slate-100" : "hover:bg-slate-800"
                                                }`}
                                            >
                                                <Image
                                                    src={clinic.clinic_image || clinicImage}
                                                    alt="clinic"
                                                    width={24}
                                                    height={24}
                                                    className="w-6 h-6 rounded-full object-cover"
                                                />
                                                <span className="truncate">{clinic.clinic_name}</span>
                                            </Link>
                                        ))}

                                        <button
                                            type="button"
                                            onClick={() => {
                                                setMenuOpen(false)
                                                setOpenAddClinic(true)
                                            }}
                                            className="w-full flex items-center gap-2 px-3 py-2 rounded-xl text-sm font-semibold text-blue-500 hover:bg-blue-500/10 transition cursor-pointer"
                                        >
                                            <Plus size={16} />
                                            <span>{t("navbar.add_clinic")}</span>
                                        </button>
                                    </div>
                                )}

                                <div className="my-1.5 pt-1.5 border-t border-slate-500/20 flex items-center justify-between px-2 gap-1.5">
                                    <button
                                        type="button"
                                        onClick={handleMode}
                                        className={`flex-1 flex items-center justify-center gap-1.5 py-2 rounded-xl text-xs font-semibold transition cursor-pointer ${
                                            isLight ? "bg-slate-100 hover:bg-slate-200" : "bg-slate-800 hover:bg-slate-700"
                                        }`}
                                    >
                                        <ModeIcon size={14} />
                                        <span>{isLight ? "Dark" : "Light"}</span>
                                    </button>

                                    <button
                                        type="button"
                                        onClick={() => {
                                            i18n.changeLanguage(isAr ? "en" : "ar")
                                            setMenuOpen(false)
                                        }}
                                        className={`flex-1 flex items-center justify-center gap-1.5 py-2 rounded-xl text-xs font-semibold transition cursor-pointer ${
                                            isLight ? "bg-slate-100 hover:bg-slate-200" : "bg-slate-800 hover:bg-slate-700"
                                        }`}
                                    >
                                        <Globe2 size={14} />
                                        <span>{isAr ? "EN" : "العربية"}</span>
                                    </button>
                                </div>

                                <button
                                    type="button"
                                    onClick={handleSignOut}
                                    className="w-full flex items-center gap-2 px-3 py-2 rounded-xl text-sm font-medium text-red-500 hover:bg-red-500/10 transition cursor-pointer"
                                >
                                    <BoxArrowRight size={16} />
                                    <span>{t("navbar.logout") || "Logout"}</span>
                                </button>
                            </div>
                        )}
                    </div>
                ) : (
                    <Link
                        href="/login"
                        className="px-4 py-1.5 rounded-full text-sm font-semibold bg-blue-600 hover:bg-blue-700 text-white transition"
                    >
                        {t("navbar.login")}
                    </Link>
                )}
            </div>
        </motion.header>
    )
}