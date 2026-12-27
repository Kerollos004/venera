/* eslint-disable react-hooks/set-state-in-effect */
"use client"
import React, { useState, useEffect } from 'react'
import { useThemeContext } from '../assets/contexts'
import { Plus, ArrowClockwise, Trash, ChevronDown, ChevronUp } from 'react-bootstrap-icons'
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

export type ClinicClinicalMeta = {
    specialty?: string
    teethFdi?: string[]
    materials?: string[]
    shade?: string
    seekSecondOpinion?: boolean
}

const INITIAL_UPLOAD_STATE: UploadLoaderState = {
    active: false,
    done: 0,
    total: 0,
    failedFiles: [],
}

const FDI_TEETH = [
    "18", "17", "16", "15", "14", "13", "12", "11", "21", "22", "23", "24", "25", "26", "27", "28",
    "48", "47", "46", "45", "44", "43", "42", "41", "31", "32", "33", "34", "35", "36", "37", "38",
]

const SPECIALTIES = [
    { value: "prosthodontics", key: "prosthodontics", fallback: "Prosthodontics / Veneers" },
    { value: "endodontics", key: "endodontics", fallback: "Endodontics" },
    { value: "implantology", key: "implantology", fallback: "Implantology" },
    { value: "orthodontics", key: "orthodontics", fallback: "Orthodontics" },
    { value: "conservative", key: "conservative", fallback: "Conservative / Esthetic" },
    { value: "oral_surgery", key: "oralSurgery", fallback: "Oral Surgery" },
] as const

