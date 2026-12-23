/* eslint-disable @typescript-eslint/no-explicit-any */
"use client"
import Image, { StaticImageData } from "next/image"
import { useTranslation } from "react-i18next"
import { useThemeContext } from "../assets/contexts"
import { motion, Variants } from "motion/react"
import { CalendarCheck, FileMedical, Cart3 } from "react-bootstrap-icons"

// غيّر المسارات دي لصور التحديثات الحقيقية عندك
import bookingsImg from "../../../public/images/Gemini_Generated_Image_aea5739506e897d3.jpeg"
import recordsImg from "../../../public/images/Gemini_Generated_Image_f345852f34f5276a.jpeg"
import storeImg from "../../../public/images/Gemini_Generated_Image_81e739c3c208dbd7.jpeg"

type UpdateItem = {
    key: "f1" | "f2" | "f3"
    image: string | StaticImageData
    Icon: typeof CalendarCheck
    fallbackTitle: string
    fallbackDesc: string
}

const updatesData: UpdateItem[] = [
    {
        key: "f1",
        image: bookingsImg,
        Icon: CalendarCheck,
        fallbackTitle: "نظام حجز العيادات الذكي",
        fallbackDesc: "إدارة مواعيد المرضى، الحجوزات، وتنظيم جدول العيادة بكل سهولة وبدون أي زحمة.",
    },
    {
        key: "f2",
        image: recordsImg,
        Icon: FileMedical,
        fallbackTitle: "الملف الطبي الذكي للحالات",
        fallbackDesc: "أرشفة الأشعة، صور الحالات، وخطط العلاج في مكان واحد مشفر وآمن تماماً.",
    },
    {
        key: "f3",
        image: storeImg,
        Icon: Cart3,
        fallbackTitle: "متجر مستلزمات الأسنان (Dental Store)",
        fallbackDesc: "اطلب كل خامات ومعدات عيادتك بضغطة زر وبأفضل العروض والأسعار لحد باب العيادة.",
    },
]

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
                staggerChildren: 0.16,
                type: "spring",
                stiffness: 100,
            },
        },
    }

    const boxVariants: Variants = {
        hidden: { opacity: 0, y: 24 },
        visible: {
            opacity: 1,
            y: 0,
            transition: { duration: 0.45, ease: "easeOut" },
        },
    }

    const soonBadge = t("hero.status_soon", { defaultValue: "قريباً" })

    return (
        <section className="px-3.5 md:px-10 py-8 pb-14 relative overflow-hidden">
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
                <p className={`mt-2 text-base md:text-lg max-w-2xl ${isLight ? "text-slate-700" : "text-slate-300"}`}>
                    {t("upcoming_updates.section_subtitle") || "بنطور منظومة متكاملة تخدم طبيب الأسنان والعيادة من مكان واحد."}
                </p>
            </motion.div>

            {/* الكروت */}
            <motion.div
                variants={boxsVariants}
                initial="hidden"
                whileInView="visible"
                viewport={{ amount: 0.25, once: true }}
                className="grid gap-6 grid-cols-1 md:grid-cols-2 lg:grid-cols-3"
            >
                {updatesData.map(({ key, image, Icon, fallbackTitle, fallbackDesc }) => {
                    const title = t(`upcoming_updates.features.${key}.title`, { defaultValue: fallbackTitle })
                    const desc = t(`upcoming_updates.features.${key}.desc`, { defaultValue: fallbackDesc })

                    return (
                        <motion.article
                            key={key}
                            variants={boxVariants}
                            whileHover={{ y: -5 }}
                            className={`relative flex flex-col justify-end h-96 w-full rounded-2xl overflow-hidden transition-all duration-300 border border-blue-500/20 group ${
                                isLight
                                    ? "shadow-md hover:shadow-xl bg-slate-100"
                                    : "shadow-lg shadow-black/40 hover:shadow-blue-900/25 bg-[#0f172a]"
                            }`}
                        >
                            <Image
                                src={image}
                                alt={title}
                                fill
                                className="object-cover object-center transition-transform duration-500 group-hover:scale-105"
                            />

                            <div className="absolute inset-0 bg-gradient-to-t from-black/95 via-black/45 to-black/15 transition-opacity duration-300 group-hover:from-black" />

                            <div className="absolute top-4 inset-x-4 z-10 flex items-center justify-between">
                                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-600/90 text-white text-lg shadow-md shadow-blue-600/30 backdrop-blur-sm">
                                    <Icon />
                                </span>
                                <span className="text-xs font-semibold text-blue-200 bg-slate-950/75 px-3 py-1 rounded-full border border-blue-400/30 backdrop-blur-sm">
                                    {soonBadge}
                                </span>
                            </div>

                            <div className="relative z-10 p-5 flex flex-col items-center text-center w-full">
                                <h3 className="text-xl font-bold w-full text-white drop-shadow-md">
                                    {title}
                                </h3>
                                <p className="text-xs sm:text-sm mt-2 text-slate-200/90 leading-relaxed line-clamp-3 max-w-sm">
                                    {desc}
                                </p>
                            </div>
                        </motion.article>
                    )
                })}
            </motion.div>
        </section>
    )
}