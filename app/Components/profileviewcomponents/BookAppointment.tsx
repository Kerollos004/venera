"use client"
import React, { useState } from 'react'
import { Drawer, DrawerContent, DrawerHeader, DrawerTitle } from '@/components/ui/drawer'
import { useOpenBookingContext, useThemeContext } from '../assets/contexts'

export default function BookAppointment() {
    const { OpenBooking, setOpenBooking } = useOpenBookingContext()
    const { mode } = useThemeContext()

    // Booking form states
    const [patientName, setPatientName] = useState("")
    const [diseaseType, setDiseaseType] = useState("")
    const [notes, setNotes] = useState("")
    const [loading, setLoading] = useState(false)

    const examinationFee = 300 // Base examination fee
    const platformFee = 50     // Venera platform fee

    const handleSubmitBooking = (e: React.FormEvent) => {
        e.preventDefault()
        setLoading(true)

        // Here you will connect to Supabase to insert the appointment into the appointments table
        setTimeout(() => {
            alert("Booking request sent successfully!")
            setLoading(false)
            setOpenBooking(false)
            // Reset fields
            setPatientName("")
            setDiseaseType("")
            setNotes("")
        }, 1500)
    }

    return (
        <Drawer 
            open={OpenBooking} 
            onOpenChange={setOpenBooking}
        >
            <DrawerContent className={`overflow-y-auto [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden py-3 min-h-[85vh] ${mode === "light" ? "bg-gray-100 text-black" : "bg-[#102034] text-white border-gray-800"}`}>
                <div className="flex justify-center my-3">
                    <div className="w-[300px] h-1.5 rounded-full bg-blue-500/50"></div>
                </div>
                <DrawerHeader>
                    <DrawerTitle className="mb-2 capitalize text-center text-3xl font-bold text-blue-600">
                        Book New Appointment
                    </DrawerTitle>
                </DrawerHeader>
                
                <div className="p-6 overflow-y-auto [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden">
                    <form onSubmit={handleSubmitBooking} className="space-y-4 max-w-md mx-auto">
                        {/* Patient Name */}
                        <div>
                            <label className="block text-sm font-bold mb-1.5">Patient Name</label>
                            <input 
                                type="text"
                                placeholder="Enter your full name..."
                                value={patientName}
                                onChange={(e) => setPatientName(e.target.value)}
                                required
                                className={`w-full p-3 rounded-xl border focus:outline-none focus:border-blue-600 ${
                                    mode === "light" ? "bg-white border-gray-300 text-black" : "bg-gray-800 border-gray-700 text-white"
                                }`}
                            />
                        </div>

                        {/* Disease Type / Diagnosis */}
                        <div>
                            <label className="block text-sm font-bold mb-1.5">Diagnosis / Case Type</label>
                            <input 
                                type="text"
                                placeholder="e.g., Routine checkup, toothache, veneers..."
                                value={diseaseType}
                                onChange={(e) => setDiseaseType(e.target.value)}
                                required
                                className={`w-full p-3 rounded-xl border focus:outline-none focus:border-blue-600 ${
                                    mode === "light" ? "bg-white border-gray-300 text-black" : "bg-gray-800 border-gray-700 text-white"
                                }`}
                            />
                        </div>

                        {/* Additional Notes */}
                        <div>
                            <label className="block text-sm font-bold mb-1.5">Additional Notes (Optional)</label>
                            <textarea 
                                placeholder="Any details or notes you want to tell the doctor..."
                                value={notes}
                                onChange={(e) => setNotes(e.target.value)}
                                rows={3}
                                className={`w-full p-3 rounded-xl border focus:outline-none focus:border-blue-600 resize-none ${
                                    mode === "light" ? "bg-white border-gray-300 text-black" : "bg-gray-800 border-gray-700 text-white"
                                }`}
                            />
                        </div>

                        {/* Cost Summary */}
                        <div className={`p-4 rounded-2xl border space-y-2 ${mode === "light" ? "bg-white border-gray-200" : "bg-[#1e293b] border-gray-700"}`}>
                            <div className="flex justify-between text-sm">
                                <span>Examination Fee</span>
                                <span className="font-bold">{examinationFee} EGP</span>
                            </div>
                            <div className="flex justify-between text-sm">
                                <span>Venera Platform Fee</span>
                                <span className="font-bold">{platformFee} EGP</span>
                            </div>
                            <hr className="border-gray-500/30 my-1" />
                            <div className="flex justify-between text-base font-bold text-blue-500">
                                <span>Total Payment</span>
                                <span>{examinationFee + platformFee} EGP</span>
                            </div>
                        </div>

                        {/* Confirm Button */}
                        <button
                            type="submit"
                            disabled={loading}
                            className="w-full py-3.5 bg-blue-600 text-white rounded-xl font-bold text-lg hover:bg-blue-700 transition shadow-lg cursor-pointer disabled:opacity-50 mt-4"
                        >
                            {loading ? "Confirming Booking..." : "Confirm Appointment"}
                        </button>
                    </form>
                </div>
            </DrawerContent>
        </Drawer>
    )
}
