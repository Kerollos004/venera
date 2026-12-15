"use client"
import React from 'react'
import { SideMenuTab } from './SideMenu'
import Paitents from './Paitents'
import BookedAppointments from './BookedAppointments'
import AllAppointments from './AllAppointments'
import AddAppointments from './AddAppointments'

interface BookingTabsLayoutProps {
    activeTab: SideMenuTab
    doctorId?: string
}

export default function BookingTabsLayout({ activeTab }: BookingTabsLayoutProps) {
return (
    <section className="w-full md:w-[calc(100%-300px)] md:ms-[300px] min-h-screen p-5 transition-all">
        {activeTab === 'booked_appointments' && (
            <BookedAppointments/>
        )}

        {activeTab === 'my_appointments' && (
            <AllAppointments/>
        )}

        {activeTab === 'add_appointment' && (
            <AddAppointments/>
        )}

        {activeTab === 'patients' && (
            <Paitents/>
        )}
    </section>
)
}
