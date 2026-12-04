/* eslint-disable react-hooks/set-state-in-effect */
"use client"
import React, { useEffect, useState, useRef } from 'react'
import { Plus, Search, ChevronDown } from 'react-bootstrap-icons'
import { useOpenAddClinicContext, useOpenSearchDoctorsContext, useThemeContext } from '../assets/contexts'
import { supabase } from '../assets/supabase-client'
import { ClinicType, ProfileType } from '../assets/assets'
import clinicImage from "../../../public/images/images (9).png"
import Link from 'next/link'
import Image from 'next/image'

export default function MobSearchIcon() {
    const { setOpenSearchDoctors } = useOpenSearchDoctorsContext()
    const { mode } = useThemeContext()
    const { setOpenAddClinic } = useOpenAddClinicContext()
    
    const [doctorClinics, setDoctorClinics] = useState<ClinicType[]>([])
    const [clinicOwner, setClinicOwner] = useState<ProfileType | null>(null)
    const [isDropdownOpen, setIsDropdownOpen] = useState(false)
    const dropdownRef = useRef<HTMLDivElement>(null)

    // إغلاق القائمة عند الضغط في أي مكان خارجها
    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
                setIsDropdownOpen(false)
            }
        }
        document.addEventListener("mousedown", handleClickOutside)
        return () => document.removeEventListener("mousedown", handleClickOutside)
    }, [])

    // جلب اليوزر والعيادات بطريقة متسلسلة تمنع إرسال undefined
    useEffect(() => {
        const fetchOwnerAndClinics = async () => {
            const { data: { user }, error: authError } = await supabase.auth.getUser()
            
            if (authError || !user) {
                return
            }

            const { data: profileData, error: dbError } = await supabase
                .from("users")
                .select("*")
                .eq("id", user.id)
                .maybeSingle()

            if (dbError || !profileData) {
                return
            }

            setClinicOwner(profileData) 

            // جلب العيادات فقط بعد التأكد من وجود الـ ID الحقيقي
            const { data: clinics, error: clinicError } = await supabase
                .from("clinics")
                .select("*")
                .eq("clinic_owner", profileData.id)

            if (!clinicError && clinics) {
                setDoctorClinics(clinics)
            }
        }

        fetchOwnerAndClinics()
    }, [])

    return (
        <div className={`${mode === "light" ? "bg-white/70 text-black backdrop-blur-md" : "bg-[rgba(29,35,52,0.7)] text-white backdrop-blur-md"} flex fixed md:hidden z-30 top-0 w-full left-0 items-center justify-between p-2.5 gap-2`}>
            
            <button
                className={`${mode === "light" ? "text-black" : "text-white"} z-30 text-right text-2xl cursor-pointer`}
                onClick={() => {
                    setOpenSearchDoctors(true)
                }}
            >
                <Search />
            </button>

        </div>
    )
}