// /* eslint-disable react-hooks/set-state-in-effect */
// "use client"
// import Link from 'next/link'
// import { useEffect, useState, useRef } from 'react'
// import { Icon, MoonFill, BrightnessHighFill, Search, Plus, ChevronDown } from 'react-bootstrap-icons'
// import { useOpenAddClinicContext, useOpenSearchDoctorsContext, useThemeContext } from '../assets/contexts'
// import { useTranslation } from 'react-i18next';
// import "../../reacti18"
// import logo from "../../../public/images/Gemini_Generated_Image_d2y7e3d2y7e3d2y7.png"
// import clinicImage from "../../../public/images/images (9).png"
// import Image from 'next/image'
// import { motion } from 'motion/react'
// import { supabase } from '../assets/supabase-client'
// import { Session } from '@supabase/supabase-js'
// import { ClinicType, ProfileType } from '../assets/assets'
// import subImg from "../../../public/images/doc-removebg-preview.png"

// export default function Header() {
//     const [active, setActive] = useState<boolean>(false)
//     const [activeMenu, setActiveMenu] = useState<boolean>(false)
//     const [activeIcon, setActiveIcon] = useState<boolean>(false)
//     const [ModeIcon, setModeIcon] = useState<Icon>(MoonFill)
//     const { mode, setMode } = useThemeContext()
//     const [opened, setOpened] = useState<boolean>(false)
//     const { t, i18n } = useTranslation();
//     const [session, setSession] = useState<Session | null>(null)
//     const [user, setUser] = useState<ProfileType | null>(null)
//     const [doctorClinics, setDoctorClinics] = useState<ClinicType[]>([])
//     const [isDropdownOpen, setIsDropdownOpen] = useState(false)
//     const dropdownRef = useRef<HTMLDivElement>(null)

//     const { setOpenSearchDoctors } = useOpenSearchDoctorsContext()
//     const { setOpenAddClinic } = useOpenAddClinicContext()

//     const isAr = i18n.language === 'ar'
//     const textTone = mode === "light" ? "text-black" : "text-white"

//     useEffect(() => {
//         const handleClickOutside = (event: MouseEvent) => {
//             if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
//                 setIsDropdownOpen(false)
//             }
//         }
//         document.addEventListener("mousedown", handleClickOutside)
//         return () => document.removeEventListener("mousedown", handleClickOutside)
//     }, [])

//     const fetchUserData = async () => {
//         const { data: authUser, error: authError } = await supabase.auth.getUser()
//         const userId = authUser?.user?.id

//         if (authError || !userId) {
//             setUser(null)
//             return
//         }

//         const { data, error } = await supabase
//             .from("users")
//             .select("*")
//             .eq("id", userId)
//             .maybeSingle()

//         if (error) {
//             console.log("error in getting user data", error.message)
//             setUser(null)
//             return
//         }

//         if (data) {
//             setUser(data)

//             const { data: clinics, error: clinicError } = await supabase
//                 .from("clinics")
//                 .select("*")
//                 .eq("clinic_owner", data.id)

//             if (!clinicError && clinics) {
//                 setDoctorClinics(clinics)
//             }
//         } else {
//             setUser(null)
//         }
//     }

//     useEffect(() => {
//         const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, currentSession) => {
//             setSession(currentSession)
//             if (currentSession?.user) {
//                 fetchUserData()
//             } else {
//                 setUser(null)
//                 setDoctorClinics([])
//             }
//         })

//         return () => {
//             subscription.unsubscribe()
//         }
//     }, [])

//     useEffect(() => {
//         const handleScroll = () => {
//             setActive(window.scrollY > 50)
//         }
//         window.addEventListener("scroll", handleScroll)
//         return () => {
//             window.removeEventListener("scroll", handleScroll)
//         }
//     }, [])

//     const handleMode = () => {
//         if (mode === "light") {
//             setMode("dark")
//             setModeIcon(BrightnessHighFill)
//             localStorage.setItem("mode", "dark")
//             document.body.classList.add("dark-mode")
//             document.body.classList.remove("light-mode")
//         } else {
//             setMode("light")
//             setModeIcon(MoonFill)
//             localStorage.setItem("mode", 'light')
//             document.body.classList.add("light-mode")
//             document.body.classList.remove("dark-mode")
//         }
//     }

