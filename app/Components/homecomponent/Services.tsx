/* eslint-disable @typescript-eslint/no-explicit-any */
"use client"
import { useTranslation } from "react-i18next"
import { useThemeContext } from "../assets/contexts"
import { motion, Variants } from "motion/react"
import { ShareFill, HospitalFill, PeopleFill } from "react-bootstrap-icons"

export default function Services() {
    const { mode } = useThemeContext()
    const { t } = useTranslation()
    const isLight = mode === "light"

    const boxesVariants: Variants = {
        hidden: { opacity: 0, y: 20 },
        visible: {
            opacity: 1,
            y: 0,
            transition: {
                staggerChildren: 0.2,
                type: "spring",     
                stiffness: 100 
            }
        }
    }

    const boxVariants: Variants = {
        hidden: { opacity: 0, y: 20 },
        visible: { 
            opacity: 1, 
            y: 0,
            transition: { duration: 0.4, ease: "easeOut" }
        }
    }

    return (
        <section className="px-3.5 md:px-10 py-12">
            <motion.h3
                initial={{ opacity: 0, y: -20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ amount: 0.5, once: true }}
                transition={{ duration: 0.5 }}
                className="text-3xl md:text-4xl capitalize   font-black text-blue-600 mb-6"
            >
                {t("services.serviceTitle") || "Services"}
            </motion.h3>

            <motion.article
                variants={boxesVariants}
                initial="hidden"
                whileInView="visible"
                viewport={{ amount: 0.3, once: true }}
                className="grid gap-6 grid-cols-1 md:grid-cols-2 lg:grid-cols-3"
            >
                {/* الخدمة الأولى */}
                <motion.article 
                    variants={boxVariants} 
                    whileHover={{ y: -5, scale: 1.01 }}
                    className={`p-6 rounded-3xl border-t-6 border-blue-600 shadow-lg transition-all duration-300 ${
                        isLight ? "bg-gray-300 text-black shadow-gray-200" : "bg-[#1e293b] text-white shadow-black/40"
                    }`}
                >
                    <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-600 text-white text-2xl shadow-md shadow-blue-600/30">
                        <ShareFill />
                    </div>
                    <h3 className="text-2xl font-bold mb-3 text-blue-500">
                        {t("services.firstService.title")}
                    </h3>
                    <p className={`text-sm leading-relaxed ${isLight ? "text-gray-600" : "text-slate-300"}`}>
                        {t("services.firstService.desc")}
                    </p>
                </motion.article>

                {/* الخدمة الثانية */}
                <motion.article 
                    variants={boxVariants} 
                    whileHover={{ y: -5, scale: 1.01 }}
                    className={`p-6 rounded-3xl border-t-6 border-blue-600 shadow-lg transition-all duration-300 ${
                        isLight ? "bg-gray-300 text-black shadow-gray-200" : "bg-[#1e293b] text-white shadow-black/40"
                    }`}
                >
                    <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-600 text-white text-2xl shadow-md shadow-blue-600/30">
                        <HospitalFill />
                    </div>
                    <h3 className="text-2xl font-bold mb-3 text-blue-500">
                        {t("services.secondService.title")}
                    </h3>
                    <p className={`text-sm leading-relaxed ${isLight ? "text-gray-600" : "text-slate-300"}`}>
                        {t("services.secondService.desc")}
                    </p>
                </motion.article>

                {/* الخدمة الثالثة */}
                <motion.article 
                    variants={boxVariants} 
                    whileHover={{ y: -5, scale: 1.01 }}
                    className={`p-6 rounded-3xl border-t-6 border-blue-600 shadow-lg transition-all duration-300 ${
                        isLight ? "bg-gray-300 text-black shadow-gray-200" : "bg-[#1e293b] text-white shadow-black/40"
                    }`}
                >
                    <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-600 text-white text-2xl shadow-md shadow-blue-600/30">
                        <PeopleFill />
                    </div>
                    <h3 className="text-2xl font-bold mb-3 text-blue-500">
                        {t("services.thirdService.title")}
                    </h3>
                    <p className={`text-sm leading-relaxed ${isLight ? "text-gray-600" : "text-slate-300"}`}>
                        {t("services.thirdService.desc")}
                    </p>
                </motion.article>
            </motion.article>
        </section>
    )
}