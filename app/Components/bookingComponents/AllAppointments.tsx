"use client"
import React, { useState } from 'react'
import { useThemeContext } from '../assets/contexts'
import { useTranslation } from 'react-i18next'
import AppointmentCard from './AppointmentCard'

import { NewAppointmentDraft } from '../assets/assets'

export default function AddAppointment() {
    const { mode } = useThemeContext()
    const { t } = useTranslation()

    const [statusFilter, setStatusFilter] = useState<string>('all')

    const selectClass = `px-4 py-2.5 rounded-xl border outline-none transition ${
        mode === "light"
            ? "bg-white text-black border-gray-300 focus:border-blue-600"
            : "bg-[#102034] text-white border-slate-700 focus:border-blue-500"
    }`

    const mockAppointments: NewAppointmentDraft[] = [
        {
            id: '1',
            address: 'سموحة - شارع فوزي معاذ',
            date: '2026-12-15',
            time: '18:00',
            hasOffer: true,
            price: 300,
            oldPrice: 400,
            newPrice: 300,
            discountPercentage: 25,
        },
        {
            id: '2',
            address: 'ستانلي - كورنيش الإسكندرية',
            date: '2026-12-16',
            time: '20:30',
            hasOffer: false,
            price: 350,
            oldPrice: null,
            newPrice: null,
            discountPercentage: 0,
        },
    ]

    return (
        <article className="w-full py-10 md:p-0 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <h3 className="text-3xl capitalize text-blue-600 font-bold">
                    {t('sideMenu.appointments') || 'Appointments'}
                </h3>

                <select
                    value={statusFilter}
                    onChange={(e) => setStatusFilter(e.target.value)}
                    className={selectClass}
                >
                    <option value="all">{t('allAppointments.all') || 'الكل'}</option>
                    <option value="available">{t('addAppointment.statusAvailable') || 'متاح (Available)'}</option>
                    <option value="booked">{t('addAppointment.statusBooked') || 'محجوز (Booked)'}</option>
                    <option value="completed">{t('addAppointment.statusCompleted') || 'مكتمل (Completed)'}</option>
                    <option value="cancelled">{t('addAppointment.statusCancelled') || 'ملغي (Cancelled)'}</option>
                    <option value="no_show">{t('addAppointment.statusNoShow') || 'لم يحضر (No Show)'}</option>
                </select>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {mockAppointments.map((item, i) => (
                    <AppointmentCard item={item} key={i} />
                ))}
            </div>
        </article>
    )
}