//     useEffect(() => {
//         const currentMode = localStorage.getItem("mode")
//         if (currentMode === "dark") {
//             setMode("dark")
//             setModeIcon(BrightnessHighFill)
//             document.body.classList.add("dark-mode")
//             document.body.classList.remove("light-mode")
//         } else {
//             setMode("light")
//             setModeIcon(MoonFill)
//             document.body.classList.add("light-mode")
//             document.body.classList.remove("dark-mode")
//         }
//     }, [setMode])

//     const toggleLanguage = (lng: string) => {
//         setOpened(false)
//         i18n.changeLanguage(lng);
//     };

//     useEffect(() => {
//         document.documentElement.dir = isAr ? 'rtl' : 'ltr';
//         document.documentElement.lang = i18n.language;
//     }, [i18n.language, isAr]);

//     return (
//         <motion.header
//             className={`w-full hidden md:flex items-center justify-between h-18 px-3.5 md:px-10 fixed top-0 left-0 z-40 transition-all duration-300
//             ${textTone}
//             ${active
//                 ? (mode === "light" ? "bg-white/70 backdrop-blur-md" : "bg-[rgba(29,35,52,0.7)] backdrop-blur-md")
//                 : "bg-transparent"
//             }`}
//             initial={{ y: -200, opacity: 0 }}
//             animate={{ opacity: 1, y: 0 }}
//             transition={{ duration: 1 }}
//             viewport={{ once: true }}
//         >
//             <Image
//                 src={logo}
//                 alt='logo'
//                 width={100}
//                 height={100}
//                 className='rounded-full'
//             />
//             <nav>
//                 <ul className={`${activeMenu ? "active" : ""} ${mode === "light" ? "" : "dark-mode"} flex items-center gap-4`}>
//                     <li>
//                         <Link onClick={() => { setActiveMenu(false); setActiveIcon(false); }} className={`capitalize hover:text-blue-600 text-[18px] ${textTone}`} href={"/"}> {t("navbar.home")} </Link>
//                     </li>
//                     <li>
//                         <Link onClick={() => { setActiveMenu(false); setActiveIcon(false); }} className={`capitalize hover:text-blue-600 text-[18px] ${textTone}`} href={"/feed"}> {t("navbar.community")} </Link>
//                     </li>
//                     <li>
//                         <Link onClick={() => { setActiveMenu(false); setActiveIcon(false); }} className={`capitalize hover:text-blue-600 text-[18px] ${textTone}`} href={"/pricing"}> {t("navbar.pricing")} </Link>
//                     </li>
//                     <li>
//                         {
//                             session?.user && user?.id ? (
//                                 <Link href={user?.doctorType === "dentist" ? `/doctors/${user.id}` : `/visitors/${user.id}`}>
//                                     <Image
//                                         src={user?.doctorImage ? user.doctorImage : subImg}
//                                         alt='profile'
//                                         width={100}
//                                         height={100}
//                                         loading='lazy'
//                                         className='w-15 h-15 border-2 border-blue-600 rounded-full cursor-pointer object-cover object-top shrink-0'
//                                     />
//                                 </Link>
//                             ) : (
//                                 <Link href={"/login"} className='px-5 py-2 rounded-3xl text-xl bg-blue-600 hover:bg-blue-800 text-white'>
//                                     {t("navbar.login")}
//                                 </Link>
//                             )
//                         }
//                     </li>
//                 </ul>
//             </nav>

//             <ul className='flex items-center gap-2.5'>
//                 {/* قائمة اختيار اللغة */}
//                 <li>
//                     <div className='relative'>
//                         <div
//                             onClick={() => { setOpened(!opened) }}
//                             className={`flex items-center gap-2.5 py-2 px-3 text-[18px] rounded-3xl border border-blue-600 cursor-pointer ${
//                                 mode === "light" ? "bg-white text-black" : "bg-[#102034] text-white"
//                             }`}
//                         >
//                             <span> {i18n.language} </span>
//                             <ChevronDown className={`${opened ? 'rotate-360' : 'rotate-180'} transition-transform`} />
//                         </div>
//                         <div className={`absolute top-full w-28 mt-1.5 rounded-3xl flex flex-col -start-4 p-2 border border-blue-600 transition-all duration-200 ${
//                             mode === "light" ? "bg-white text-black" : "bg-[#102034] text-white"
//                         } ${
//                             opened ? "opacity-100 pointer-events-auto scale-100" : "opacity-0 pointer-events-none scale-95"
//                         }`}>
//                             <button onClick={() => toggleLanguage("en")} className={`w-full p-2 rounded-2xl mb-1.5 hover:bg-blue-600 hover:text-white cursor-pointer ${textTone}`}>en</button>
//                             <button onClick={() => toggleLanguage("ar")} className={`w-full p-2 rounded-2xl mb-1.5 hover:bg-blue-600 hover:text-white cursor-pointer ${textTone}`}>ar</button>
//                         </div>
//                     </div>
//                 </li>

