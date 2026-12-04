/* eslint-disable @typescript-eslint/no-explicit-any */
"use client"
import React, { useState } from 'react'
import { useOpenAddClinicContext, useThemeContext } from '../assets/contexts'
import { supabase } from '../assets/supabase-client'
import { BoxArrowLeft, CloudUpload, BuildingAdd } from 'react-bootstrap-icons'
import Image from 'next/image'
import { ClinicType } from '../assets/assets'
import { useTranslation } from 'react-i18next'
import "../../reacti18"

export default function AddClinicForm() {
    const { OpenAddClinic, setOpenAddClinic } = useOpenAddClinicContext()
    const { mode } = useThemeContext()
    const { t } = useTranslation()

    const [formData, setFormData] = useState({
        clinic_name: '',
        clinic_address: '',
        clinic_phone: '',
    })
    const [imageFile, setImageFile] = useState<File | null>(null)
    const [imagePreview, setImagePreview] = useState<string | null>(null)
    const [loading, setLoading] = useState(false)

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setFormData({ ...formData, [e.target.name]: e.target.value })
    }

    const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0]
        if (file) {
            setImageFile(file)
            setImagePreview(URL.createObjectURL(file))
        }
    }

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        setLoading(true)

        try {
            const { data: { user }, error: userError } = await supabase.auth.getUser()
            if (userError || !user) {
                throw new Error("يجب تسجيل الدخول أولاً لإنشاء عيادة")
            }

            let publicImageUrl = ''

            if (imageFile) {
                const fileExt = imageFile.name.split('.').pop()
                const fileName = `${user.id}-${Date.now()}.${fileExt}`
                const filePath = `logos/${fileName}`

                const { error: uploadError } = await supabase.storage
                    .from('images')
                    .upload(filePath, imageFile, {
                        cacheControl: '3600',
                        upsert: false,
                    })

                if (uploadError) {
                    console.log((`فشل رفع الصورة: ${uploadError.message}`))
                }

                const { data: urlData } = supabase.storage
                    .from('images')
                    .getPublicUrl(filePath)

                publicImageUrl = urlData.publicUrl
            }

            const newClinic: ClinicType = {
                clinic_name: formData.clinic_name,
                clinic_address: formData.clinic_address,
                clinic_phone: formData.clinic_phone,
                clinic_image: publicImageUrl,
                clinic_owner: user.id,
                clinic_doctors: [user.id],
            }

            const { error: insertError } = await supabase
                .from('clinics')
                .insert([newClinic])

            if (insertError) {
                throw new Error(`فشل حفظ بيانات العيادة: ${insertError.message}`)
            }

            setFormData({ clinic_name: '', clinic_address: '', clinic_phone: '' })
            setImageFile(null)
            setImagePreview(null)
            setOpenAddClinic(false)

        } catch (error: any) {
            console.error("Error adding clinic:", error)
        } finally {
            setLoading(false)
        }
    }

    const inputStyle = `w-full p-2.5 rounded-xl border outline-none transition-all duration-200 ${
        mode === "light"
            ? "bg-white border-gray-400 text-black focus:border-blue-600"
            : "bg-gray-900 border-gray-700 text-white focus:border-blue-500"
    }`

    return (
        <section
            className={`${
                OpenAddClinic ? "flex" : "hidden"
            } inset-0 z-50 fixed flex-col items-center justify-center px-4 py-10 bg-black/70 backdrop-blur-sm animate-fadeIn overflow-y-auto`}
        >
            <button
                type="button"
                onClick={() => setOpenAddClinic(false)}
                className="absolute top-6 left-6 z-10 hover:text-red-600 text-white cursor-pointer"
                title="Close"
            >
                <BoxArrowLeft size={24} />
            </button>

            <form
                onSubmit={handleSubmit}
                className={`md:w-[650px] w-full p-6 rounded-2xl border-b-4 border-r-4 border-r-blue-600 border-b-blue-600 shadow-2xl flex flex-col gap-4 ${
                    mode === "light" ? "bg-gray-200 text-black" : "bg-gray-800 text-white"
                }`}
            >
                <div className="flex items-center gap-2 border-b border-gray-600/30 pb-3 mb-1">
                    <BuildingAdd className="text-blue-500" size={26} />
                    <h2 className="text-xl font-bold">{t('clinics.add_clinic.title')}</h2>
                </div>

                {/* Clinic Name */}
                <div className="flex flex-col gap-1.5">
                    <label htmlFor="clinic_name" className="text-sm font-semibold">
                        {t('clinics.add_clinic.name_label')}
                    </label>
                    <input
                        id="clinic_name"
                        name="clinic_name"
                        type="text"
                        required
                        value={formData.clinic_name}
                        onChange={handleChange}
                        placeholder={t('clinics.add_clinic.name_placeholder')}
                        className={inputStyle}
                    />
                </div>

                {/* Clinic Address */}
                <div className="flex flex-col gap-1.5">
                    <label htmlFor="clinic_address" className="text-sm font-semibold">
                        {t('clinics.add_clinic.address_label')}
                    </label>
                    <input
                        id="clinic_address"
                        name="clinic_address"
                        type="text"
                        required
                        value={formData.clinic_address}
                        onChange={handleChange}
                        placeholder={t('clinics.add_clinic.address_placeholder')}
                        className={inputStyle}
                    />
                </div>

                {/* Clinic Phone */}
                <div className="flex flex-col gap-1.5">
                    <label htmlFor="clinic_phone" className="text-sm font-semibold">
                        {t('clinics.add_clinic.phone_label')}
                    </label>
                    <input
                        id="clinic_phone"
                        name="clinic_phone"
                        type="tel"
                        required
                        value={formData.clinic_phone}
                        onChange={handleChange}
                        placeholder={t('clinics.add_clinic.phone_placeholder')}
                        className={inputStyle}
                    />
                </div>

                {/* Clinic Logo */}
                <div className="flex flex-col gap-1.5">
                    <label className="text-sm font-semibold">{t('clinics.add_clinic.logo_label')}</label>
                    <label
                        htmlFor="clinic_image"
                        className={`flex flex-col items-center justify-center p-4 border-2 border-dashed rounded-xl cursor-pointer transition-all ${
                            mode === "light"
                                ? "border-gray-400 hover:border-blue-600 bg-white/50"
                                : "border-gray-600 hover:border-blue-500 bg-gray-900/50"
                        }`}
                    >
                        {imagePreview ? (
                            <Image
                                width={200}
                                height={200}
                                loading='lazy'
                                src={imagePreview}
                                alt="Logo Preview"
                                className="w-24 h-24 object-cover rounded-full border-2 border-blue-500"
                            />
                        ) : (
                            <div className="flex flex-col items-center gap-1 text-gray-400">
                                <CloudUpload size={30} className="text-blue-500" />
                                <span className="text-sm">{t('clinics.add_clinic.logo_upload')}</span>
                            </div>
                        )}
                        <input
                            id="clinic_image"
                            type="file"
                            accept="image/*"
                            onChange={handleImageChange}
                            className="hidden"
                        />
                    </label>
                </div>

                {/* Submit Button */}
                <button
                    type="submit"
                    disabled={loading}
                    className="mt-2 w-full py-3 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white font-bold transition-all cursor-pointer shadow-lg"
                >
                    {loading ? t('clinics.add_clinic.submitting') : t('clinics.add_clinic.submit')}
                </button>
            </form>
        </section>
    )
}