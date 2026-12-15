import React from 'react'
import type { Metadata } from "next";
import RegisterLayout from '../Components/registercomponents/RegisterLayout';
import Header from '../Components/basiccomponents/Header';
import Footer from '../Components/basiccomponents/Footer';
export const metadata: Metadata = {
  title: "Veneraup - فينيرا أب | نظام حجز وإدارة العيادات والمواعيد",
  description: "منصة فينيرا أب (Veneraup) المتكاملة لحجز المواعيد وإدارة العيادات والملفات الطبية بسهولة.",
  keywords: ["Veneraup", "فينيرا", "فينيرا أب", "حجز مواعيد", "إدارة عيادات"],
  alternates: {
    canonical: "https://veneraup.com",
  },
  openGraph: {
    title: "Veneraup - فينيرا أب | نظام حجز وإدارة العيادات",
    description: "منصة فينيرا أب المتكاملة للأطباء والمراكز لحجز المواعيد وإدارة العيادات.",
    url: "https://veneraup.com",
    siteName: "Veneraup - فينيرا أب",
    locale: "ar_EG",
    type: "website",
  },
};
export default function Login() {
    return (
    <>
      <Header />
      <main className='w-full min-h-screen flex items-center justify-center py-20  pt-20  px-3.5 md:px-10 ' >
          <RegisterLayout/>
      </main>
      <Footer/>
    </>
    )
}