//                 {/* زر إضافة عيادة أو قائمة عياداتي - يظهر حصرياً للدكاترة فقط */}
//                 {user?.doctorType === "dentist" && (
//                     <li>
//                         {doctorClinics.length > 0 ? (
//                             <div className="relative" ref={dropdownRef}>
//                                 <button
//                                     onClick={() => setIsDropdownOpen(!isDropdownOpen)}
//                                     className={`flex justify-center items-center gap-2 px-4 py-2.5 rounded-3xl border border-blue-600 font-medium text-sm transition-all shadow-md cursor-pointer ${
//                                         mode === "light" ? "bg-white text-black hover:bg-gray-100" : "bg-[#102034] text-white hover:bg-slate-800"
//                                     }`}
//                                 >
//                                     <span>{t("navbar.my_clinics")} </span>
//                                     <ChevronDown className={`transition-transform duration-200 ${isDropdownOpen ? 'rotate-180' : ''}`} />
//                                 </button>

//                                 <div className={`absolute end-0 mt-2 w-60 rounded-2xl shadow-2xl border p-2 z-50 backdrop-blur-md transition-all duration-200 ease-out ${
//                                     isAr ? "origin-top-left" : "origin-top-right"
//                                 } ${
//                                     isDropdownOpen
//                                         ? "opacity-100 scale-100 pointer-events-auto"
//                                         : "opacity-0 scale-95 pointer-events-none"
//                                 } ${
//                                     mode === "light" ? "bg-white/95 border-gray-200 text-black" : "bg-[#1e293b]/95 border-slate-700 text-white"
//                                 }`}>
//                                     <div className="flex flex-col gap-1.5 max-h-60 overflow-y-auto">
//                                         {doctorClinics.map(clinic => (
//                                             <Link
//                                                 key={clinic.id}
//                                                 href={`/clinics/${clinic.id}`}
//                                                 onClick={() => setIsDropdownOpen(false)}
//                                                 className={`flex items-center gap-3 p-2 rounded-xl transition-colors ${textTone} ${
//                                                     mode === "light" ? "hover:bg-gray-100" : "hover:bg-slate-700/50"
//                                                 }`}
//                                             >
//                                                 <Image
//                                                     alt="clinic"
//                                                     width={40}
//                                                     height={40}
//                                                     loading='lazy'
//                                                     className='w-10 h-10 rounded-full object-cover border border-blue-500/30'
//                                                     src={clinic?.clinic_image ? clinic?.clinic_image : clinicImage}
//                                                 />
//                                                 <h3 className='text-sm font-semibold truncate'> {clinic?.clinic_name} </h3>
//                                             </Link>
//                                         ))}
//                                     </div>

//                                     <button
//                                         onClick={() => {
//                                             setIsDropdownOpen(false)
//                                             setOpenAddClinic(true)
//                                         }}
//                                         className={`w-full mt-2 pt-2 border-t border-gray-500/20 flex items-center justify-center gap-1 text-sm font-bold hover:text-blue-500 py-1 cursor-pointer ${textTone}`}
//                                     >
//                                         {t("navbar.add_clinic")} <Plus />
//                                     </button>
//                                 </div>
//                             </div>
//                         ) : (
//                             <button
//                                 onClick={() => setOpenAddClinic(true)}
//                                 className={`flex justify-center items-center gap-1 px-4 py-2.5 rounded-3xl border border-blue-600 cursor-pointer ${
//                                     mode === "light" ? "bg-white text-black hover:bg-gray-100" : "bg-[#102034] text-white hover:bg-slate-800"
//                                 }`}
//                             >
//                                 {t("navbar.add_clinic")} <Plus />
//                             </button>
//                         )}
//                     </li>
//                 )}

