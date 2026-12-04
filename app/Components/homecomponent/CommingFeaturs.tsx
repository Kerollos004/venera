/* eslint-disable @typescript-eslint/no-explicit-any */
"use client"
import { useTranslation } from "react-i18next"
import { useThemeContext } from "../assets/contexts"
import { motion, Variants } from "motion/react"
import { CalendarCheck, FileMedical, Cart3 } from "react-bootstrap-icons"

export default function UpcomingUpdates() {
    const { mode } = useThemeContext()
    const { t } = useTranslation()
    const isLight = mode === "light"

    const boxsVariants: Variants = {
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
        hidden: { opacity: 0, y: 25 },
        visible: { opacity: 1, y: 0, transition: { duration: 0.5, ease: "easeOut" } }
    }

    return (
        <section className="px-3.5 md:px-10 py-5 pb-12 relative overflow-hidden">
            {/* عنوان القسم */}
            <motion.div
                initial={{ opacity: 0, y: -20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ amount: 0.5, once: true }}
                transition={{ duration: 0.6 }}
                className="mb-8"
            >
                <h3 className="text-3xl md:text-4xl font-black text-blue-600 tracking-tight">
                    {t("upcoming_updates.section_title") || "إيه اللي جاهز وجاي في الطريق؟"}
                </h3>
                <p className={`mt-2 text-base md:text-lg max-w-2xl ${isLight ? "text-black" : "text-white"}`}>
                    {t("upcoming_updates.section_subtitle") || "بنطور منظومة متكاملة تخدم طبيب الأسنان والعيادة من مكان واحد."}
                </p>
            </motion.div>

            {/* الكروت الحركية */}
            <motion.article
                variants={boxsVariants}
                initial="hidden"
                whileInView="visible"
                viewport={{ amount: 0.3, once: true }}
                className="grid gap-6 grid-cols-1 md:grid-cols-2 lg:grid-cols-3"
            >
                {/* كارت 1: حجوزات العيادات */}
                <motion.article 
                    variants={boxVariants} 
                    whileHover={{ y: -6, scale: 1.02 }}
                    className={`p-6 rounded-3xl border-t-6 border-blue-600 shadow-lg transition-all duration-300 ${
                        isLight ? "bg-gray-300 text-black " : "bg-[#1e293b] text-white shadow-black/40"
                    }`}
                >
                    <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-600 text-white text-2xl shadow-md shadow-blue-600/30">
                        <CalendarCheck />
                    </div>
                    <h3 className="text-3xl font-bold mb-2.5 text-blue-600">
                        {t("upcoming_updates.features.f1.title") || "نظام حجز العيادات الذكي"}
                    </h3>
                    <p className={`leading-relaxed ${isLight ? "text-black" : "text-white"}`}>
                        {t("upcoming_updates.features.f1.desc") || "إدارة مواعيد المرضى، الحجوزات، وتنظيم جدول العيادة بكل سهولة وبدون أي زحمة."}
                    </p>
                </motion.article>

                {/* كارت 2: الملف الطبي الذكي */}
                <motion.article 
                    variants={boxVariants} 
                    whileHover={{ y: -6, scale: 1.02 }}
                    className={`p-6 rounded-3xl border-t-6 border-blue-600 shadow-lg transition-all duration-300 ${
                        isLight ? "bg-gray-300 text-black " : "bg-[#1e293b] text-white "
                    }`}
                >
                    <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-600 text-white text-2xl shadow-md shadow-blue-600/30">
                        <FileMedical />
                    </div>
                    <h3 className="text-3xl font-bold mb-2.5 text-blue-600">
                        {t("upcoming_updates.features.f2.title") || "الملف الطبي الذكي للحالات"}
                    </h3>
                    <p className={` leading-relaxed ${isLight ? "text-black" : "text-white"}`}>
                        {t("upcoming_updates.features.f2.desc") || "أرشفة الأشعة، صور الحالات، وخطط العلاج في مكان واحد مشفر وآمن تماماً."}
                    </p>
                </motion.article>

                {/* كارت 3: متجر الأسنان Dental Store */}
                <motion.article 
                    variants={boxVariants} 
                    whileHover={{ y: -6, scale: 1.02 }}
                    className={`p-6 rounded-3xl border-t-6 border-blue-600 shadow-lg transition-all duration-300 ${
                        isLight ? "bg-gray-300 text-black " : "bg-[#1e293b] text-white "
                    }`}
                >
                    <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-600 text-white text-2xl shadow-md shadow-blue-600/30">
                        <Cart3 />
                    </div>
                    <h3 className="text-3xl font-bold mb-2.5 text-blue-600">
                        {t("upcoming_updates.features.f3.title") || "متجر مستلزمات الأسنان (Dental Store)"}
                    </h3>
                    <p className={` leading-relaxed ${isLight ? "text-black" : "text-white"}`}>
                        {t("upcoming_updates.features.f3.desc") || "اطلب كل خامات ومعدات عيادتك بضغطة زر وبأفضل العروض والأسعار لحد باب العيادة."}
                    </p>
                </motion.article>
            </motion.article>
        </section>
    )
}