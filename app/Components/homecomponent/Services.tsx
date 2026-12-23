/* eslint-disable @typescript-eslint/no-explicit-any */
"use client"
import Image, { StaticImageData } from "next/image"
import { useTranslation } from "react-i18next"
import { useThemeContext } from "../assets/contexts"
import { motion, Variants } from "motion/react"
import { ShareFill, HospitalFill, PeopleFill } from "react-bootstrap-icons"

// غيّر المسارات دي لصور الخدمات الحقيقية عندك
import portfolioImg from "../../../public/images/Gemini_Generated_Image_5e2f9eec09f9e0e1.jpeg"
import presenceImg from "../../../public/images/Gemini_Generated_Image_53bcd3fffc2a105f.jpeg"
import communityImg from "../../../public/images/Gemini_Generated_Image_ffee2492de15b5a1.jpeg"

type ServiceItem = {
    key: "firstService" | "secondService" | "thirdService"
    image: string | StaticImageData
    Icon: typeof ShareFill
    tag: string
}

const servicesData: ServiceItem[] = [
    {
        key: "firstService",
        image: portfolioImg,
        Icon: ShareFill,
        tag: "01",
    },
    {
        key: "secondService",
        image: presenceImg,
        Icon: HospitalFill,
        tag: "02",
    },
    {
        key: "thirdService",
        image: communityImg,
        Icon: PeopleFill,
        tag: "03",
    },
]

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
                staggerChildren: 0.16,
                type: "spring",
                stiffness: 100,
            },
        },
    }

    const boxVariants: Variants = {
        hidden: { opacity: 0, y: 20 },
        visible: {
            opacity: 1,
            y: 0,
            transition: { duration: 0.4, ease: "easeOut" },
        },
    }

    return (
        <section className="px-3.5 md:px-10 py-12">
            <motion.h3
                initial={{ opacity: 0, y: -20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ amount: 0.5, once: true }}
                transition={{ duration: 0.5 }}
                className="text-3xl md:text-4xl capitalize font-black text-blue-600 mb-6"
            >
                {t("services.serviceTitle") || "Services"}
            </motion.h3>

            <motion.div
                variants={boxesVariants}
                initial="hidden"
                whileInView="visible"
                viewport={{ amount: 0.25, once: true }}
                className="grid gap-6 grid-cols-1 md:grid-cols-2 lg:grid-cols-3"
            >
                {servicesData.map(({ key, image, Icon, tag }) => {
                    const title = t(`services.${key}.title`)
                    const desc = t(`services.${key}.desc`)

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
                                <span className="text-xs font-bold tracking-wider text-blue-200 bg-slate-950/70 px-3 py-1 rounded-full border border-blue-400/30 backdrop-blur-sm">
                                    {tag}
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