/* eslint-disable @typescript-eslint/no-explicit-any */
/* eslint-disable react-hooks/set-state-in-effect */
"use client"
import React, { useState, useEffect } from 'react'
import { supabase } from '../assets/supabase-client'
import Image from 'next/image'
import subClinic from "../../../public/images/images (9).png"
import { useThemeContext } from '../assets/contexts'
import { useTranslation } from 'react-i18next'
import "../../reacti18"

export default function UpdateClinic({ clinicId }: { clinicId: string }) {
    const { mode } = useThemeContext()
    const { t } = useTranslation()

    const [clinicName, setClinicName] = useState("")
    const [clinicImage, setClinicImage] = useState("")
    const [imageFile, setImageFile] = useState<File | null>(null)
    const [imagePreview, setImagePreview] = useState("")
    const [loading, setLoading] = useState(false)
    const [successMessage, setSuccessMessage] = useState("")

    // جلب بيانات العيادة الحالية (الاسم والصورة)
    const fetchClinicData = async () => {
        if (!clinicId) return;

        const { data, error } = await supabase
            .from("clinics")
            .select("clinic_name, clinic_image")
            .eq("id", clinicId)
            .maybeSingle();

        if (!error && data) {
            setClinicName(data.clinic_name || "");
            setClinicImage(data.clinic_image || "");
            setImagePreview(data.clinic_image || "");
        }
    }

    useEffect(() => {
        fetchClinicData()
    }, [clinicId])

    // التعامل مع اختيار صورة جديدة
    const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            setImageFile(file);
            setImagePreview(URL.createObjectURL(file));
        }
    }

    // حفظ التعديلات وتحديث الداتابيز
    const handleUpdateClinic = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!clinicId) return;

        setLoading(true);
        let uploadedImageUrl = clinicImage;

        try {
            // لو اليوزر اختار صورة جديدة، نرفعها على Supabase Storage
            if (imageFile) {
                const fileExt = imageFile.name.split('.').pop();
                const fileName = `clinic_${clinicId}_${Date.now()}.${fileExt}`;
                const filePath = `${fileName}`;

                const { error: uploadError } = await supabase.storage
                    .from('images')
                    .upload(filePath, imageFile);

                if (uploadError) {
                    console.error("Error uploading image:", uploadError.message);
                } else {
                    const { data: publicUrlData } = supabase.storage
                        .from('images')
                        .getPublicUrl(filePath);

                    uploadedImageUrl = publicUrlData.publicUrl;
                }
            }

            // تحديث بيانات العيادة في جدول clinics
            const { error: updateError } = await supabase
                .from('clinics')
                .update({
                    clinic_name: clinicName,
                    clinic_image: uploadedImageUrl
                })
                .eq('id', clinicId);

            if (updateError) {
                console.error("Error updating clinic:", updateError.message);
            } else {
                setSuccessMessage(t("clinics.update_clinic.update_success") || "Clinic updated successfully!");
                setTimeout(() => {
                    setSuccessMessage("");
                    window.location.reload();
                }, 1500);
            }
        } catch (err) {
            console.error("Unexpected error:", err);
        } finally {
            setLoading(false);
        }
    }

    return (
        <div className={`p-6 shadow-md border-b-8 border-blue-600 rounded-3xl ${mode === "light" ? "bg-gray-300 text-black" : "bg-[#1e293b] text-white"}`}>
            <h2 className="text-2xl font-bold text-blue-600 mb-6 text-center">
                {t("clinics.update_clinic.update_title") || "Update Clinic Profile"}
            </h2>

            {successMessage && (
                <div className="mb-4 p-3 bg-green-600 text-white text-center rounded-xl font-semibold shadow-md">
                    {successMessage}
                </div>
            )}

            <form onSubmit={handleUpdateClinic} className="space-y-5">
                {/* معاينة صورة العيادة */}
                <div className="flex flex-col items-center justify-center gap-3">
                    <div className="relative w-28 h-28 rounded-full border-4 border-blue-600 overflow-hidden shadow-md">
                        <Image
                            src={imagePreview || subClinic}
                            alt="Clinic Logo"
                            fill
                            className="object-cover"
                        />
                    </div>
                    <label className="cursor-pointer bg-blue-600 text-white px-4 py-2 rounded-xl text-sm font-semibold hover:bg-blue-700 transition shadow">
                        {t("clinics.update_clinic.change_image") || "Change Clinic Image"}
                        <input 
                            type="file" 
                            accept="image/*" 
                            onChange={handleImageChange} 
                            className="hidden" 
                        />
                    </label>
                </div>

                {/* تعديل اسم العيادة */}
                <div>
                    <label className="block text-sm font-bold mb-2">
                        {t("clinics.update_clinic.clinic_name_label") || "Clinic Name"}
                    </label>
                    <input
                        type="text"
                        value={clinicName}
                        onChange={(e) => setClinicName(e.target.value)}
                        required
                        className={`w-full p-3 rounded-xl border focus:outline-none focus:border-blue-600 ${
                            mode === "light" ? "bg-gray-100 border-gray-300 text-black" : "bg-gray-800 border-gray-700 text-white"
                        }`}
                        placeholder="Enter clinic name..."
                    />
                </div>

                {/* زر الحفظ */}
                <button
                    type="submit"
                    disabled={loading}
                    className="w-full py-3 bg-blue-600 text-white rounded-xl font-bold text-lg hover:bg-blue-700 transition shadow-lg cursor-pointer disabled:opacity-50"
                >
                    {loading ? (t("clinics.update_clinic.saving") || "Saving...") : (t("clinics.update_clinic.save_changes") || "Save Changes")}
                </button>
            </form>
        </div>
    )
}   