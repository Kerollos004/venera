/* eslint-disable react-hooks/set-state-in-effect */
/* eslint-disable @typescript-eslint/no-explicit-any */
"use client"
import React, { useState, useEffect } from 'react'
import { useThemeContext } from '../assets/contexts'
import { supabase } from '../assets/supabase-client'
import Image from 'next/image'
import Link from 'next/link'
import subImg from "../../../public/images/doc-removebg-preview.png"
import { useTranslation } from 'react-i18next'
import "../../reacti18"

export default function ClinicDashboardDoctors({ clinicId }: { clinicId: string }) {
    const { mode } = useThemeContext()
    const { t } = useTranslation()
    const [doctors, setDoctors] = useState<any[]>([])
    const [loading, setLoading] = useState(true)

    const fetchClinicDoctorsWithStats = async () => {
        if (!clinicId) return;

        try {
            setLoading(true);

            const { data: clinicData, error: clinicErr } = await supabase
                .from("clinics")
                .select("clinic_doctors")
                .eq("id", clinicId)
                .single();

            if (clinicErr || !clinicData || !clinicData.clinic_doctors) {
                setLoading(false);
                return;
            }

            const doctorIds: string[] = clinicData.clinic_doctors;

            const { data: doctorsData, error: docErr } = await supabase
                .from("users")
                .select("id , doctorImage , doctorName")
                .in("id", doctorIds);

            if (docErr || !doctorsData) {
                setLoading(false);
                return;
            }

            const { data: postsData, error: postErr } = await supabase
                .from("clinic_posts")
                .select("post_doctor")
                .eq("clinic_id", clinicId);

            const posts = postErr || !postsData ? [] : postsData;

            const formattedDoctors = doctorsData.map((doc) => {
                const docPostsCount = posts.filter(
                    (p: any) => p.post_doctor === doc.id || p.user_id === doc.id
                ).length;

                return {
                    id: doc.id,
                    name: doc.doctorName,
                    image: doc.doctorImage,
                    postsCount: docPostsCount
                };
            });

            setDoctors(formattedDoctors);
        } catch (err) {
            console.error("Error fetching clinic doctors stats:", err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchClinicDoctorsWithStats();
    }, [clinicId]);

    return (
        <section className={`h-[400px] w-full ${mode==="light"?"bg-gray-300 text-black" : "text-white bg-[#1e293b]"} overflow-y-scroll rounded-3xl p-6 shadow-md flex flex-col`}>
            <h3 className="capitalize text-3xl text-blue-600 mb-2.5">
                {t("clinics.clinic_dashboard.doctors_title") || "Clinic Doctors"}
            </h3>

            {loading ? (
                <p className="text-center text-blue-500 py-6 font-semibold">
                    {t("clinics.clinic_dashboard.loading_doctors") || "..."}
                </p>
            ) : doctors.length > 0 ? (
                <div className="grid grid-cols-1 gap-4">
                    {doctors.map((doc) => (
                        <div 
                            key={doc.id} 
                            className={`p-4 rounded-2xl flex items-center gap-4 border shadow-sm transition hover:scale-[1.02] ${
                                mode === "light" ? "bg-white border-gray-200 text-black" : "bg-gray-800/90 border-gray-700 text-white"
                            }`}
                        >
                            <div className="relative w-16 h-16 shrink-0 rounded-full border-2 border-blue-600 overflow-hidden shadow-md">
                                <Image
                                    src={doc.image ? doc.image : subImg}
                                    alt={doc.name}
                                    fill
                                    className="object-cover object-top"
                                />
                            </div>

                            <div className="flex-1 min-w-0">
                                <Link 
                                    href={`/profile/${doc.id}`} 
                                    className="text-lg font-bold text-blue-500 hover:underline truncate block"
                                >
                                    Dr. {doc.name}
                                </Link>
                                <p className={`text-xs mt-1 font-medium ${mode === "light" ? "text-gray-600" : "text-gray-400"}`}>
                                    {t("clinics.clinic_dashboard.posts_label") || "Posts:"} <span className="font-bold text-blue-600">{doc.postsCount}</span> {t("clinics.clinic_dashboard.posts_count") || "posts added"}
                                </p>
                            </div>
                        </div>
                    ))}
                </div>
            ) : (
                <h3 className='text-blue-600 capitalize text-center py-6'>
                    {t("clinics.clinic_dashboard.no_doctors") || "No doctors assigned to this clinic yet"}
                </h3>
            )}
        </section>
    )
}