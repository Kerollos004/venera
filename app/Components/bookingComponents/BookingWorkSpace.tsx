"use client"
import React, { useState } from 'react'
import SideMenu, { SideMenuTab } from './SideMenu'
import BookingTabsLayout from './BookingTabsLayout'

export default function BookingWorkSpace({ doctorId }: { doctorId: string }) {
    const [activeTab, setActiveTab] = useState<SideMenuTab>('booked_appointments')

return (
    <main className="w-full min-h-screen flex">
        <SideMenu activeTab={activeTab} setActiveTab={setActiveTab} />
        <BookingTabsLayout activeTab={activeTab} doctorId={doctorId} />
    </main>
)
}