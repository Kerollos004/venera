/* eslint-disable react-hooks/set-state-in-effect */
"use client"
import React, { useState, useEffect } from 'react'
import { useThemeContext } from '../assets/contexts'
import { Plus } from 'react-bootstrap-icons'
import "../../reacti18"
import { useTranslation } from 'react-i18next'
import { supabase } from '../assets/supabase-client'
import { useRouter } from "next/navigation"

export default function ClinicAddPost({ clinicId }: { clinicId: string }) {
    const { mode } = useThemeContext()
    const [activeAlert, setActiveAlert] = useState<boolean>(false)
    const [activeAddAlert, setActiveAddAlert] = useState<boolean>(false)
    const [uploading, setUploading] = useState<boolean>(false)
    const router = useRouter()
    
    const [newPost, setNewPost] = useState({
        name: "",
        description: "",
        images: [] as string[],
        likes: 0,
        post_doctor: "", 
        clinic_id: clinicId,
        post_likers: [] as string[],
        doctor_image: "",
        doctor_name: ""
    })
    
    const { t } = useTranslation()

    const handleGetUserData = async () => {
        const { data: { user }, error: authError } = await supabase.auth.getUser()
        if (authError || !user) {
            console.log("Error getting user", authError?.message)
            return
        }

        if (user) {
            const { data: profile } = await supabase
                .from("users")
                .select("doctor_name, doctor_image")
                .eq("id", user.id)
                .maybeSingle()

            setNewPost(prev => ({
                ...prev,
                post_doctor: user.id,
                doctor_name: profile?.doctor_name || "Doctor",
                doctor_image: profile?.doctor_image || ""
            }))
        }
    }

    useEffect(() => {
        handleGetUserData()
    }, [])

    const uploadImagesToStorage = async (files: FileList) => {
        try {
            setUploading(true)
            const filesArray = Array.from(files);
            const uploadedUrls: string[] = [];

            for (const file of filesArray) {
                const fileExt = file.name.split('.').pop()
                const fileName = `${Math.random().toString(36).substring(2)}_${Date.now()}.${fileExt}`
                
                const { error: uploadError } = await supabase.storage
                    .from('images')
                    .upload(fileName, file)

                if (uploadError) {
                    console.error("Error uploading image:", uploadError.message)
                    continue;
                }

                const { data } = supabase.storage
                    .from('images')
                    .getPublicUrl(fileName)

                if (data?.publicUrl) {
                    uploadedUrls.push(data.publicUrl);
                }
            }

            setUploading(false)
            return uploadedUrls;
        } catch (error) {
            console.error("Unexpected error:", error)
            setUploading(false)
            return []
        }
    }

    const handleAddPost = async (e: React.MouseEvent) => {
        e.preventDefault()
        if (newPost?.name.trim() !== "") {
            const { error } = await supabase.from("clinic_posts").insert(newPost)
            
            if (error) {
                console.log("error on adding post", error.message)
                return
            }
            setActiveAddAlert(true)
            setTimeout(() => {
                setActiveAddAlert(false)
            }, 3000)

        } else {
            setActiveAlert(true)
            setTimeout(() => {
                setActiveAlert(false)
            }, 3000)
            return
        }
        
        setNewPost(prev => ({
            ...prev,
            name: "",
            description: "",
            images: [],
            likes: 0,
            post_likers: [],
        }))
        router.refresh()
    }

    const inputStyle = `w-full p-2.5 rounded-xl border outline-none transition-all duration-200 ${mode === "light"
            ? "bg-white border-gray-400 text-black focus:border-blue-600"
            : "bg-gray-900 border-gray-700 text-white focus:border-blue-500"
        }`;

    return (
        <article className={`p-4 mt-3.5 ${mode === "light" ? "bg-gray-300" : "bg-[#1e293b]"} rounded-3xl w-full`}>
            <h3 className='text-3xl capitalize text-blue-600 mb-3'> 
                {t("clinics.clinic_add_post.title") || "Add Clinic Case"} 
            </h3>
            
            <form
                className={`grid grid-cols-1 gap-4 p-6 rounded-2xl border-b-4 border-r-4 border-r-blue-600 border-b-blue-600 shadow-2xl ${mode === "light" ? "bg-gray-200 text-black" : "bg-gray-800 text-white"
                    }`}
            >
                <div className='flex flex-col gap-1.5'>
                    <label htmlFor="name" className="text-sm font-semibold">
                        {t("clinics.clinic_add_post.case_title") || "Case Title / Name"}
                    </label>
                    <input
                        id="name"
                        value={newPost.name}
                        onChange={(e) => setNewPost({ ...newPost, name: e.target.value })}
                        type="text"
                        className={inputStyle}
                        placeholder={t("clinics.clinic_add_post.case_placeholder") || "e.g. Anterior Veneers Case"}
                    />
                </div>

                <div className='flex flex-col gap-1.5'>
                    <label htmlFor="desc" className="text-sm font-semibold">
                        {t("clinics.clinic_add_post.desc") || "Description"}
                    </label>
                    <textarea
                        id="desc"
                        value={newPost.description}
                        rows={4}
                        onChange={(e) => setNewPost({ ...newPost, description: e.target.value })}
                        className={inputStyle}
                        placeholder={t("clinics.clinic_add_post.desc_placeholder") || "Write details about the case..."}
                    />
                </div>

                <div className='flex flex-col gap-1.5'>
                    <label htmlFor="image" className="text-sm font-semibold">
                        {t("clinics.clinic_add_post.image") || "Case Images"}
                        {uploading && <span className="text-blue-500 text-sm ml-2 font-bold">{t("clinics.clinic_add_post.uploading") || " . . . Uploading"}</span>}
                    </label>
                    <input
                        id="image"
                        className={`${inputStyle} file:mr-4 file:py-1 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-blue-600/20 file:text-blue-500 hover:file:bg-blue-600/30 cursor-pointer`}
                        type="file"
                        accept="image/*"
                        multiple
                        onChange={async (e) => {
                            const files = e.target.files;
                            if (files && files.length > 0) {
                                const publicUrls = await uploadImagesToStorage(files);
                                if (publicUrls && publicUrls.length > 0) {
                                    setNewPost(prev => ({ ...prev, images: publicUrls }));
                                }
                            }
                        }}
                    />
                </div>

                <button
                    type='button'
                    onClick={handleAddPost}
                    disabled={uploading}
                    className={`flex items-center gap-2 py-3 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 justify-center text-lg font-bold text-white transition-all cursor-pointer shadow-lg ${uploading ? 'opacity-50 cursor-not-allowed' : ''
                        }`}
                >
                    {t("clinics.clinic_add_post.add_btn") || "Add Post"} <Plus />
                </button>
            </form>

            <article className={`fixed ${activeAlert ? "top-5" : "-top-full"} left-1/2 w-11/12 md:w-150 text-center rounded-3xl z-50 -translate-x-1/2 p-4 text-xl text-red-600 shadow-xl transition-all duration-300 ${mode === "light" ? "bg-gray-300 border border-red-500" : "bg-[#1e293b] border border-red-500"}`}>
                {t("clinics.clinic_add_post.alert") || t("dashboard.alert") || "Please fill in the required fields"}
            </article>
            <article className={`fixed ${activeAddAlert ? "top-5" : "-top-full"} left-1/2 w-11/12 md:w-150 text-center rounded-3xl z-50 -translate-x-1/2 p-4 text-xl text-blue-600 shadow-xl transition-all duration-300 ${mode === "light" ? "bg-gray-300 border border-blue-500" : "bg-[#1e293b] border border-blue-500"}`}>
                {t("clinics.clinic_add_post.add_alert") || t("dashboard.addAlert") || "Post added successfully"}
            </article>
        </article>
    )
}