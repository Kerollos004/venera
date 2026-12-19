/* eslint-disable @typescript-eslint/no-explicit-any */
"use client"
import React, { useEffect } from 'react'
import Link from "next/link"
import { Hospital, Calendar3, Boxes, Grid1x2Fill, ArrowRight, ArrowLeft } from 'react-bootstrap-icons'
import { useThemeContext } from '../assets/contexts'
import "../../reacti18"
import { useTranslation } from 'react-i18next'
import { motion, Variants } from 'motion/react'
import { supabase } from '../assets/supabase-client'

type Product = {
    key: string
    icon: React.ElementType
    href?: string
    live: boolean
}

const PRODUCTS: Product[] = [
    { key: "venera", icon: Hospital, href: "/feed", live: true },
    { key: "soon1", icon: Calendar3, live: false },
    { key: "soon2", icon: Boxes, live: false },
    { key: "soon3", icon: Grid1x2Fill, live: false },
]

const textsVariants: Variants = {
    hidden: { opacity: 0, y: 40 },
    visible: {
        opacity: 1,
        y: 0,
        transition: { staggerChildren: 0.15, delayChildren: 0.2, type: "spring", stiffness: 90 },
    },
}

const textVariants: Variants = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.6, ease: "easeOut" } },
}

const gridVariants: Variants = {
    hidden: {},
    visible: { transition: { staggerChildren: 0.12, delayChildren: 0.3 } },
}

const cardVariants: Variants = {
    hidden: { opacity: 0, y: 30, scale: 0.95 },
    visible: { opacity: 1, y: 0, scale: 1, transition: { type: "spring", stiffness: 80, damping: 15 } },
}

export default function Hero() {
    const { mode } = useThemeContext()
    const { t, i18n } = useTranslation()
    const isLight = mode === "light"
    const isAr = i18n.language === "ar"
    const Arrow = isAr ? ArrowLeft : ArrowRight

    useEffect(() => {
        const { data: authListener } = supabase.auth.onAuthStateChange((_event, session) => {
            if (session) {
                window.history.replaceState({}, document.title, window.location.pathname)
            }
        })
        return () => authListener.subscription.unsubscribe()
    }, [])

    return (
        <section className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center w-full min-h-screen py-16 pt-28 px-4 md:px-10 relative overflow-hidden">


            {/* النصوص */}
            <motion.article
                initial="hidden"
                whileInView="visible"
                viewport={{ amount: 0.2, once: true }}
                variants={textsVariants}
                className="relative z-10 flex flex-col justify-center"
            >
                <motion.div variants={textVariants} className="mb-4 w-fit">
                    <span className="inline-flex items-center gap-2 rounded-full border border-blue-500/30 bg-gradient-to-r from-blue-600/10 to-indigo-600/10 px-4 py-1.5 text-sm font-bold text-blue-500 shadow-inner">
                        <span className="w-2 h-2 rounded-full bg-blue-500 animate-ping" />
                        {t("hero.badge")}
                    </span>
                </motion.div>

                <motion.h1 variants={textVariants} className="mb-5 text-4xl md:text-6xl font-black tracking-tight leading-[1.15] text-blue-600">
                    {t("hero.title")}
                </motion.h1>

                <motion.p variants={textVariants} className={`${isLight ? "text-gray-700" : "text-gray-300"} text-lg md:text-[20px] max-w-xl leading-relaxed font-normal`}>
                    {t("hero.description")}
                </motion.p>

                <motion.div variants={textVariants} className="mt-8 flex flex-wrap gap-4">
                    <Link
                        href="/feed"
                        className="group flex items-center gap-3 rounded-2xl bg-blue-600 px-7 py-3.5 text-white font-bold shadow-lg shadow-blue-600/30 hover:bg-blue-700 hover:shadow-blue-600/50 hover:-translate-y-0.5 transition-all duration-300"
                    >
                        {t("hero.btn1")} 
                        <span className="transition-transform duration-300 group-hover:translate-x-1 rtl:group-hover:-translate-x-1">
                            <Arrow />
                        </span>
                    </Link>
                    <Link
                        href="/pricing"
                        className={`rounded-2xl border px-7 py-3.5 font-bold transition-all duration-300 ${
                            isLight 
                                ? "border-blue-600 text-blue-600 hover:bg-blue-600 hover:text-white" 
                                : "border-blue-500/50 text-blue-400 hover:bg-blue-600 hover:border-blue-600 hover:text-white"
                        }`}
                    >
                        {t("hero.btn2")}
                    </Link>
                </motion.div>
            </motion.article>

            {/* كروت المنصات (Ecosystem Grid) */}
            <motion.div
                variants={gridVariants}
                initial="hidden"
                animate="visible"
                className="relative z-10 grid grid-cols-1 sm:grid-cols-2 gap-5"
            >
                {PRODUCTS.map((p) => {
                    const Icon = p.icon
                    const card = (
                        <motion.article
                            key={p.key}
                            variants={cardVariants}
                            whileHover={p.live ? { y: -8, scale: 1.02 } : undefined}
                            className={`h-full rounded-3xl border p-6 backdrop-blur-md transition-all duration-300
                            ${p.live 
                                ? isLight 
                                    ? "shadow-xl shadow-blue-600/10 hover:shadow-2xl hover:shadow-blue-600/20 border-blue-500/30 bg-white/95" 
                                    : "shadow-xl shadow-black/40 hover:shadow-2xl hover:shadow-blue-600/20 border-blue-500/30 bg-[#1e293b]/95" 
                                : isLight 
                                    ? "opacity-75 border-gray-200 bg-gray-50/80" 
                                    : "opacity-75 border-slate-800 bg-[#0f172a]/80"
                            }`}
                        >
                            <div className="mb-5 flex items-center justify-between">
                                <div className={`flex h-14 w-14 items-center justify-center rounded-2xl text-2xl shadow-md
                                    ${p.live 
                                        ? "bg-gradient-to-br from-blue-600 to-blue-700 text-white shadow-blue-600/30" 
                                        : isLight ? "bg-gray-200 text-gray-500" : "bg-[#1e293b] text-slate-400"}`}>
                                    <Icon />
                                </div>
                                <span className={`rounded-full px-3.5 py-1 text-xs font-extrabold tracking-wide uppercase shadow-sm
                                    ${p.live ? "bg-emerald-500/15 text-emerald-500 border border-emerald-500/20" : "bg-amber-500/15 text-amber-500 border border-amber-500/20"}`}>
                                    {p.live ? t("hero.status_live") : t("hero.status_soon")}
                                </span>
                            </div>
                            <h3 className={`mb-2 text-2xl font-bold tracking-tight ${p.live ? "text-blue-500" : isLight ? "text-gray-700" : "text-slate-300"}`}>
                                {t(`hero.products.${p.key}.name`)}
                            </h3>
                            <p className={`text-sm leading-relaxed ${isLight ? "text-gray-600" : "text-slate-400"}`}>
                                {t(`hero.products.${p.key}.desc`)}
                            </p>
                        </motion.article>
                    )

                    return p.live && p.href ? (
                        <Link key={p.key} href={p.href} className="block group">{card}</Link>
                    ) : (
                        <div key={p.key}>{card}</div>
                    )
                })}
            </motion.div>
        </section>
    )
}