/* eslint-disable react-hooks/set-state-in-effect */
"use client"
import React, { useState, useEffect } from 'react'
import { useThemeContext } from '../assets/contexts'
import { postType } from '../assets/assets'
import { Plus, ArrowClockwise, Trash } from 'react-bootstrap-icons'
import "../../reacti18"
import { useTranslation } from 'react-i18next'
import { supabase } from '../assets/supabase-client'
import { useRouter } from "next/navigation"

type UploadLoaderState = {
    active: boolean
    done: number
    total: number
    failedFiles: File[]
}

const INITIAL_UPLOAD_STATE: UploadLoaderState = {
    active: false,
    done: 0,
    total: 0,
    failedFiles: [],
}

export default function DashboardAddPost() {
    const { mode } = useThemeContext()
    const { t } = useTranslation()
    const router = useRouter()

    const [activeAlert, setActiveAlert] = useState<boolean>(false)
    const [activeAddAlert, setActiveAddAlert] = useState<boolean>(false)
    const [uploading, setUploading] = useState<boolean>(false)
    const [submitting, setSubmitting] = useState<boolean>(false)
    const [currentUserId, setCurrentUserId] = useState<string>("")
    const [uploadLoader, setUploadLoader] = useState<UploadLoaderState>(INITIAL_UPLOAD_STATE)

    const [newPost, setNewPost] = useState<postType>({
        name: "",
        description: "",
        images: [],
        type: "",
        likes: 0,
        user_id: "",
        post_likers: [],
    })

    const handleGetUser = async () => {
        const { data: { user }, error: authError } = await supabase.auth.getUser()
        if (authError || !user) {
            console.log("Error getting user", authError?.message)
            return
        }
        setCurrentUserId(user.id)
        setNewPost(prev => ({ ...prev, user_id: user.id }))
    }

    useEffect(() => {
        handleGetUser()
    }, [])

    const uploadImagesToStorage = async (files: File[] | FileList) => {
        const filesArray = Array.from(files).slice(0, 100)
        if (filesArray.length === 0) return []

        setUploading(true)
        setUploadLoader({
            active: true,
            done: 0,
            total: filesArray.length,
            failedFiles: [],
        })

        const uploadedUrls: string[] = []
        const failedFiles: File[] = []
        let doneCount = 0

        try {
            for (const file of filesArray) {
                const fileExt = file.name.split('.').pop() || 'jpg'
                const fileName = `${Math.random().toString(36).substring(2)}_${Date.now()}.${fileExt}`

                const { error: uploadError } = await supabase.storage
                    .from('images')
                    .upload(fileName, file)

                doneCount += 1

                if (uploadError) {
                    console.error("Error uploading image:", uploadError.message)
                    failedFiles.push(file)
                } else {
                    const { data } = supabase.storage
                        .from('images')
                        .getPublicUrl(fileName)

                    if (data?.publicUrl) {
                        uploadedUrls.push(data.publicUrl)
                    } else {
                        failedFiles.push(file)
                    }
                }

                setUploadLoader({
                    active: true,
                    done: doneCount,
                    total: filesArray.length,
                    failedFiles: [...failedFiles],
                })
            }

            if (uploadedUrls.length > 0) {
                setNewPost(prev => ({
                    ...prev,
                    images: [...(prev.images || []), ...uploadedUrls],
                }))
            }

            setUploadLoader(prev => ({
                ...prev,
                active: false,
                failedFiles,
            }))
            setUploading(false)
            return uploadedUrls
        } catch (error) {
            console.error("Unexpected error:", error)
            setUploadLoader(prev => ({ ...prev, active: false }))
            setUploading(false)
            return []
        }
    }

    const handleRetryFailed = async () => {
        if (uploadLoader.failedFiles.length === 0 || uploading) return
        await uploadImagesToStorage(uploadLoader.failedFiles)
    }

    const handleRemoveImage = (indexToRemove: number) => {
        setNewPost(prev => ({
            ...prev,
            images: (prev.images || []).filter((_, idx) => idx !== indexToRemove),
        }))
    }

    const triggerAlert = (setter: React.Dispatch<React.SetStateAction<boolean>>) => {
        setter(true)
        setTimeout(() => setter(false), 3000)
    }

    const handleAddPost = async (e: React.MouseEvent) => {
        e.preventDefault()
        if (uploading || submitting) return

        const hasValidTitleOrType = newPost.name.trim() !== "" || newPost.type !== ""
        if (!hasValidTitleOrType) {
            triggerAlert(setActiveAlert)
            return
        }

        const resolvedUserId = newPost.user_id || currentUserId
        if (!resolvedUserId) {
            console.error("Missing user_id for post")
            triggerAlert(setActiveAlert)
            return
        }

        setSubmitting(true)
        const payload: postType = {
            ...newPost,
            user_id: resolvedUserId,
        }

        const { error } = await supabase.from("posts").insert(payload)
        setSubmitting(false)

        if (error) {
            console.log("error on adding post", error.message)
            return
        }

        triggerAlert(setActiveAddAlert)

        setNewPost({
            name: "",
            description: "",
            images: [],
            type: "",
            likes: 0,
            user_id: resolvedUserId,
            post_likers: [],
        })
        setUploadLoader(INITIAL_UPLOAD_STATE)
        router.push("/feed")
    }

    const isLight = mode === "light"
    const isBusy = uploading || submitting

    const inputStyle = `w-full p-3 rounded-xl border outline-none transition-all duration-200 shadow-sm ${
        isLight
            ? "bg-white border-gray-300 text-black focus:border-blue-600 focus:ring-2 focus:ring-blue-600/20"
            : "bg-gray-900 border-gray-700 text-white focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20"
    }`

    const progressPercent =
        uploadLoader.total > 0
            ? Math.round((uploadLoader.done / uploadLoader.total) * 100)
            : 0

    return (
        <article className={`p-4 md:p-6 mt-3.5 ${isLight ? "bg-gray-300" : "bg-[#1e293b]"} rounded-3xl w-full`}>
            <h3 className='text-3xl capitalize text-blue-600 font-bold mb-4'>
                {t("dashboard.add.title")}
            </h3>

            <form
                className={`grid grid-cols-1 gap-5 md:grid-cols-2 p-6 rounded-2xl border-b-4 border-r-4 border-r-blue-600 border-b-blue-600 shadow-xl ${
                    isLight ? "bg-gray-200 text-black" : "bg-gray-800 text-white"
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
                        {uploading && (
                            <span className="text-blue-500 text-sm ms-2 font-bold animate-pulse">
                                ... Uploading
                            </span>
                        )}
                    </label>

                    <input
                        id="image"
                        className={`${inputStyle} file:me-4 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-sm file:font-semibold file:bg-blue-600/20 file:text-blue-500 hover:file:bg-blue-600/30 cursor-pointer`}
                        type="file"
                        accept="image/*"
                        multiple
                        disabled={isBusy}
                        onChange={async (e) => {
                            const files = e.target.files
                            if (files && files.length > 0) {
                                await uploadImagesToStorage(files)
                                e.target.value = ""
                            }
                        }}
                    />

                    {/* اللودر الصغير تحت خانة الرفع */}
                    {(uploadLoader.active || uploadLoader.total > 0) && (
                        <div className={`mt-1 rounded-xl border p-3 transition-all ${
                            isLight
                                ? "bg-white/80 border-blue-200 text-slate-800"
                                : "bg-slate-900/80 border-blue-500/30 text-slate-100"
                        }`}>
                            <div className="flex items-center justify-between text-xs font-semibold mb-1.5">
                                <span>
                                    {uploadLoader.active
                                        ? t("dashboard.add.uploadingProgress", {
                                              done: uploadLoader.done,
                                              total: uploadLoader.total,
                                          })
                                        : t("dashboard.add.uploadedCount", {
                                              count: newPost.images?.length || 0,
                                          })}
                                </span>
                                <span className="text-blue-500">{progressPercent}%</span>
                            </div>

                            <div className="w-full h-2 rounded-full bg-slate-700/30 overflow-hidden">
                                <div
                                    className="h-full bg-blue-600 transition-all duration-200"
                                    style={{ width: `${progressPercent}%` }}
                                />
                            </div>

                            {!uploadLoader.active && uploadLoader.failedFiles.length > 0 && (
                                <div className="mt-2.5 flex items-center justify-between gap-2 text-xs">
                                    <span className="text-amber-500 font-medium">
                                        {t("dashboard.add.uploadFailedCount", {
                                            count: uploadLoader.failedFiles.length,
                                        })}
                                    </span>
                                    <button
                                        type="button"
                                        onClick={handleRetryFailed}
                                        className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-amber-500/15 text-amber-400 hover:bg-amber-500/25 font-semibold cursor-pointer"
                                    >
                                        <ArrowClockwise size={14} />
                                        {t("dashboard.add.retryUpload")}
                                    </button>
                                </div>
                            )}
                        </div>
                    )}

                    {/* معاينة سريعة للصور المرفوعة مع إمكانية الحذف */}
                    {Array.isArray(newPost.images) && newPost.images.length > 0 && (
                        <div className="mt-2 flex flex-wrap gap-2.5">
                            {newPost.images.map((url, idx) => (
                                <div
                                    key={`${url}-${idx}`}
                                    className="relative w-20 h-20 rounded-xl overflow-hidden border border-blue-500/40 bg-slate-900 group"
                                >
                                    <img
                                        src={url}
                                        alt={`uploaded-${idx + 1}`}
                                        className="w-full h-full object-cover"
                                    />
                                    <button
                                        type="button"
                                        onClick={() => handleRemoveImage(idx)}
                                        aria-label="Remove image"
                                        className="absolute top-1 end-1 w-6 h-6 rounded-full bg-black/75 hover:bg-red-600 text-white flex items-center justify-center opacity-90 transition cursor-pointer"
                                    >
                                        <Trash size={12} />
                                    </button>
                                </div>
                            ))}
                        </div>
                    )}
                </div>

                {/* زر الإضافة */}
                <button
                    type='button'
                    onClick={handleAddPost}
                    disabled={isBusy}
                    className={`flex items-center gap-2 col-span-1 md:col-span-2 py-3.5 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 justify-center text-lg font-bold text-white transition-all cursor-pointer shadow-lg ${
                        isBusy ? 'opacity-50 cursor-not-allowed' : ''
                    }`}
                >
                    {t("dashboard.add.add")} <Plus size={22} />
                </button>
            </form>

            {/* التنبيهات */}
            <article className={`fixed ${activeAlert ? "top-5" : "-top-full"} left-1/2 w-11/12 md:w-150 text-center rounded-2xl z-50 -translate-x-1/2 p-4 text-xl text-red-600 shadow-2xl transition-all duration-300 ${isLight ? "bg-gray-100 border border-red-500" : "bg-gray-900 border border-red-500"}`}>
                {t("dashboard.alert")}
            </article>
            <article className={`fixed ${activeAddAlert ? "top-5" : "-top-full"} left-1/2 w-11/12 md:w-150 text-center rounded-2xl z-50 -translate-x-1/2 p-4 text-xl text-blue-600 shadow-2xl transition-all duration-300 ${isLight ? "bg-gray-100 border border-blue-500" : "bg-gray-900 border border-blue-500"}`}>
                {t("dashboard.addAlert")}
            </article>
        </article>
    )
}