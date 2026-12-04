/* eslint-disable react-hooks/set-state-in-effect */
"use client"
import React, { useState, useEffect } from 'react'
import { useThemeContext } from '../assets/contexts'
import { postType } from '../assets/assets'
import { Plus } from 'react-bootstrap-icons'
import "../../reacti18"
import { useTranslation } from 'react-i18next'
import { supabase } from '../assets/supabase-client'
import { useRouter } from "next/navigation"

export default function DashboardAddPost() {
    const { mode } = useThemeContext()
    const [activeAlert, setActiveAlert] = useState<boolean>(false)
    const [activeAddAlert, setActiveAddAlert] = useState<boolean>(false)
    const [uploading, setUploading] = useState<boolean>(false)
    const router = useRouter()
    
    const [newPost, setNewPost] = useState<postType>(
        {
            name: "",
            description: "",
            images: [],
            type: "",
            likes: 0,
            user_id: "",
            post_likers: [],
        }
    )
    const { t } = useTranslation()

    const handleGetUser = async () => {
        const { data: { user }, error: authError } = await supabase.auth.getUser()
        if (authError || !user) {
            console.log("Error getting user", authError?.message)
        }
        if (user) {
            setNewPost(prev => ({...prev, user_id: user.id}))
        }
    }

    useEffect(() => {
        handleGetUser()
    }, [])

    const uploadImagesToStorage = async (files: FileList) => {
        try {
            setUploading(true)
            const filesArray = Array.from(files).slice(0, 100); 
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
        if (newPost?.name.trim() !== "" || newPost?.type !== "") {
            const { error } = await supabase.from("posts").insert(newPost)
            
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
        
        setNewPost({
            name: "",
            description: "",
            images: [],
            type: "",
            likes: 0,
            user_id: "",
            post_likers: [],
        })
        router.push("/feed")
    }

    const inputStyle = `w-full p-3 rounded-xl border outline-none transition-all duration-200 shadow-sm ${
    mode === "light"
        ? "bg-white border-gray-300 text-black focus:border-blue-600 focus:ring-2 focus:ring-blue-600/20"
        : "bg-gray-900 border-gray-700 text-white focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20"
    }`;

    return (
        <article className={`p-4 md:p-6 mt-3.5 ${mode === "light" ? "bg-gray-300" : "bg-[#1e293b]"} rounded-3xl w-full`}>
            <h3 className='text-3xl capitalize text-blue-600 font-bold mb-4'> {t("dashboard.add.title")} </h3>
            
            <form
                className={`grid grid-cols-1 gap-5 md:grid-cols-2 p-6 rounded-2xl border-b-4 border-r-4 border-r-blue-600 border-b-blue-600 shadow-xl ${
                    mode === "light" ? "bg-gray-200 text-black" : "bg-gray-800 text-white"
                }`}
            >
                {/* اسم الحالة / العنوان */}
                <div className='flex flex-col gap-2'>
                    <label htmlFor="name" className="text-sm font-semibold">
                        {t("dashboard.add.name")}
                    </label>
                    <input
                        id="name"
                        value={newPost.name}
                        onChange={(e) => setNewPost({ ...newPost, name: e.target.value })}
                        type="text"
                        className={inputStyle}
                        placeholder='e.g. Anterior Veneers Case'
                    />
                </div>

                {/* نوع البوست */}
                <div className='flex flex-col gap-2'>
                    <label htmlFor="type" className="text-sm font-semibold">
                        {t("dashboard.add.type.title")}
                    </label>
                    <select
                        id="type"
                        className={inputStyle}
                        onChange={(e) => setNewPost({ ...newPost, type: e.target.value })}
                        value={newPost.type}
                    >
                        <option value="" disabled>{t("dashboard.add.type.choose")}</option>
                        <option value="case">{t("dashboard.add.type.case")}</option>
                        <option value="achievement">{t("dashboard.add.type.achivement")}</option>
                        <option value="certificate">{t("dashboard.add.type.certificate")}</option>
                    </select>
                </div>

                {/* الوصف (Full Width) */}
                <div className='flex flex-col gap-2 md:col-span-2'>
                    <label htmlFor="desc" className="text-sm font-semibold">
                        {t("dashboard.add.desc")}
                    </label>
                    <textarea
                        id="desc"
                        value={newPost.description}
                        rows={4}
                        onChange={(e) => setNewPost({ ...newPost, description: e.target.value })}
                        className={inputStyle}
                        placeholder='Write details about the case or achievement...'
                    />
                </div>

                {/* رفع الصور (Full Width) */}
                <div className='flex flex-col gap-2 md:col-span-2'>
                    <label htmlFor="image" className="text-sm font-semibold">
                        {t("dashboard.add.image")}
                        {uploading && <span className="text-blue-500 text-sm ml-2 font-bold animate-pulse"> . . . Uploading</span>}
                    </label>
                    <input
                        id="image"
                        className={`${inputStyle} file:mr-4 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-sm file:font-semibold file:bg-blue-600/20 file:text-blue-500 hover:file:bg-blue-600/30 cursor-pointer`}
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

                {/* زر الإضافة */}
                <button
                    type='button'
                    onClick={handleAddPost}
                    disabled={uploading}
                    className={`flex items-center gap-2 col-span-1 md:col-span-2 py-3.5 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 justify-center text-lg font-bold text-white transition-all cursor-pointer shadow-lg ${
                        uploading ? 'opacity-50 cursor-not-allowed' : ''
                    }`}
                >
                    {t("dashboard.add.add")} <Plus size={22} />
                </button>
            </form>

            {/* التنبيهات */}
            <article className={`fixed ${activeAlert ? "top-5" : "-top-full"} left-1/2 w-11/12 md:w-150 text-center rounded-2xl z-50 -translate-x-1/2 p-4 text-xl text-red-600 shadow-2xl transition-all duration-300 ${mode === "light" ? "bg-gray-100 border border-red-500" : "bg-gray-900 border border-red-500"}`}> 
                {t("dashboard.alert")} 
            </article>
            <article className={`fixed ${activeAddAlert ? "top-5" : "-top-full"} left-1/2 w-11/12 md:w-150 text-center rounded-2xl z-50 -translate-x-1/2 p-4 text-xl text-blue-600 shadow-2xl transition-all duration-300 ${mode === "light" ? "bg-gray-100 border border-blue-500" : "bg-gray-900 border border-blue-500"}`}> 
                {t("dashboard.addAlert")} 
            </article>
        </article>
    )
}