export default function ClinicAddPost({ clinicId }: { clinicId: string }) {
    const { mode } = useThemeContext()
    const { t } = useTranslation()
    const router = useRouter()

    const [activeAlert, setActiveAlert] = useState<boolean>(false)
    const [activeAddAlert, setActiveAddAlert] = useState<boolean>(false)
    const [uploading, setUploading] = useState<boolean>(false)
    const [submitting, setSubmitting] = useState<boolean>(false)
    const [uploadLoader, setUploadLoader] = useState<UploadLoaderState>(INITIAL_UPLOAD_STATE)

    // بيانات سريرية اختيارية لبوست العيادة
    const [metaOpen, setMetaOpen] = useState<boolean>(false)
    const [materialsText, setMaterialsText] = useState<string>("")
    const [clinicalMeta, setClinicalMeta] = useState<ClinicClinicalMeta>({})

    const [newPost, setNewPost] = useState({
        name: "",
        description: "",
        images: [] as string[],
        likes: 0,
        post_doctor: "",
        clinic_id: clinicId,
        post_likers: [] as string[],
        doctor_image: "",
        doctor_name: "",
    })

    useEffect(() => {
        setNewPost(prev => ({ ...prev, clinic_id: clinicId }))
    }, [clinicId])

    const handleGetUserData = async () => {
        const { data: { user }, error: authError } = await supabase.auth.getUser()
        if (authError || !user) {
            console.log("Error getting user", authError?.message)
            return
        }

        const { data: profile } = await supabase
            .from("users")
            .select("doctor_name, doctor_image")
            .eq("id", user.id)
            .maybeSingle()

        setNewPost(prev => ({
            ...prev,
            post_doctor: user.id,
            doctor_name: profile?.doctor_name || t("clinics.clinic_doctors.default_name", { defaultValue: "Doctor" }),
            doctor_image: profile?.doctor_image || "",
        }))
    }

    useEffect(() => {
        handleGetUserData()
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

    const toggleTooth = (tooth: string) => {
        setClinicalMeta(prev => {
            const set = new Set(prev.teethFdi || [])
            if (set.has(tooth)) set.delete(tooth)
            else set.add(tooth)
            return { ...prev, teethFdi: Array.from(set) }
        })
    }

    const triggerAlert = (setter: React.Dispatch<React.SetStateAction<boolean>>) => {
        setter(true)
        setTimeout(() => setter(false), 3000)
    }

    const handleAddPost = async (e: React.MouseEvent) => {
        e.preventDefault()
        if (uploading || submitting) return

        if (newPost.name.trim() === "") {
            triggerAlert(setActiveAlert)
            return
        }

        const cleanedMeta: ClinicClinicalMeta = {
            ...(clinicalMeta.specialty ? { specialty: clinicalMeta.specialty } : {}),
            ...(clinicalMeta.teethFdi?.length ? { teethFdi: clinicalMeta.teethFdi } : {}),
            ...(clinicalMeta.materials?.length ? { materials: clinicalMeta.materials } : {}),
            ...(clinicalMeta.shade?.trim() ? { shade: clinicalMeta.shade.trim() } : {}),
            ...(clinicalMeta.seekSecondOpinion ? { seekSecondOpinion: true } : {}),
        }

        setSubmitting(true)
        const payload = {
            ...newPost,
            clinic_id: clinicId,
            clinical_meta: cleanedMeta,
        }

        const { error } = await supabase.from("clinic_posts").insert(payload)
        setSubmitting(false)

        if (error) {
            console.log("error on adding post", error.message)
            return
        }

        triggerAlert(setActiveAddAlert)

        setNewPost(prev => ({
            ...prev,
            name: "",
            description: "",
            images: [],
            likes: 0,
            post_likers: [],
        }))
        setClinicalMeta({})
        setMaterialsText("")
        setMetaOpen(false)
        setUploadLoader(INITIAL_UPLOAD_STATE)
        router.refresh()
    }

    const isLight = mode === "light"
    const isBusy = uploading || submitting

    const inputStyle = `w-full p-2.5 rounded-xl border outline-none transition-all duration-200 ${
        isLight
            ? "bg-white border-gray-400 text-black focus:border-blue-600"
            : "bg-gray-900 border-gray-700 text-white focus:border-blue-500"
    }`

    const progressPercent =
        uploadLoader.total > 0
            ? Math.round((uploadLoader.done / uploadLoader.total) * 100)
            : 0

    const selectedTeeth = new Set(clinicalMeta.teethFdi || [])

    return (
        <article className={`p-4 mt-3.5 ${isLight ? "bg-gray-300" : "bg-[#1e293b]"} rounded-3xl w-full`}>
            <h3 className='text-3xl capitalize text-blue-600 mb-3'>
                {t("clinics.clinic_add_post.title") || "Add Clinic Case"}
            </h3>

            <form
                className={`grid grid-cols-1 gap-4 p-6 rounded-2xl border-b-4 border-r-4 border-r-blue-600 border-b-blue-600 shadow-2xl ${
                    isLight ? "bg-gray-200 text-black" : "bg-gray-800 text-white"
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

                {/* ميتا داتا سريرية اختيارية للعيادة */}
                <div className={`rounded-2xl border p-3.5 ${
                    isLight ? "bg-white/75 border-gray-300" : "bg-slate-900/60 border-slate-700"
                }`}>
                    <button
                        type="button"
                        onClick={() => setMetaOpen(prev => !prev)}
                        className="w-full flex items-center justify-between text-sm font-bold text-blue-500 cursor-pointer"
                    >
                        <span>
                            {t("dashboard.add.metaData.clinicalMetaToggle", {
                                defaultValue: "Doctor post clinical metadata (optional)",
                            })}
                        </span>
                        {metaOpen ? <ChevronUp /> : <ChevronDown />}
                    </button>

                    {metaOpen && (
                        <div className="mt-4 space-y-4">
                            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                                <div>
                                    <label className="block text-xs font-semibold mb-1">
                                        {t("dashboard.add.metaData.specialty", { defaultValue: "Specialty" })}
                                    </label>
                                    <select
                                        value={clinicalMeta.specialty || ""}
                                        onChange={e =>
                                            setClinicalMeta(prev => ({
                                                ...prev,
                                                specialty: e.target.value || undefined,
                                            }))
                                        }
                                        className={inputStyle}
                                    >
                                        <option value="">
                                            {t("dashboard.add.metaData.specialtyPlaceholder", {
                                                defaultValue: "Select specialty",
                                            })}
                                        </option>
                                        {SPECIALTIES.map(item => (
                                            <option key={item.value} value={item.value}>
                                                {t(`dashboard.add.metaData.specialties.${item.key}`, {
                                                    defaultValue: item.fallback,
                                                })}
                                            </option>
                                        ))}
                                    </select>
                                </div>

                                <div>
                                    <label className="block text-xs font-semibold mb-1">
                                        {t("dashboard.add.metaData.materials", {
                                            defaultValue: "Materials used",
                                        })}
                                    </label>
                                    <input
                                        type="text"
                                        value={materialsText}
                                        placeholder={t("dashboard.add.metaData.materialsPlaceholder", {
                                            defaultValue: "E.max, Composite, Zirconia",
                                        })}
                                        onChange={e => {
                                            const raw = e.target.value
                                            setMaterialsText(raw)
                                            const materials = raw
                                                .split(",")
                                                .map(item => item.trim())
                                                .filter(Boolean)
                                            setClinicalMeta(prev => ({ ...prev, materials }))
                                        }}
                                        className={inputStyle}
                                    />
                                </div>

                                <div>
                                    <label className="block text-xs font-semibold mb-1">
                                        {t("dashboard.add.metaData.shade", {
                                            defaultValue: "Shade",
                                        })}
                                    </label>
                                    <input
                                        type="text"
                                        value={clinicalMeta.shade || ""}
                                        placeholder={t("dashboard.add.metaData.shadePlaceholder", {
                                            defaultValue: "e.g. A1, BL2",
                                        })}
                                        onChange={e =>
                                            setClinicalMeta(prev => ({
                                                ...prev,
                                                shade: e.target.value || undefined,
                                            }))
                                        }
                                        className={inputStyle}
                                    />
                                </div>
                            </div>

                            <div>
                                <div className="flex items-center justify-between mb-1.5">
                                    <span className="text-xs font-semibold">
                                        {t("dashboard.add.metaData.teethFdi", {
                                            defaultValue: "Affected teeth (FDI)",
                                        })}
                                    </span>
                                    {selectedTeeth.size > 0 && (
                                        <button
                                            type="button"
                                            onClick={() => setClinicalMeta(prev => ({ ...prev, teethFdi: [] }))}
                                            className="text-[11px] text-blue-500 hover:underline cursor-pointer"
                                        >
                                            {t("dashboard.add.metaData.clearTeeth", {
                                                count: selectedTeeth.size,
                                                defaultValue: `Clear selection (${selectedTeeth.size})`,
                                            })}
                                        </button>
                                    )}
                                </div>
                                <div dir="ltr" className="grid grid-cols-8 md:grid-cols-[repeat(16,minmax(0,1fr))] gap-1">
                                    {FDI_TEETH.map(tooth => {
                                        const active = selectedTeeth.has(tooth)
                                        return (
                                            <button
                                                key={tooth}
                                                type="button"
                                                onClick={() => toggleTooth(tooth)}
                                                className={`py-1.5 rounded-lg text-[11px] font-bold border transition cursor-pointer ${
                                                    active
                                                        ? "bg-blue-600 text-white border-blue-500"
                                                        : isLight
                                                            ? "bg-white text-slate-700 border-gray-300 hover:border-blue-400"
                                                            : "bg-slate-800 text-slate-300 border-slate-700 hover:border-blue-500"
                                                }`}
                                            >
                                                {tooth}
                                            </button>
                                        )
                                    })}
                                </div>
                            </div>

                            <label className="inline-flex items-center gap-2 text-xs font-semibold cursor-pointer">
                                <input
                                    type="checkbox"
                                    checked={Boolean(clinicalMeta.seekSecondOpinion)}
                                    onChange={e =>
                                        setClinicalMeta(prev => ({
                                            ...prev,
                                            seekSecondOpinion: e.target.checked,
                                        }))
                                    }
                                    className="rounded accent-blue-600"
                                />
                                <span>
                                    {t("dashboard.add.metaData.secondOpinion", {
                                        defaultValue: "Second opinion requested from peers",
                                    })}
                                </span>
                            </label>
                        </div>
                    )}
                </div>

                <div className='flex flex-col gap-1.5'>
                    <label htmlFor="image" className="text-sm font-semibold">
                        {t("clinics.clinic_add_post.image") || "Case Images"}
                        {uploading && (
                            <span className="text-blue-500 text-sm ms-2 font-bold animate-pulse">
                                {t("clinics.clinic_add_post.uploading") || t("dashboard.add.uploadingInline", { defaultValue: "... Uploading" })}
                            </span>
                        )}
                    </label>

                    <input
                        id="image"
                        className={`${inputStyle} file:me-4 file:py-1 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-blue-600/20 file:text-blue-500 hover:file:bg-blue-600/30 cursor-pointer`}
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
                                              count: newPost.images.length,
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

                    {/* معاينة الصور المرفوعة + حذف */}
                    {newPost.images.length > 0 && (
                        <div className="mt-2 flex flex-wrap gap-2.5">
                            {newPost.images.map((url, idx) => (
                                <div
                                    key={`${url}-${idx}`}
                                    className="relative w-20 h-20 rounded-xl overflow-hidden border border-blue-500/40 bg-slate-900"
                                >
                                    <img
                                        src={url}
                                        alt={`clinic-uploaded-${idx + 1}`}
                                        className="w-full h-full object-cover"
                                    />
                                    <button
                                        type="button"
                                        onClick={() => handleRemoveImage(idx)}
                                        aria-label={t("dashboard.add.removeImage", { defaultValue: "Remove image" })}
                                        className="absolute top-1 end-1 w-6 h-6 rounded-full bg-black/75 hover:bg-red-600 text-white flex items-center justify-center transition cursor-pointer"
                                    >
                                        <Trash size={12} />
                                    </button>
                                </div>
                            ))}
                        </div>
                    )}
                </div>

                <button
                    type='button'
                    onClick={handleAddPost}
                    disabled={isBusy}
                    className={`flex items-center gap-2 py-3 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 justify-center text-lg font-bold text-white transition-all cursor-pointer shadow-lg ${
                        isBusy ? 'opacity-50 cursor-not-allowed' : ''
                    }`}
                >
                    {t("clinics.clinic_add_post.add_btn") || "Add Post"} <Plus />
                </button>
            </form>

            <article className={`fixed ${activeAlert ? "top-5" : "-top-full"} left-1/2 w-11/12 md:w-150 text-center rounded-3xl z-50 -translate-x-1/2 p-4 text-xl text-red-600 shadow-xl transition-all duration-300 ${isLight ? "bg-gray-300 border border-red-500" : "bg-[#1e293b] border border-red-500"}`}>
                {t("clinics.clinic_add_post.alert") || t("dashboard.alert") || "Please fill in the required fields"}
            </article>
            <article className={`fixed ${activeAddAlert ? "top-5" : "-top-full"} left-1/2 w-11/12 md:w-150 text-center rounded-3xl z-50 -translate-x-1/2 p-4 text-xl text-blue-600 shadow-xl transition-all duration-300 ${isLight ? "bg-gray-300 border border-blue-500" : "bg-[#1e293b] border border-blue-500"}`}>
                {t("clinics.clinic_add_post.add_alert") || t("dashboard.addAlert") || "Post added successfully"}
            </article>
        </article>
    )
}