//                 {/* زر تغيير الثيم */}
//                 <li>
//                     <button type="button" onClick={handleMode} className={`cursor-pointer hover:text-blue-600 text-2xl flex items-center ${textTone}`}>
//                         <ModeIcon />
//                     </button>
//                 </li>

//                 {/* زر البحث */}
//                 <li>
//                     <button type="button" onClick={() => setOpenSearchDoctors(true)} className={`cursor-pointer hover:text-blue-600 text-xl flex items-center ${textTone}`}>
//                         <Search />
//                     </button>
//                 </li>
//             </ul>
//         </motion.header>
//     )
// }


/* eslint-disable react-hooks/set-state-in-effect */
"use client"
import Link from 'next/link'
import { useEffect, useState, useRef } from 'react'
import { Icon, MoonFill, BrightnessHighFill, Search, Plus, ChevronDown } from 'react-bootstrap-icons'
import { useOpenAddClinicContext, useOpenSearchDoctorsContext, useThemeContext } from '../assets/contexts'
import { useTranslation } from 'react-i18next';
import "../../reacti18"
import logo from "../../../public/images/Gemini_Generated_Image_d2y7e3d2y7e3d2y7.png"
import clinicImage from "../../../public/images/images (9).png"
import Image from 'next/image'
import { motion } from 'motion/react'
import { supabase } from '../assets/supabase-client'
import { Session } from '@supabase/supabase-js'
import { ClinicType, ProfileType } from '../assets/assets'
import subImg from "../../../public/images/doc-removebg-preview.png"

