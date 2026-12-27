/* eslint-disable @typescript-eslint/no-explicit-any */
"use client"
import React, { useEffect, useRef, useState } from "react"
import Image from "next/image"
import type { Swiper as SwiperType } from "swiper"
import { Swiper, SwiperSlide } from "swiper/react"
import { FreeMode, Mousewheel } from "swiper/modules"
import "swiper/css"
import "swiper/css/free-mode"

import { ArrowLeft, ArrowRight, X } from "react-bootstrap-icons"
import { useOpenGalleryContext, useSelectedPostContext } from "../assets/contexts"
import subImg from "../../../public/images/doc-removebg-preview.png"

export default function Gallery({ images, id }: { images: string[]; id?: string }) {
    const { openGallery, setOpenGallery } = useOpenGalleryContext()
    const { selectedPost } = useSelectedPostContext()
    const [currentIndex, setCurrentIndex] = useState<number>(0)
    const thumbsSwiperRef = useRef<SwiperType | null>(null)

    const isOpen = Boolean(openGallery && selectedPost === id)
    const imageArray = Array.isArray(images) ? images.filter(Boolean) : []
    const total = imageArray.length

    const handleClose = () => {
        setOpenGallery(false)
        setCurrentIndex(0)
    }

    const handlePrev = () => {
        if (total <= 1) return
        setCurrentIndex((prev) => (prev === 0 ? total - 1 : prev - 1))
    }

    const handleNext = () => {
        if (total <= 1) return
        setCurrentIndex((prev) => (prev === total - 1 ? 0 : prev + 1))
    }

    // مزامنة شريط الصور المصغرة مع الصورة الحالية
    useEffect(() => {
        if (!isOpen || !thumbsSwiperRef.current) return
        thumbsSwiperRef.current.slideTo(currentIndex, 250)
    }, [currentIndex, isOpen])

    // دعم الكيبورد (Escape / يمين / شمال) + منع سكرول الخلفية
    useEffect(() => {
        if (!isOpen) return
        const prevOverflow = document.body.style.overflow
        document.body.style.overflow = "hidden"

        const onKeyDown = (e: KeyboardEvent) => {
            if (e.key === "Escape") handleClose()
            if (e.key === "ArrowLeft") handlePrev()
            if (e.key === "ArrowRight") handleNext()
        }
        window.addEventListener("keydown", onKeyDown)

        return () => {
            document.body.style.overflow = prevOverflow
            window.removeEventListener("keydown", onKeyDown)
        }
    }, [isOpen, total])

    if (!isOpen) return null

    const activeSrc = imageArray[currentIndex] || subImg

    return (
        <section
            dir="rtl"
            onClick={handleClose}
            className="fixed inset-0 z-50 flex flex-col items-center justify-between w-full h-dvh overflow-hidden bg-black/92 backdrop-blur-md p-3 sm:p-6 md:p-8 select-none"
        >
            {/* الشريط العلوي: عداد الصور + زر الإغلاق */}
            <div
                onClick={(e) => e.stopPropagation()}
                className="w-full max-w-5xl flex items-center justify-between z-20"
            >
                <span className="px-3.5 py-1.5 rounded-full text-xs sm:text-sm font-semibold bg-white/10 text-slate-100 border border-white/15 backdrop-blur-sm">
                    {total > 0 ? `${currentIndex + 1} / ${total}` : "0 / 0"}
                </span>

                <button
                    type="button"
                    onClick={handleClose}
                    aria-label="إغلاق المعرض"
                    className="w-10 h-10 rounded-full bg-slate-800/90 hover:bg-red-600/90 text-white flex items-center justify-center transition shadow-lg border border-white/10 cursor-pointer"
                >
                    <X size={22} />
                </button>
            </div>

            {/* منطقة الصورة الرئيسية + أزرار التنقل */}
            <div
                onClick={(e) => e.stopPropagation()}
                className="relative w-full max-w-5xl flex-1 min-h-0 my-4 flex items-center justify-center gap-2 sm:gap-4"
            >
                {total > 1 && (
                    <button
                        type="button"
                        onClick={handlePrev}
                        aria-label="الصورة السابقة"
                        className="shrink-0 w-10 h-10 sm:w-12 sm:h-12 rounded-full bg-blue-600/90 hover:bg-blue-500 active:scale-95 flex items-center justify-center text-xl text-white shadow-lg shadow-blue-950/50 transition cursor-pointer"
                    >
                        <ArrowLeft />
                    </button>
                )}

                <div className="relative flex-1 h-full max-h-[68vh] rounded-3xl overflow-hidden border border-blue-500/40 bg-slate-950/90 shadow-2xl shadow-black/60">
                    <Image
                        src={activeSrc}
                        alt={`صورة الحالة ${currentIndex + 1}`}
                        fill
                        sizes="(max-width: 768px) 92vw, 900px"
                        priority
                        className="object-contain p-2 sm:p-4 transition-opacity duration-200"
                    />
                </div>

                {total > 1 && (
                    <button
                        type="button"
                        onClick={handleNext}
                        aria-label="الصورة التالية"
                        className="shrink-0 w-10 h-10 sm:w-12 sm:h-12 rounded-full bg-blue-600/90 hover:bg-blue-500 active:scale-95 flex items-center justify-center text-xl text-white shadow-lg shadow-blue-950/50 transition cursor-pointer"
                    >
                        <ArrowRight />
                    </button>
                )}
            </div>

            {/* شريط الصور المصغرة (Swiper) */}
            <div
                onClick={(e) => e.stopPropagation()}
                className="w-full max-w-4xl z-20"
            >
                {total > 0 && (
                    <Swiper
                        dir="ltr"
                        modules={[FreeMode, Mousewheel]}
                        onSwiper={(swiper) => {
                            thumbsSwiperRef.current = swiper
                        }}
                        spaceBetween={10}
                        slidesPerView="auto"
                        freeMode={{ enabled: true, sticky: false }}
                        mousewheel={{ forceToAxis: true }}
                        observer
                        observeParents
                        watchOverflow
                        className="w-full px-1 py-2"
                    >
                        {imageArray.map((img: string, index: number) => {
                            const active = currentIndex === index
                            return (
                                <SwiperSlide key={`${img}-${index}`} className="!w-auto">
                                    <button
                                        type="button"
                                        onClick={() => setCurrentIndex(index)}
                                        aria-label={`عرض الصورة ${index + 1}`}
                                        className={`relative w-16 h-16 sm:w-20 sm:h-20 rounded-2xl overflow-hidden border-2 transition-all duration-200 cursor-pointer ${
                                            active
                                                ? "border-blue-400 ring-2 ring-blue-500/50 scale-105 opacity-100"
                                                : "border-slate-700 opacity-65 hover:opacity-100 hover:border-blue-500/60"
                                        }`}
                                    >
                                        <Image
                                            src={img}
                                            alt={`مصغرة ${index + 1}`}
                                            width={160}
                                            height={160}
                                            className="w-full h-full object-cover"
                                        />
                                    </button>
                                </SwiperSlide>
                            )
                        })}
                    </Swiper>
                )}
            </div>
        </section>
    )
}