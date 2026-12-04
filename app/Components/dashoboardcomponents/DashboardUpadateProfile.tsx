/* eslint-disable react-hooks/set-state-in-effect */
"use client"
import React, { useState } from 'react'
import { useThemeContext, useUpdateProfileContext } from '../assets/contexts'
import { ProfileType } from '../assets/assets'
import { supabase } from '../assets/supabase-client'
import { BoxArrowLeft } from 'react-bootstrap-icons'
import subImg from "../../../public/images/doc-removebg-preview.png"
import Image from 'next/image'
import "../../reacti18"
import { useTranslation } from 'react-i18next'

export default function DashboardUpadateProfile({ profile }: { profile: ProfileType }) {
    const { mode } = useThemeContext() 
    const { openUpdateProfile, setOpenUpdateProfile } = useUpdateProfileContext()
    const [name, setName] = useState<string>(profile?.doctorName ? profile?.doctorName : "")
    const [title, setTitle] = useState<string>(profile?.doctorTitle ? profile?.doctorTitle : "")
    const [bio, setBio] = useState<string>(profile?.doctorBio ? profile?.doctorBio : "")
    const [image, setImage] = useState<string>(profile?.doctorImage ? profile?.doctorImage : "")
    const [uploading, setUploading] = useState<boolean>(false)
    const { t } = useTranslation()

    // دالة استخراج مسار الصورة القديمة لحذفها لو كانت برابط مختلف
    const extractStoragePath = (url: string) => {
        const marker = '/images/';
        const index = url.indexOf(marker);
        return index !== -1 ? decodeURIComponent(url.substring(index + marker.length)) : '';
    }

    // دالة رفع الصورة للـ Supabase Storage وتوليد الرابط العام
    const uploadImageToStorage = async (file: File) => {
        try {
            if (!profile?.id) return null;
            setUploading(true);

            const fileExt = file.name.split('.').pop()
            // تثبيت اسم الملف بناءً على الـ ID عشان الـ upsert يستبدل القديمة ويهلكها فوراً
            const fileName = `profiles/${profile.id}.${fileExt}`
            
            // 1. لو فيه صورة قديمة ومسارها مختلف، نمسحها أولاً كاحتياط
            if (profile?.doctorImage && profile.doctorImage !== image) {
                const oldPath = extractStoragePath(profile.doctorImage);
                if (oldPath) {
                    await supabase.storage.from('images').remove([oldPath]);
                }
            }

            // 2. رفع الصورة الجديدة باستخدام upsert: true
            const { error: uploadError } = await supabase.storage
                .from('images') 
                .upload(fileName, file, { 
                    upsert: true,
                    cacheControl: '0' 
                })

            if (uploadError) {
                console.error("Error uploading image:", uploadError.message)
                return null
            }

            const { data } = supabase.storage
                .from('images')
                .getPublicUrl(fileName)

            // إضافة بصمة زمنية لمنع الكاش وتحديث الصورة فوراً
            return `${data.publicUrl}?v=${Date.now()}`
        } catch (error) {
            console.error("Unexpected error:", error)
            return null
        } finally {
            setUploading(false);
        }
    }

    const handleUpdateProfile = async (e: React.FormEvent | React.MouseEvent) => {
        e.preventDefault()
        
        const { data: { session }, error: sessionErr } = await supabase.auth.getSession()
        if (sessionErr || !session) {
            console.log("No active session found on Vercel:", sessionErr?.message)
            return;
        }

        const { error } = await supabase.from("users").update({
            doctorName: name, 
            doctorBio: bio,
            doctorTitle: title,
            doctorImage: image
        }).eq("id", profile?.id)

        if (error) {
            console.log("error in updating user", error.message)
            return
        }
        
        setOpenUpdateProfile(false)
    }

    const inputStyle = `w-full p-2.5 rounded-xl border outline-none transition-all duration-200 ${
        mode === "light"
            ? "bg-white border-gray-400 text-black focus:border-blue-600"
            : "bg-gray-900 border-gray-700 text-white focus:border-blue-500"
    }`;

    return (
        <section className={`inset-0 fixed z-50 px-4 py-10 overflow-y-auto ${openUpdateProfile ? "flex" : "hidden"} justify-center items-center bg-black/70 backdrop-blur-sm animate-fadeIn`}>
            
            {/* زرار الإغلاق الموحد */}
            <button
                type="button"
                onClick={() => setOpenUpdateProfile(false)}
                className="absolute top-6 left-6 z-10 p-2.5 rounded-full  hover:text-red-600 text-white transition-all cursor-pointer"
                title="Close"
            >
                <BoxArrowLeft size={24} />
            </button>

            <form 
                onSubmit={handleUpdateProfile} 
                className={`w-full md:w-[650px] p-6 rounded-2xl border-b-4 border-r-4 border-r-blue-600 border-b-blue-600 shadow-2xl flex flex-col gap-4 ${
                    mode === "light" ? "bg-gray-200 text-black" : "bg-gray-800 text-white"
                }`}
            >
                {/* Image Upload */}
                <div className="flex flex-col justify-center items-center gap-2">
                    <Image
                        src={image ? image : subImg}
                        alt='img'
                        width={200}
                        height={200}
                        className='w-32 h-32 rounded-full border-2 border-blue-600 object-cover shadow-md'
                    />
                    <div className='w-full'>
                        <input 
                            className={`${inputStyle} file:mr-4 file:py-1 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-blue-600/20 file:text-blue-500 hover:file:bg-blue-600/30 cursor-pointer`} 
                            type="file"  
                            accept="image/*"
                            onChange={async (e: React.ChangeEvent<HTMLInputElement>) => {
                                const file = e.target.files?.[0];
                                if (file) {
                                    const publicUrl = await uploadImageToStorage(file);
                                    if (publicUrl) {
                                        setImage(publicUrl);
                                    }
                                }
                            }}
                        />
                    </div>
                </div>

                <div className="flex flex-col gap-1.5">
                    <label htmlFor="name" className="text-sm font-semibold"> {t("updateProfile.name")} </label>
                    <input 
                        id="name"
                        onChange={(e: React.ChangeEvent<HTMLInputElement>) => setName(e.target.value)}
                        className={inputStyle} 
                        type="text" 
                        value={name} 
                    />
                </div>

                <div className="flex flex-col gap-1.5">
                    <label htmlFor="title" className="text-sm font-semibold"> {t("updateProfile.title")} </label>
                    <input 
                        id="title"
                        onChange={(e: React.ChangeEvent<HTMLInputElement>) => setTitle(e.target.value)}
                        className={inputStyle} 
                        type="text" 
                        value={title} 
                    />
                </div>

                <div className="flex flex-col gap-1.5">
                    <label htmlFor="bio" className="text-sm font-semibold"> {t("updateProfile.bio")} </label>
                    <textarea 
                        id="bio"
                        onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) => setBio(e.target.value)}
                        className={inputStyle} 
                        value={bio} 
                        rows={3}
                    />
                </div>

                <button 
                    type="submit"
                    disabled={uploading}
                    className="mt-1 w-full py-3 cursor-pointer rounded-xl bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white font-bold transition-all shadow-lg"
                > 
                    {uploading ? "..." : t("dashboard.settings.update")}
                </button>
            </form>
        </section>
    )
}