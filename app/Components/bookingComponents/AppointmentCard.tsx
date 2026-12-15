"use client"
import React from 'react'
import { useThemeContext } from '../assets/contexts'
import { useTranslation } from 'react-i18next'
import { NewAppointmentDraft } from '../assets/assets'



export default function AppointmentCard({item}:{item:NewAppointmentDraft}) {
    const { mode } = useThemeContext()
    const { t } = useTranslation()

    const cardClass = `p-4 rounded-2xl border transition flex flex-col justify-between gap-3 ${
        mode === "light"
            ? "bg-white text-black border-gray-300 shadow-xs"
            : "bg-[#102034] text-white border-slate-700"
    }`

    return (
                        <div key={item.id} className={cardClass}>
                    <div className="flex items-start justify-between gap-2">
                        <div>
                            <p className="font-bold text-base text-blue-500">
                                {item.address || (t('addAppointment.address') || 'appointment address')}
                            </p>
                            <p className="text-xs opacity-75 mt-1">
                                {item.date || '--/--/----'} • {item.time || '--:--'}
                            </p>
                        </div>

                        {item.hasOffer && item.discountPercentage > 0 && (
                            <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-emerald-600/15 text-emerald-500 border border-emerald-500/40 shrink-0">
                                {item.discountPercentage}% OFF
                            </span>
                        )}
                    </div>

                    <div className="flex items-center justify-between pt-3 border-t border-slate-700/30 text-sm">
                        <span className="text-xs opacity-75">
                            {t('addAppointment.price') || 'سعر الكشف'}
                        </span>

                        {item.hasOffer ? (
                            <div className="flex items-center gap-2 font-bold">
                                {item.oldPrice !== null && (
                                    <span className="text-xs line-through opacity-60">
                                        {item.oldPrice}
                                    </span>
                                )}
                                <span className="text-emerald-500">
                                    {item.newPrice ?? item.price ?? 0}
                                </span>
                            </div>
                        ) : (
                            <span className="font-bold">
                                {item.price ?? 0}
                            </span>
                        )}
                    </div>
                </div>
    )
}
