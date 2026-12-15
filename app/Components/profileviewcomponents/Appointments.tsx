/* eslint-disable @typescript-eslint/no-explicit-any */
"use client"
import React from 'react'
import { useOpenBookingContext, useThemeContext } from '../assets/contexts'
import { CalendarEvent, Clock, GeoAlt } from 'react-bootstrap-icons'
import BookAppointment from './BookAppointment'

export default function BookingCard() {
    const { mode } = useThemeContext()
    const { setOpenBooking } = useOpenBookingContext()

    const mapQuery = encodeURIComponent("Alexandria, Egypt");
    const googleMapsUrl = `https://www.google.com/maps/search/?api=1&query=${mapQuery}`;

    return (
        <article className={`p-5 rounded-3xl shadow-lg border transition duration-300 hover:shadow-xl max-w-sm ${
            mode === "light" 
                ? "bg-white border-gray-200 text-black" 
                : "bg-[#102034] border-gray-700 text-white"
        }`}>
            {/* تاريخ الحجز */}
            <div className="flex items-center gap-2.5 mb-3">
                <div className="p-2 rounded-xl bg-blue-600/10 text-blue-600">
                    <CalendarEvent size={18} />
                </div>
                <h3 className="text-lg font-bold">25 / Dec</h3>
            </div>

            {/* وقت الحجز */}
            <div className="flex items-center gap-2.5 mb-3">
                <div className="p-2 rounded-xl bg-blue-600/10 text-blue-600">
                    <Clock size={18} />
                </div>
                <h3 className="text-sm font-semibold opacity-80">4:30 pm</h3>
            </div>

            {/* المكان أو المدينة (رابط يفتح جوجل مابس) */}
            <div className="flex items-center gap-2.5 mb-5">
                <div className="p-2 rounded-xl bg-blue-600/10 text-blue-600">
                    <GeoAlt size={18} />
                </div>
                <a 
                    href={googleMapsUrl} 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="text-sm font-semibold text-blue-500 hover:underline cursor-pointer"
                >
                    Alexandria
                </a>
            </div>

            {/* زر الحجز */}
            <button
                onClick={() => {
                    setOpenBooking(true)
                }}
                className="w-full py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-bold text-sm transition shadow-md cursor-pointer">
                Book Appointment
            </button>

            <BookAppointment/>

        </article>
    )
}