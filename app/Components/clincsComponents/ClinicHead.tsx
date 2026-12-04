/* eslint-disable react-hooks/set-state-in-effect */
"use client"
import React, { useEffect, useState } from 'react'
import { ClinicType } from '../assets/assets'
import Image from 'next/image'
import clinicSub from "../../../public/images/images (9).png"
import { Whatsapp, GeoAltFill } from 'react-bootstrap-icons'
import Link from 'next/link'
import { supabase } from '../assets/supabase-client'
import { useTranslation } from 'react-i18next'
import "../../reacti18"

export default function ClinicHead({ clinic }: { clinic: ClinicType }) {
    const { t } = useTranslation()
    const [isMember, setIsMember] = useState<boolean>(false)

    const checkClinicMembers = async () => {
        const { error: authError, data: authUser } = await supabase.auth.getUser()
        if (authError || !authUser) {
            console.log("error in getting member", authError?.message)
        }
        if (authUser) {
            const { error: memberError, data: member } = await supabase.from("clinics").select("clinic_doctors").eq("id", clinic?.id).maybeSingle()
            if (memberError || !member) {
                console.log("error in getting member", memberError?.message)
            }
            if (member) {
                setIsMember(true)
            }
        }
    }

    useEffect(() => {
        checkClinicMembers()
    }, [])

    return (
        <section className="flex md:flex-row gap-2.5 justify-center flex-col md:justify-between items-center">

            <article className="flex flex-col gap-2.5">
                <article className="flex flex-col md:flex-row items-center gap-2.5">
                    <Image
                        src={clinic?.clinic_image ? clinic?.clinic_image : clinicSub}
                        width={200}
                        height={200}
                        className='w-35 h-35 rounded-full border-2 border-blue-600'
                        alt="img"
                    />
                    <h3 className='text-4xl text-blue-500 mb-1 font-bold'> {clinic?.clinic_name} </h3>
                </article>
                    {isMember && (
                        <Link href={`/clinic_dashboard/${clinic?.id}`} className="p-3 px-8 rounded-3xl border w-fit border-blue-600 hover:bg-blue-800 font-semibold inline-block"> 
                            <button className="cursor-pointer">{t("clinics.clinic_head.dashboard_btn") || "Clinic Dashboard"}</button>
                        </Link>
                    )}
            </article>

            <article className={`flex items-center gap-2`}>
                <a 
                    href={`https://wa.me/${clinic?.clinic_phone}`} 
                    target="_blank" 
                    rel="noopener noreferrer" 
                    title={t("clinics.clinic_head.whatsapp_tooltip") || "Contact via WhatsApp"}
                    className={`p-3.5 rounded-full border text-[19px] border-blue-600 hover:bg-blue-600 hover:text-white transition`}
                > 
                    <Whatsapp /> 
                </a> 
                
                <a
                    href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(clinic?.clinic_address || '')}`}
                    target="_blank" 
                    rel="noopener noreferrer"
                    title={t("clinics.clinic_head.map_tooltip") || "View on Google Maps"}
                    className={`p-3.5 rounded-full border text-[19px] border-blue-600 hover:bg-blue-600 hover:text-white transition`}
                >
                    <GeoAltFill/>
                </a>
            </article>

        </section>
    )
}