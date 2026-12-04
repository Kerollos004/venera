/* eslint-disable react-hooks/set-state-in-effect */
/* eslint-disable @typescript-eslint/no-explicit-any */
"use client"
import React, { useState, useEffect } from 'react'
import { supabase } from '../assets/supabase-client'
import Link from 'next/link'
import { BoxArrowRight } from 'react-bootstrap-icons'
import { useThemeContext } from '../assets/contexts'
import Image from 'next/image'
import clinicImg from "../../../public/images/images (9).png"

export default function DoctorClinicsSection({ doctorId }: { doctorId: string }) {
    const [clinics, setClinics] = useState<any[]>([])
    const [loading, setLoading] = useState(true)
    const { mode } = useThemeContext()

    const fetchDoctorClinics = async () => {
        if (!doctorId) return;
        setLoading(true);

        // بنجيب العيادات اللي الدكتور منضم ليها
        const { data, error } = await supabase
            .from("clinics")
            .select("*")
            .contains("clinic_doctors", [doctorId]);
        
        if (error || !data) {
            console.log("error in getting doctor clinics" , error?.message )
        }

        if (!error && data) {
            setClinics(data);
        }
        setLoading(false);
    };

    useEffect(() => {
        fetchDoctorClinics();
    }, []);

    // دالة خروج الدكتور من العيادة
    const handleLeaveClinic = async (clinicId: string, currentDoctors: string[]) => {
        // شيل ID الدكتور من المصفوفة
        const updatedDoctors = currentDoctors.filter(id => id !== doctorId);

        const { error } = await supabase
            .from("clinics")
            .update({ clinic_doctors: updatedDoctors })
            .eq("id", clinicId);

        if (!error) {
            // تحديث اللستة فوري بعد الخروج
            setClinics(clinics.filter(c => c.id !== clinicId));
        }
    };


    return (
        <article className={` ${mode === "light" ? "bg-gray-300" : "bg-[#1e293b]"} rounded-3xl h-100 overflow-y-scroll p-4`}>
            <h3 className="capitalize text-3xl text-blue-600 mb-2.5">
                your clinics
            </h3>

            {clinics.length > 0 ? (
                <div className="grid grid-cols-1 gap-4">
                    {clinics.map((clinic) => (
                        <div key={clinic.id} className="p-4 rounded-2xl w-full border-blue-600 border-2 flex justify-between items-center">
                            <div>
                                <div className="flex items-center gap-2 ">
                                    <Image
                                        alt='img'
                                        width={200}
                                        height={200}
                                        className='w-16 h-16 rounded-full'
                                        src={clinic?.clinic_image ? clinic?.clinic_image : clinicImg}
                                    />
                                    <h4 className="text-lg font-bold text-white">{clinic?.clinic_name}</h4>
                                </div>
                                <Link href={`/clinics/${clinic.id}`} className="text-xs text-blue-400 hover:underline">
                                    open clinic
                                </Link>
                            </div>

                            {/* زرار الخروج من العيادة */}
                            <button
                                onClick={() => handleLeaveClinic(clinic.id, clinic.clinic_doctors)}
                                className="p-2.5 rounded-xl bg-red-600/20 text-red-400 hover:bg-red-600 hover:text-white transition flex items-center gap-1 text-xs font-semibold"
                            >
                                <BoxArrowRight />
                                leave clinic
                            </button>
                        </div>
                    ))}
                </div>
            ) : (
                <p className="text-gray-400 text-sm"> no clinics yet </p>
            )}
        </article>
    )
}