export default function Header() {
    const [active, setActive] = useState<boolean>(false)
    const [activeMenu, setActiveMenu] = useState<boolean>(false)
    const [activeIcon, setActiveIcon] = useState<boolean>(false)
    const [ModeIcon, setModeIcon] = useState<Icon>(MoonFill)
    const { mode, setMode } = useThemeContext()
    const [opened, setOpened] = useState<boolean>(false)
    const { t, i18n } = useTranslation();
    const [session, setSession] = useState<Session | null>(null)
    const [user, setUser] = useState<ProfileType | null>(null)
    const [doctorClinics, setDoctorClinics] = useState<ClinicType[]>([])
    const [isDropdownOpen, setIsDropdownOpen] = useState(false)
    const dropdownRef = useRef<HTMLDivElement>(null)

    const { setOpenSearchDoctors } = useOpenSearchDoctorsContext()
    const { setOpenAddClinic } = useOpenAddClinicContext()

    const isAr = i18n.language === 'ar'
    const textTone = mode === "light" ? "text-black" : "text-white"
    const currentUserId = session?.user?.id ?? user?.id ?? null
    const followingHref = currentUserId ? `/follows/${currentUserId}` : "/login"

    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
                setIsDropdownOpen(false)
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
            return
        }

        const { data, error } = await supabase
            .from("users")
            .select("*")
            .eq("id", userId)
            .maybeSingle()

        if (error) {
            console.log("error in getting user data", error.message)
            setUser(null)
            return
        }

        if (data) {
            setUser(data)

            const { data: clinics, error: clinicError } = await supabase
                .from("clinics")
                .select("*")
                .eq("clinic_owner", data.id)

            if (!clinicError && clinics) {
                setDoctorClinics(clinics)
            }
        } else {
            setUser(null)
        }
    }

    useEffect(() => {
        const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, currentSession) => {
            setSession(currentSession)
            if (currentSession?.user) {
                fetchUserData()
            } else {
                setUser(null)
                setDoctorClinics([])
            }
        })

        return () => {
            subscription.unsubscribe()
        }
    }, [])

    useEffect(() => {
        const handleScroll = () => {
            setActive(window.scrollY > 50)
        }
        window.addEventListener("scroll", handleScroll)
        return () => {
            window.removeEventListener("scroll", handleScroll)
        }
    }, [])

    const handleMode = () => {
        if (mode === "light") {
            setMode("dark")
            setModeIcon(BrightnessHighFill)
            localStorage.setItem("mode", "dark")
            document.body.classList.add("dark-mode")
            document.body.classList.remove("light-mode")
        } else {
            setMode("light")
            setModeIcon(MoonFill)
            localStorage.setItem("mode", 'light')
            document.body.classList.add("light-mode")
            document.body.classList.remove("dark-mode")
        }
    }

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

    const toggleLanguage = (lng: string) => {
        setOpened(false)
        i18n.changeLanguage(lng);
    };

    useEffect(() => {
        document.documentElement.dir = isAr ? 'rtl' : 'ltr';
        document.documentElement.lang = i18n.language;
    }, [i18n.language, isAr]);

    return (
        <motion.header
            className={`w-full hidden md:flex items-center justify-between h-18 px-3.5 md:px-10 fixed top-0 left-0 z-40 transition-all duration-300
            ${textTone}
            ${active
                ? (mode === "light" ? "bg-white/70 backdrop-blur-md" : "bg-[rgba(29,35,52,0.7)] backdrop-blur-md")
                : "bg-transparent"
            }`}
            initial={{ y: -200, opacity: 0 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1 }}
            viewport={{ once: true }}
        >
            <Image
                src={logo}
                alt='logo'
                width={100}
                height={100}
                className='rounded-full'
            />
            <nav>
                <ul className={`${activeMenu ? "active" : ""} ${mode === "light" ? "" : "dark-mode"} flex items-center gap-4`}>
                    <li>
                        <Link onClick={() => { setActiveMenu(false); setActiveIcon(false); }} className={`capitalize hover:text-blue-600 text-[18px] ${textTone}`} href={"/"}> {t("navbar.home")} </Link>
                    </li>
                    <li>
                        <Link onClick={() => { setActiveMenu(false); setActiveIcon(false); }} className={`capitalize hover:text-blue-600 text-[18px] ${textTone}`} href={"/feed"}> {t("navbar.community")} </Link>
                    </li>
                    <li>
                        <Link onClick={() => { setActiveMenu(false); setActiveIcon(false); }} className={`capitalize hover:text-blue-600 text-[18px] ${textTone}`} href={followingHref}> {t("follows.following")} </Link>
                    </li>
                    <li>
                        <Link onClick={() => { setActiveMenu(false); setActiveIcon(false); }} className={`capitalize hover:text-blue-600 text-[18px] ${textTone}`} href={"/pricing"}> {t("navbar.pricing")} </Link>
                    </li>
                    <li>
                        {
                            session?.user && user?.id ? (
                                <Link href={user?.doctorType === "dentist" ? `/doctors/${user.id}` : `/visitors/${user.id}`}>
                                    <Image
                                        src={user?.doctorImage ? user.doctorImage : subImg}
                                        alt='profile'
                                        width={100}
                                        height={100}
                                        loading='lazy'
                                        className='w-15 h-15 border-2 border-blue-600 rounded-full cursor-pointer object-cover object-top shrink-0'
                                    />
                                </Link>
                            ) : (
                                <Link href={"/login"} className='px-5 py-2 rounded-3xl text-xl bg-blue-600 hover:bg-blue-800 text-white'>
                                    {t("navbar.login")}
                                </Link>
                            )
                        }
                    </li>
                </ul>
            </nav>

            <ul className='flex items-center gap-2.5'>
                {/* قائمة اختيار اللغة */}
                <li>
                    <div className='relative'>
                        <div
                            onClick={() => { setOpened(!opened) }}
                            className={`flex items-center gap-2.5 py-2 px-3 text-[18px] rounded-3xl border border-blue-600 cursor-pointer ${
                                mode === "light" ? "bg-white text-black" : "bg-[#102034] text-white"
                            }`}
                        >
                            <span> {i18n.language} </span>
                            <ChevronDown className={`${opened ? 'rotate-360' : 'rotate-180'} transition-transform`} />
                        </div>
                        <div className={`absolute top-full w-28 mt-1.5 rounded-3xl flex flex-col -start-4 p-2 border border-blue-600 transition-all duration-200 ${
                            mode === "light" ? "bg-white text-black" : "bg-[#102034] text-white"
                        } ${
                            opened ? "opacity-100 pointer-events-auto scale-100" : "opacity-0 pointer-events-none scale-95"
                        }`}>
                            <button onClick={() => toggleLanguage("en")} className={`w-full p-2 rounded-2xl mb-1.5 hover:bg-blue-600 hover:text-white cursor-pointer ${textTone}`}>en</button>
                            <button onClick={() => toggleLanguage("ar")} className={`w-full p-2 rounded-2xl mb-1.5 hover:bg-blue-600 hover:text-white cursor-pointer ${textTone}`}>ar</button>
                        </div>
                    </div>
                </li>

                {/* زر إضافة عيادة أو قائمة عياداتي - يظهر حصرياً للدكاترة فقط */}
                {user?.doctorType === "dentist" && (
                    <li>
                        {doctorClinics.length > 0 ? (
                            <div className="relative" ref={dropdownRef}>
                                <button
                                    onClick={() => setIsDropdownOpen(!isDropdownOpen)}
                                    className={`flex justify-center items-center gap-2 px-4 py-2.5 rounded-3xl border border-blue-600 font-medium text-sm transition-all shadow-md cursor-pointer ${
                                        mode === "light" ? "bg-white text-black hover:bg-gray-100" : "bg-[#102034] text-white hover:bg-slate-800"
                                    }`}
                                >
                                    <span>{t("navbar.my_clinics")} </span>
                                    <ChevronDown className={`transition-transform duration-200 ${isDropdownOpen ? 'rotate-180' : ''}`} />
                                </button>

                                <div className={`absolute end-0 mt-2 w-60 rounded-2xl shadow-2xl border p-2 z-50 backdrop-blur-md transition-all duration-200 ease-out ${
                                    isAr ? "origin-top-left" : "origin-top-right"
                                } ${
                                    isDropdownOpen
                                        ? "opacity-100 scale-100 pointer-events-auto"
                                        : "opacity-0 scale-95 pointer-events-none"
                                } ${
                                    mode === "light" ? "bg-white/95 border-gray-200 text-black" : "bg-[#1e293b]/95 border-slate-700 text-white"
                                }`}>
                                    <div className="flex flex-col gap-1.5 max-h-60 overflow-y-auto">
                                        {doctorClinics.map(clinic => (
                                            <Link
                                                key={clinic.id}
                                                href={`/clinics/${clinic.id}`}
                                                onClick={() => setIsDropdownOpen(false)}
                                                className={`flex items-center gap-3 p-2 rounded-xl transition-colors ${textTone} ${
                                                    mode === "light" ? "hover:bg-gray-100" : "hover:bg-slate-700/50"
                                                }`}
                                            >
                                                <Image
                                                    alt="clinic"
                                                    width={40}
                                                    height={40}
                                                    loading='lazy'
                                                    className='w-10 h-10 rounded-full object-cover border border-blue-500/30'
                                                    src={clinic?.clinic_image ? clinic?.clinic_image : clinicImage}
                                                />
                                                <h3 className='text-sm font-semibold truncate'> {clinic?.clinic_name} </h3>
                                            </Link>
                                        ))}
                                    </div>

                                    <button
                                        onClick={() => {
                                            setIsDropdownOpen(false)
                                            setOpenAddClinic(true)
                                        }}
                                        className={`w-full mt-2 pt-2 border-t border-gray-500/20 flex items-center justify-center gap-1 text-sm font-bold hover:text-blue-500 py-1 cursor-pointer ${textTone}`}
                                    >
                                        {t("navbar.add_clinic")} <Plus />
                                    </button>
                                </div>
                            </div>
                        ) : (
                            <button
                                onClick={() => setOpenAddClinic(true)}
                                className={`flex justify-center items-center gap-1 px-4 py-2.5 rounded-3xl border border-blue-600 cursor-pointer ${
                                    mode === "light" ? "bg-white text-black hover:bg-gray-100" : "bg-[#102034] text-white hover:bg-slate-800"
                                }`}
                            >
                                {t("navbar.add_clinic")} <Plus />
                            </button>
                        )}
                    </li>
                )}

                {/* زر تغيير الثيم */}
                <li>
                    <button type="button" onClick={handleMode} className={`cursor-pointer hover:text-blue-600 text-2xl flex items-center ${textTone}`}>
                        <ModeIcon />
                    </button>
                </li>

                {/* زر البحث */}
                <li>
                    <button type="button" onClick={() => setOpenSearchDoctors(true)} className={`cursor-pointer hover:text-blue-600 text-xl flex items-center ${textTone}`}>
                        <Search />
                    </button>
                </li>
            </ul>
        </motion.header>
    )
}