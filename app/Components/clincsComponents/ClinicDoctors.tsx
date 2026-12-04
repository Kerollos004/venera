/* eslint-disable react-hooks/set-state-in-effect */
/* eslint-disable @typescript-eslint/no-explicit-any */
"use client"
import React, { useState, useEffect } from 'react'
import { useThemeContext } from '../assets/contexts'
import { ProfileType } from '../assets/assets'
import { Swiper, SwiperSlide } from 'swiper/react';
import Image from 'next/image';
import Link from 'next/link';
import subImg from "../../../public/images/doc-removebg-preview.png";
import { Plus, ChevronDown } from 'react-bootstrap-icons';
import { supabase } from '../assets/supabase-client';
import { useRouter } from 'next/navigation';
import { useTranslation } from 'react-i18next';
import "../../reacti18";

import 'swiper/css';
import 'swiper/css/pagination';

interface ClinicDoctorsProps {
    doctors: ProfileType[];
    clinicId: string;
}

export default function ClinicDoctors({ doctors, clinicId }: ClinicDoctorsProps) {
    const { mode } = useThemeContext()
    const router = useRouter()
    const { t } = useTranslation()
    
    const [clinicDoctorsList, setClinicDoctorsList] = useState<ProfileType[]>(doctors)
    const [showAddList, setShowAddList] = useState(false)
    const [allDoctors, setAllDoctors] = useState<ProfileType[]>([])
    const [loading, setLoading] = useState(false)
    const [addingId, setAddingId] = useState<string | null>(null)
    const [isOwner, setIsOwner] = useState<boolean>(false)

    useEffect(() => {
        setClinicDoctorsList(doctors)
    }, [doctors])

    const handleToggleList = async () => {
        if (!showAddList) {
            setLoading(true)
            const { data, error } = await supabase
                .from("users")
                .select("*")
                .eq("doctorType", "dentist")

            if (!error && data) {
                const existingDoctorIds = clinicDoctorsList.map(d => d.id)
                const availableDoctors = data.filter(doc => !existingDoctorIds.includes(doc.id))
                setAllDoctors(availableDoctors)
            }
            setLoading(false)
        }
        setShowAddList(!showAddList)
    }

    const handleAddDoctorToClinic = async (doctor: ProfileType) => {
        if (addingId) return
        setAddingId(doctor.id)

        try {
            const { data: clinicData, error: fetchError } = await supabase
                .from("clinics")
                .select("clinic_doctors")
                .eq("id", clinicId)
                .single()

            if (fetchError) throw fetchError

            const currentDoctors = clinicData?.clinic_doctors || []
            if (currentDoctors.includes(doctor.id)) return

            const updatedDoctors = [...currentDoctors, doctor.id]

            const { error: updateError } = await supabase
                .from("clinics")
                .update({ clinic_doctors: updatedDoctors })
                .eq("id", clinicId)

            if (updateError) throw updateError

            setClinicDoctorsList((prev) => [...prev, doctor])
            setAllDoctors((prev) => prev.filter((d) => d.id !== doctor.id))
            
            router.refresh()
        } catch (error: any) {
            console.log("Error adding doctor to clinic:", error.message)
        } finally {
            setAddingId(null)
        }
    }

    const checkClinicOwner = async () => {
        const { error: authError, data: authData } = await supabase.auth.getUser()
        const currentUserId = authData?.user?.id
    
        if (authError || !currentUserId) {
            console.log("error in getting owner", authError?.message)
            return
        }
    
        const { error: ownerError, data: clinicData } = await supabase
            .from("clinics")
            .select("clinic_owner")
            .eq("id", clinicId)
            .eq("clinic_owner", currentUserId)
            .maybeSingle()
    
        if (ownerError) {
            console.log("error in checking clinic owner", ownerError.message)
            return
        }
        if (clinicData) {
            setIsOwner(true)
        }
    }

    useEffect(() => {
        checkClinicOwner()
    }, [])

    const doctorsMap = clinicDoctorsList.map((doctor) => (
        <SwiperSlide key={doctor.id}>
            <Link href={`/doctors/${doctor.id}`}>
                <div className={`relative flex flex-col justify-end h-96 w-full rounded-2xl overflow-hidden transition-all duration-300 ${
                    mode === "light" ? "shadow-md hover:shadow-xl" : "shadow-lg shadow-black/40 hover:shadow-blue-900/20"
                } border border-blue-500/20 group`}>
                    
                    <Image
                        src={doctor?.doctorImage ? doctor.doctorImage : subImg}
                        alt={doctor?.doctorName || t("clinics.clinic_doctors.default_name")}
                        fill
                        className="md:object-center  "
                    />

                    <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/40 to-transparent transition-opacity"></div>

                    <div className="relative z-10 p-5 flex flex-col items-center text-center w-full">
                        <h3 className="text-xl font-bold truncate w-full text-white drop-shadow-md">
                            {doctor?.doctorName || t("clinics.clinic_doctors.default_name")}
                        </h3>
                        
                        <p className="text-xs mt-1 text-blue-300 font-medium bg-blue-950/60 px-3 py-1 rounded-full backdrop-blur-sm border border-blue-500/30">
                            {doctor?.doctorTitle || t("clinics.clinic_doctors.default_title")}
                        </p>
                    </div>

                </div>
            </Link>
        </SwiperSlide>
    ))

    return (
        <article className={`p-4 md:p-6 rounded-2xl my-4 ${mode === "light" ? "bg-gray-300 text-black" : "bg-[#1e293b] text-white"} border-b-8 border-blue-600`}>
            <h2 className="text-xl font-bold mb-4 text-blue-600 px-2 capitalize">
                {t("clinics.clinic_doctors.title")} ({clinicDoctorsList.length})
            </h2>
            
            {clinicDoctorsList.length > 0 ? (
                <Swiper
                    spaceBetween={15}
                    slidesPerView={1}
                    breakpoints={{
                        320: { slidesPerView: 1 },
                        550: { slidesPerView: 2 },
                        900: { slidesPerView: 3 },
                    }}
                    className='items-center relative flex pb-12'
                >
                    {doctorsMap}
                </Swiper>
            ) : (
                <p className="text-center py-6 text-gray-500 capitalize">
                    {t("clinics.clinic_doctors.no_doctors")}
                </p>
            )}

            <div className='flex flex-col items-center justify-center mt-2.5'>
                <button 
                    onClick={handleToggleList}
                    className={`${isOwner ? "flex" : "hidden"} p-3 px-6 rounded-3xl bg-blue-600 hover:bg-blue-800 text-white cursor-pointer transition items-center gap-2 font-medium capitalize`}
                > 
                    {t("clinics.clinic_doctors.add_doctor")} <ChevronDown className={`transition-transform duration-300 ${showAddList ? 'rotate-180' : ''}`} />
                </button>

                {showAddList && (
                    <div className={`w-full mt-4 p-4 rounded-2xl border transition-all animate-fadeIn ${
                        mode === "light" ? "bg-white border-gray-300" : "bg-[#0f172a] border-slate-700"
                    }`}>
                        <h3 className="text-sm font-bold mb-3 px-1">
                            {t("clinics.clinic_doctors.select_doctor")}
                        </h3>
                        
                        <div className="max-h-60 overflow-y-auto flex flex-col gap-2 pr-1">
                            {loading ? (
                                <p className="text-center py-4 text-gray-400 text-sm">
                                    {t("clinics.clinic_doctors.loading")}
                                </p>
                            ) : allDoctors.length > 0 ? (
                                allDoctors.map((doc) => (
                                    <div 
                                        key={doc.id}
                                        className={`flex items-center justify-between p-2.5 rounded-xl border transition ${
                                            mode === "light" ? "border-gray-200 hover:bg-gray-100" : "border-slate-800 hover:bg-slate-800/80"
                                        }`}
                                    >
                                        <div className="flex items-center gap-3">
                                            <Image
                                                src={doc?.doctorImage || subImg}
                                                alt="doctor"
                                                width={35}
                                                height={35}
                                                className="w-9 h-9 rounded-full object-cover border border-blue-500"
                                            />
                                            <div>
                                                <h4 className="font-semibold text-sm">
                                                    {doc?.doctorName || t("clinics.clinic_doctors.default_name")}
                                                </h4>
                                                <p className="text-[11px] text-gray-400">
                                                    {doc?.doctorTitle || t("clinics.clinic_doctors.default_title")}
                                                </p>
                                            </div>
                                        </div>

                                        <button
                                            disabled={addingId === doc.id}
                                            onClick={() => handleAddDoctorToClinic(doc)}
                                            className="px-3 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white text-xs font-bold cursor-pointer transition flex items-center gap-1"
                                        >
                                            {addingId === doc.id ? t("clinics.clinic_doctors.adding_btn") : <>{t("clinics.clinic_doctors.add_btn")} <Plus size={14} /></>}
                                        </button>
                                    </div>
                                ))
                            ) : (
                                <p className="text-center py-4 text-gray-400 text-sm">
                                    {t("clinics.clinic_doctors.no_available")}
                                </p>
                            )}
                        </div>
                    </div>
                )}
            </div>
        </article>
    )
}