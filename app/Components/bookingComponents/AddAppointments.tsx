"use client"
import React, { useState } from 'react'
import { useThemeContext } from '../assets/contexts'
import { useTranslation } from 'react-i18next'

import { NewAppointmentDraft } from '../assets/assets'

function calcDiscount(oldPrice: number | null, newPrice: number | null): number {
    if (!oldPrice || !newPrice || oldPrice <= 0 || newPrice >= oldPrice) return 0
    return Math.round(((oldPrice - newPrice) / oldPrice) * 100)
}

export default function AddAppointment() {
    const { mode } = useThemeContext()
    const { t } = useTranslation()

    const [appointment, setAppointment] = useState<NewAppointmentDraft>({
        id: '',
        address: '',
        date: '',
        time: '',
        hasOffer: false,
        price: null,
        oldPrice: null,
        newPrice: null,
        discountPercentage: 0,
    })

    const inputClass = `w-full px-4 py-2.5 rounded-xl border outline-none transition ${
        mode === "light"
            ? "bg-white text-black border-gray-300 focus:border-blue-600"
            : "bg-[#102034] text-white border-slate-700 focus:border-blue-500"
    }`

    const handleOldPriceChange = (value: string) => {
        const nextOld = value === '' ? null : Number(value)
        setAppointment((prev) => ({
            ...prev,
            oldPrice: nextOld,
            discountPercentage: calcDiscount(nextOld, prev.newPrice),
        }))
    }

    const handleNewPriceChange = (value: string) => {
        const nextNew = value === '' ? null : Number(value)
        setAppointment((prev) => ({
            ...prev,
            newPrice: nextNew,
            price: nextNew,
            discountPercentage: calcDiscount(prev.oldPrice, nextNew),
        }))
    }

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault()
    }

    return (
        <article className="w-full py-10 md:p-0 ">
            <h3 className="text-3xl capitalize text-blue-600 font-bold mb-5">
                {t('addAppointment.title') || 'add new appointment'}
            </h3>

            <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* العنوان / المكان */}
                <div className="flex flex-col gap-2 md:col-span-2">
                    <label className="font-medium capitalize">
                        {t('addAppointment.address') || 'appointment address'}
                    </label>
                    <input
                        type="text"
                        value={appointment.address}
                        onChange={(e) => setAppointment({ ...appointment, address: e.target.value })}
                        placeholder={t('addAppointment.addressPlaceholder') || 'مثال: سموحة - شارع فوزي معاذ'}
                        className={inputClass}
                    />
                </div>

                {/* التاريخ */}
                <div className="flex flex-col gap-2">
                    <label className="font-medium capitalize">
                        {t('addAppointment.date') || 'date'}
                    </label>
                    <input
                        type="date"
                        value={appointment.date}
                        onChange={(e) => setAppointment({ ...appointment, date: e.target.value })}
                        className={inputClass}
                    />
                </div>

                {/* الوقت */}
                <div className="flex flex-col gap-2">
                    <label className="font-medium capitalize">
                        {t('addAppointment.time') || 'time'}
                    </label>
                    <input
                        type="time"
                        value={appointment.time}
                        onChange={(e) => setAppointment({ ...appointment, time: e.target.value })}
                        className={inputClass}
                    />
                </div>

                {/* هل عليه أوفر؟ */}
                <div className={`md:col-span-2 p-4 rounded-2xl border space-y-4 ${
                    mode === "light" ? "bg-gray-50 border-gray-300" : "bg-[#102034]/70 border-slate-700"
                }`}>
                    <span>{t('addAppointment.hasOffer') || 'هل عليه أوفر؟'}</span>
                    <label className="flex items-center gap-3 cursor-pointer select-none font-semibold">
                        <input
                            type="checkbox"
                            checked={appointment.hasOffer}
                            onChange={(e) =>
                                setAppointment((prev) => ({
                                    ...prev,
                                    hasOffer: e.target.checked,
                                    discountPercentage: e.target.checked
                                        ? calcDiscount(prev.oldPrice, prev.newPrice)
                                        : 0,
                                }))
                            }
                            className="w-4 h-4 accent-blue-600 cursor-pointer"
                        />
                    </label>

                    {!appointment.hasOffer ? (
                        <div className="flex flex-col gap-2 max-w-sm">
                            <label className="text-sm font-medium">
                                {t('addAppointment.price') || 'سعر الكشف'}
                            </label>
                            <input
                                type="number"
                                min="0"
                                step="any"
                                value={appointment.price ?? ''}
                                onChange={(e) =>
                                    setAppointment({
                                        ...appointment,
                                        price: e.target.value === '' ? null : Number(e.target.value),
                                    })
                                }
                                placeholder=" 300"
                                className={inputClass}
                            />
                        </div>
                    ) : (
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 items-end">
                            <div className="flex flex-col gap-2">
                                <label className="text-sm font-medium">
                                    {t('addAppointment.oldPrice') || 'السعر القديم'}
                                </label>
                                <input
                                    type="number"
                                    min="0"
                                    step="any"
                                    value={appointment.oldPrice ?? ''}
                                    onChange={(e) => handleOldPriceChange(e.target.value)}
                                    placeholder="400"
                                    className={inputClass}
                                />
                            </div>

                            <div className="flex flex-col gap-2">
                                <label className="text-sm font-medium">
                                    {t('addAppointment.newPrice') || 'السعر الجديد (بعد الأوفر)'}
                                </label>
                                <input
                                    type="number"
                                    min="0"
                                    step="any"
                                    value={appointment.newPrice ?? ''}
                                    onChange={(e) => handleNewPriceChange(e.target.value)}
                                    placeholder=" 300"
                                    className={inputClass}
                                />
                            </div>

                            <div className={`px-4 py-2.5 rounded-xl border text-center font-bold ${
                                appointment.discountPercentage > 0
                                    ? "bg-emerald-600/15 border-emerald-500 text-emerald-500"
                                    : mode === "light"
                                        ? "bg-gray-200 border-gray-300 text-gray-600"
                                        : "bg-slate-800 border-slate-700 text-gray-400"
                            }`}>
                                {t('addAppointment.discount') || 'نسبة الأوفر'}: {appointment.discountPercentage}%
                            </div>
                        </div>
                    )}
                </div>

                {/* زرار الإضافة */}
                <div className="md:col-span-2 pt-2">
                    <button
                        type="submit"
                        className="px-6 py-3 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold transition cursor-pointer"
                    >
                        {t('addAppointment.submit') || 'إضافة ميعاد'}
                    </button>
                </div>
            </form>
        </article>
    )
}