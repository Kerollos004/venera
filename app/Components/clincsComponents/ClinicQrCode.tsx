/* eslint-disable @typescript-eslint/no-explicit-any */
"use client"
import React from 'react'
import { QRCodeCanvas } from 'qrcode.react' 
import { ClinicType } from '../assets/assets'
import { useThemeContext } from '../assets/contexts'
import "../../reacti18"
import { useTranslation } from 'react-i18next'

export default function DashboardClinicQRCode({ clinicId }: { clinicId: string  }) {
    const { mode } = useThemeContext()
    const clinicUrl = `https://www.veneraup.com/clinics/${clinicId}`
    const { t } = useTranslation()

    return (
        <div className={`flex flex-col items-center text-center justify-center p-6 rounded-3xl shadow-md border-b-8 border-blue-600 ${
            mode === "light" ? "bg-gray-300 text-black" : "text-white bg-[#1e293b]"
        }`}>
            <h3 className='text-2xl font-bold mb-2 text-blue-600'>
                {t('clinics.clinic_qr.title') || "Clinic QR Code"}
            </h3>
            <p className='text-sm text-center mb-4 text-gray-600 dark:text-gray-300'>
                {t('clinics.clinic_qr.subtitle') || "Scan this QR code to visit the official clinic page"}
            </p>
            
            <div className="bg-white p-3 rounded-2xl shadow-md mb-4 flex items-center justify-center">
                <QRCodeCanvas 
                    id="clinic-qr-code"
                    value={clinicUrl} 
                    size={180} 
                    bgColor={"#ffffff"}
                    fgColor={"#000000"}
                    level={"H"} 
                />
            </div>

            <span className='text-xs bg-blue-950/50 px-3.5 py-1.5 rounded-full border border-blue-600/30 break-all text-center text-blue-300 mb-2'>
                {clinicUrl}
            </span>
        </div>
    )
}