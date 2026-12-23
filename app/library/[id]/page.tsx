import React from 'react'
import Header from '@/app/Components/basiccomponents/Header' 
import Footer from '@/app/Components/basiccomponents/Footer'
import DoctorLibraryPage from '@/app/Components/profileviewcomponents/Library'
export default function page() {
    return (
        <>
            <Header />
            <DoctorLibraryPage/>
            <Footer/>
        </>
    )
}
