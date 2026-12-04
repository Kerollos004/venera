"use client"
import React, { useState } from 'react'
import { EyeFill, EyeSlashFill } from 'react-bootstrap-icons'
import { signupType } from '../assets/assets'
import { useFormContext, useThemeContext } from '../assets/contexts'
import "../../reacti18"
import { useTranslation } from 'react-i18next'
import { supabase } from '../assets/supabase-client'
import { useRouter } from 'next/navigation'

export default function SignUpForm() {
    const { mode } = useThemeContext()
    const { setForm } = useFormContext()
    const [showPassword, setShowPassword] = useState<boolean>(false)
    const { t } = useTranslation()
    const [activeAlert, setActiveAlert] = useState<boolean>(false)
    const [loading, setLoading] = useState<boolean>(false)
    const [imageFile, setImageFile] = useState<File | null>(null)

    const [user, setUser] = useState<signupType>({
        doctorName: "",
        doctorPhoneNumber: "",
        doctorEmail: "",
        doctorImage: "",
        password: "",
        doctorType: "visitor",
        doctorBio: "",
        doctorTitle: "",
        id: "",
        doctorAddress: ""
    })
    const router = useRouter()

    const uploadProfileImage = async (file: File, userId: string) => {
        const fileExt = file.name.split('.').pop()
        const fileName = `profiles/${userId}_${Date.now()}.${fileExt}`

        const { error: uploadError } = await supabase.storage
            .from('images')
            .upload(fileName, file)

        if (uploadError) {
            console.error("Error uploading profile image:", uploadError.message)
            return ""
        }

        const { data } = supabase.storage
            .from('images')
            .getPublicUrl(fileName)

        return data.publicUrl
    }

    const handleCreate = async (e: React.MouseEvent) => {
        e.preventDefault()

        if (!user.doctorName || !user.doctorEmail || !user.password || !user.doctorPhoneNumber) {
            setActiveAlert(true)
            setTimeout(() => setActiveAlert(false), 3000)
            return
        }

        setLoading(true)

        const { data: authData, error: authError } = await supabase.auth.signUp({
            email: user.doctorEmail,
            password: user.password,
        })

        if (authError) {
            console.error("Error in auth signup:", authError.message)
            setLoading(false)
            return
        }

        const userId = authData.user?.id

        if (userId) {
            let finalImageUrl = ""

            if (imageFile) {
                finalImageUrl = await uploadProfileImage(imageFile, userId)
            }

            const { error: dbError } = await supabase
                .from('users')
                .insert({
                    id: userId,
                    doctorTitle: user.doctorTitle,
                    doctorName: user.doctorName,
                    doctorImage: finalImageUrl,
                    doctorType: user.doctorType || "visitor",
                    doctorBio: user.doctorBio,
                    doctorEmail: user.doctorEmail,
                    doctorPhoneNumber: user.doctorPhoneNumber,
                    doctorAddress: user.doctorAddress
                })

            if (dbError) {
                console.error("Error inserting into users table:", dbError.message)
                setLoading(false)
                return
            }

            setLoading(false)
            router.push("/")
        } else {
            setLoading(false)
        }
    }

    const inputStyle = `w-full p-2.5 rounded-xl border outline-none transition-all duration-200 ${
        mode === "light"
            ? "bg-white border-gray-400 text-black focus:border-blue-600"
            : "bg-gray-900 border-gray-700 text-white focus:border-blue-500"
    }`

    return (
        <article className={`p-6 rounded-2xl border-b-4 border-r-4 border-r-blue-600 border-b-blue-600 shadow-2xl transition-all ${
            mode === "light" ? "bg-gray-200 text-black" : "bg-gray-800 text-white"
        } w-11/12 md:w-[700px]`}>

            <h3 className='text-3xl font-black text-blue-500 mb-6 text-center uppercase tracking-tight'>
                {t("register.signUp.title")}
            </h3>

            <form className='grid grid-cols-1 md:grid-cols-2 gap-4'>

                <div className="flex flex-col gap-1.5">
                    <label className='text-sm font-semibold' htmlFor="name">{t("register.signUp.name")}</label>
                    <input
                        id="name"
                        name="name"
                        value={user.doctorName}
                        onChange={(e: React.ChangeEvent<HTMLInputElement>) => setUser({ ...user, doctorName: e.target.value })}
                        className={inputStyle}
                        type="text"
                        placeholder='Dr. Ahmed Ali'
                        required
                    />
                </div>

                {/* Phone Number */}
                <div className="flex flex-col gap-1.5">
                    <label className='text-sm font-semibold' htmlFor="phoneNumber">{t("register.signUp.number")}</label>
                    <input
                        id="phoneNumber"
                        name="phoneNumber"
                        value={user.doctorPhoneNumber}
                        onChange={(e: React.ChangeEvent<HTMLInputElement>) => setUser({ ...user, doctorPhoneNumber: e.target.value })}
                        className={inputStyle}
                        type="tel"
                        placeholder='010xxxxxxx'
                        required
                    />
                </div>

                {/* Email */}
                <div className="flex flex-col gap-1.5">
                    <label className='text-sm font-semibold' htmlFor="email">{t("register.signUp.email")}</label>
                    <input
                        id="email"
                        name="email"
                        value={user.doctorEmail}
                        onChange={(e: React.ChangeEvent<HTMLInputElement>) => setUser({ ...user, doctorEmail: e.target.value })}
                        className={inputStyle}
                        type="email"
                        placeholder='name@venera.com'
                        required
                    />
                </div>

                {/* Password */}
                <div className="flex flex-col gap-1.5">
                    <label className='text-sm font-semibold' htmlFor="password">{t("register.signUp.password")}</label>
                    <div className="relative w-full">
                        <input
                            id="password"
                            name="password"
                            value={user.password}
                            onChange={(e: React.ChangeEvent<HTMLInputElement>) => setUser({ ...user, password: e.target.value })}
                            className={`${inputStyle} pr-10`}
                            type={showPassword ? "text" : "password"}
                            placeholder='••••••••'
                            required
                        />
                        <div
                            onClick={() => setShowPassword(!showPassword)}
                            className="absolute right-3 top-3 cursor-pointer text-blue-500 hover:text-blue-400"
                        >
                            {showPassword ? <EyeSlashFill size={18} /> : <EyeFill size={18} />}
                        </div>
                    </div>
                </div>

                {/* Role Selection */}
                <div className="flex flex-col gap-1.5">
                    <label className='text-sm font-semibold' htmlFor="role">{t("register.signUp.i-am.iam")}</label>
                    <select
                        id="role"
                        value={user.doctorType}
                        name="role"
                        onChange={(e: React.ChangeEvent<HTMLSelectElement>) => setUser({ ...user, doctorType: e.target.value })}
                        className={inputStyle}
                    >
                        <option disabled>{t("register.signUp.i-am.choose")}</option>
                        <option value="visitor">{t("register.signUp.i-am.patient")}</option>
                        <option value="dentist">{t("register.signUp.i-am.doctor")}</option>
                    </select>
                </div>

                {/* Image Upload */}
                <div className="flex flex-col gap-1.5">
                    <label className='text-sm font-semibold' htmlFor="pic">{t("register.signUp.pic")}</label>
                    <input
                        id="pic"
                        className={`${inputStyle} file:mr-4 file:py-1 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-blue-600/20 file:text-blue-500 hover:file:bg-blue-600/30 cursor-pointer`}
                        type="file"
                        accept="image/*"
                        onChange={(e: React.ChangeEvent<HTMLInputElement>) => {
                            const file = e.target.files?.[0]
                            if (file) {
                                setImageFile(file)
                            }
                        }}
                    />
                </div>

                {/* Address */}
                <div className={`${user.doctorType === "dentist" ? "flex" : "hidden"} flex-col gap-1.5 col-span-1 md:col-span-2`}>
                    <label className='text-sm font-semibold' htmlFor="address">{t("register.signUp.address")}</label>
                    <input
                        id="address"
                        placeholder='Clinic address...'
                        value={user.doctorAddress}
                        className={inputStyle}
                        onChange={(e: React.ChangeEvent<HTMLInputElement>) => setUser({ ...user, doctorAddress: e.target.value })}
                    />
                </div>

                {/* Title */}
                <div className={`${user.doctorType === "dentist" ? "flex" : "hidden"} flex-col gap-1.5 col-span-1 md:col-span-2`}>
                    <label className='text-sm font-semibold' htmlFor="jobTitle">{t("register.signUp.jobTitle")}</label>
                    <textarea
                        id="jobTitle"
                        placeholder='Bachelor of dentistry...'
                        value={user.doctorTitle}
                        className={inputStyle}
                        rows={2}
                        onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) => setUser({ ...user, doctorTitle: e.target.value })}
                    />
                </div>

                {/* Bio */}
                <div className={`${user.doctorType === "dentist" ? "flex" : "hidden"} flex-col gap-1.5 col-span-1 md:col-span-2`}>
                    <label className='text-sm font-semibold' htmlFor="bio">{t("register.signUp.bio")}</label>
                    <textarea
                        id="bio"
                        placeholder='I am a dentist...'
                        value={user.doctorBio}
                        className={inputStyle}
                        rows={3}
                        onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) => setUser({ ...user, doctorBio: e.target.value })}
                    />
                </div>

                <button
                    onClick={handleCreate}
                    disabled={loading}
                    type="button"
                    className={`md:col-span-2 col-span-1 mt-2 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white font-bold py-3 rounded-xl transition-all shadow-lg cursor-pointer ${loading ? "opacity-50 cursor-not-allowed" : ""}`}
                >
                    {loading ? "..." : t("register.signUp.loginBtn")}
                </button>
            </form>

            <div className="flex mt-6 justify-center flex-col md:flex-row items-center gap-2 text-sm opacity-80">
                <p>{t("register.signUp.already")}</p>
                <button
                    type="button"
                    onClick={() => setForm("login")}
                    className='text-blue-500 font-bold hover:underline cursor-pointer'
                >
                    {t("register.signUp.login")}
                </button>
            </div>

            <article className={`fixed ${activeAlert ? "top-5" : "-top-full"} transition-all duration-300 left-1/2 w-11/12 md:w-[500px] text-center rounded-2xl border border-red-500 z-50 -translate-x-1/2 p-4 text-lg font-semibold text-red-500 shadow-2xl ${mode === "light" ? "bg-gray-200" : "bg-gray-900"}`}>
                {t("register.alert")}
            </article>
        </article>
    )
}