/* eslint-disable react-hooks/set-state-in-effect */
/* eslint-disable @typescript-eslint/no-explicit-any */
"use client"
import React, { useEffect, useState } from 'react'
import Link from 'next/link'
import { CashCoin, Hospital, PlusCircle, Globe, X, BookHalf } from 'react-bootstrap-icons'
import { useOpenAddClinicContext, useOpenOverlayContext, useThemeContext } from '../assets/contexts'
import { useTranslation } from 'react-i18next'
import "../../reacti18"
import { supabase } from '../assets/supabase-client'
import Image from 'next/image'
import clinicImg from "../../../public/images/images (9).png"

export default function MobMenuOverlay({ userId }: { userId?: string }) {
    const { mode, setMode } = useThemeContext()
    const { t, i18n } = useTranslation()
    const [doctorClinics, setDoctorClinics] = useState<any[]>([])
    const [isDoctor, setIsDoctor] = useState<boolean>(false) // للتحقق هل اليوزر دكتور أم لا
    const { setOpenOverlay, OpenOverlay } = useOpenOverlayContext()
    const { setOpenAddClinic } = useOpenAddClinicContext()

    useEffect(() => {
        if (!userId) {
            setIsDoctor(false)
            return;
        }

        const fetchDoctorDataAndClinics = async () => {
            // 1. التحقق هل المستخدم دكتور في جدول users
            const { data: userData, error: userErr } = await supabase
                .from("users")
                .select("doctorType")
                .eq("id", userId)
                .maybeSingle()

            if (userErr || !userData || userData.doctorType !== "dentist") {
                setIsDoctor(false)
                return;
            }

            // لو طلع دكتور فعلاً، نظهر القسم ونجيب عياداته
            setIsDoctor(true)

            // 2. جلب عيادات الدكتور
            const { data, error } = await supabase
                .from("clinics")
                .select("*");

            if (!error && data) {
                const myClinics = data.filter((clinic: any) => {
                    const doctors = clinic.clinic_doctors;
                    if (!Array.isArray(doctors)) return false;
                    return doctors.some((doc: any) =>
                        typeof doc === "string"
                            ? doc.trim() === userId.trim()
                            : doc?.id === userId || doc?.doctor_id === userId
                    );
                });
                setDoctorClinics(myClinics);
            }
        };

        fetchDoctorDataAndClinics();
    }, [userId]);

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
            document.body.classList.add("light-mode")
            document.body.classList.remove("dark-mode")
        }
        else {
            document.body.classList.add("dark-mode")
            document.body.classList.remove("light-mode")
        }
    }, [])

    const isAr = i18n.language?.startsWith("ar")

    return (
        <div className={`fixed top-0 ${OpenOverlay ? "right-0" : "-right-[200%]"} transition-all duration-300 z-50 w-full min-h-screen ${mode === "light" ? "bg-gray-100 text-black" : "bg-[#06142a] text-white"} p-6 flex flex-col overflow-y-auto`}>

            <div className="flex justify-between items-center border-b border-gray-700 pb-4">
                <h2 className="text-2xl font-black text-blue-600">{t("mob_menu.title")}</h2>
                <button
                    onClick={() => { setOpenOverlay(false) }}
                    className="p-2 rounded-full bg-red-600/20 text-red-500 hover:bg-red-600 hover:text-white transition cursor-pointer"
                >
                    <X size={28} />
                </button>
            </div>

            <div className="flex flex-col mt-5 gap-6">

                <Link
                    href={"/pricing"}
                    onClick={() => { setOpenOverlay(false) }}
                    className="flex items-center gap-4 text-xl font-bold p-3 rounded-2xl hover:bg-blue-600 hover:text-white transition"
                >
                    <CashCoin size={24} className="text-blue-500" />
                    <span>{t("mob_menu.plans_billing")}</span>
                </Link>

                <Link
                    href={"/references"}
                    onClick={() => { setOpenOverlay(false) }}
                    className="flex items-center gap-4 text-xl font-bold p-3 rounded-2xl hover:bg-blue-600 hover:text-white transition"
                >
                    <BookHalf size={24} className="text-blue-500" />
                    <span>{t("mob_menu.references", { defaultValue: isAr ? "المصادر" : "References" })}</span>
                </Link>

                {/* قسم العيادات - يظهر حصرياً للدكاترة فقط */}
                {isDoctor && (
                    <div className="flex flex-col gap-3">
                        <div className="flex justify-between items-center px-3">
                            <span className="text-xl font-bold flex items-center gap-3">
                                <Hospital size={24} className="text-blue-500" />
                                {t("mob_menu.my_clinics")}
                            </span>
                            <button
                                onClick={() => {
                                    setOpenOverlay(false)
                                    setOpenAddClinic(true)
                                }}
                                className="flex items-center gap-1 text-xs bg-blue-600 text-white px-3 py-1.5 rounded-xl font-bold hover:bg-blue-700 transition cursor-pointer"
                            >
                                <PlusCircle size={14} /> {t("mob_menu.add_clinic")}
                            </button>
                        </div>

                        {doctorClinics.length > 0 ? (
                            <div className="flex flex-col gap-2 ps-2">
                                {doctorClinics.map(clinic => (
                                    <Link
                                        key={clinic.id}
                                        href={`/clinics/${clinic.id}`}
                                        onClick={() => { setOpenOverlay(false) }}
                                        className="flex items-center gap-3 p-3 rounded-2xl"
                                    >
                                        <Image
                                            alt='clinic'
                                            width={50}
                                            height={50}
                                            className='w-12 h-12 rounded-full object-cover border border-blue-500'
                                            src={clinic?.clinic_image ? clinic?.clinic_image : clinicImg}
                                        />
                                        <div>
                                            <h4 className={`text-base font-bold ${mode === "light" ? "text-black" : "text-white"}`}>{clinic?.clinic_name}</h4>
                                            <span className="text-xs text-blue-400">{t("mob_menu.view_dashboard")}</span>
                                        </div>
                                    </Link>
                                ))}
                            </div>
                        ) : (
                            <p className="text-xs text-gray-400 ps-4">{t("mob_menu.no_clinics")}</p>
                        )}
                    </div>
                )}

                <button
                    onClick={toggleLanguage}
                    className="flex items-center gap-4 text-xl font-bold p-3 rounded-2xl hover:bg-blue-600 hover:text-white transition text-start w-full cursor-pointer"
                >
                    <Globe size={24} className="text-blue-500" />
                    <span>{i18n.language === 'ar' ? t("mob_menu.switch_to_english") : t("mob_menu.switch_to_arabic")}</span>
                </button>

                <button
                    onClick={handleMode}
                    className="flex items-center gap-4 text-xl font-bold p-3 rounded-2xl hover:bg-blue-600 hover:text-white transition text-start w-full cursor-pointer"
                >
                    <span className="text-blue-500 text-2xl">🌓</span>
                    <span>{mode === "light" ? t("mob_menu.dark_mode") : t("mob_menu.light_mode")}</span>
                </button>

            </div>
        </div>
    )
}