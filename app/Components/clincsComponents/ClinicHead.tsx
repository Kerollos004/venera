/* eslint-disable react-hooks/set-state-in-effect */
"use client"
import React, { useEffect, useState } from 'react'
import { ClinicType } from '../assets/assets'
import Image from 'next/image'
import clinicSub from "../../../public/images/images (9).png"
import { Whatsapp, GeoAltFill, X, PersonCheckFill, PersonPlusFill } from 'react-bootstrap-icons'
import Link from 'next/link'
import { supabase } from '../assets/supabase-client'
import { useThemeContext } from '../assets/contexts'
import { useTranslation } from 'react-i18next'
import "../../reacti18"

interface ClinicFollowerItem {
    id: string
    doctorName?: string | null
    doctorTitle?: string | null
    doctorImage?: string | null
    doctorType?: string | null
}

export default function ClinicHead({ clinic }: { clinic: ClinicType }) {
    const { t } = useTranslation()
    const { mode } = useThemeContext()

    const [isMember, setIsMember] = useState<boolean>(false)
    const [currentUserId, setCurrentUserId] = useState<string | null>(null)

    // حالة متابعة العيادة فقط (مفصولة عن follows الخاصة بالدكاترة)
    const [followersCount, setFollowersCount] = useState<number>(0)
    const [isFollowingClinic, setIsFollowingClinic] = useState<boolean>(false)
    const [followLoading, setFollowLoading] = useState<boolean>(false)

    // البوب أب الخاص بمتابِعي العيادة فقط
    const [followersPopupOpen, setFollowersPopupOpen] = useState<boolean>(false)
    const [popupUsers, setPopupUsers] = useState<ClinicFollowerItem[]>([])
    const [popupLoading, setPopupLoading] = useState<boolean>(false)
    const [popupSearch, setPopupSearch] = useState<string>("")

    const checkClinicMembers = async () => {
        const { error: authError, data: authData } = await supabase.auth.getUser()
        const userId = authData?.user?.id ?? null
        setCurrentUserId(userId)

        if (authError || !userId || !clinic?.id) {
            setIsMember(false)
            return
        }

        const { error: memberError, data: clinicRow } = await supabase
            .from("clinics")
            .select("clinic_owner, clinic_doctors")
            .eq("id", clinic.id)
            .maybeSingle()

        if (memberError || !clinicRow) {
            setIsMember(false)
            return
        }

        const doctorsList: string[] = Array.isArray(clinicRow.clinic_doctors)
            ? clinicRow.clinic_doctors
            : []
        const ownerMatch = clinicRow.clinic_owner === userId
        const doctorMatch = doctorsList.includes(userId)
        setIsMember(ownerMatch || doctorMatch)
    }

    const fetchClinicFollowStats = async () => {
        if (!clinic?.id) return

        const followersRes = await supabase
            .from("clinic_follows")
            .select("follower_id", { count: "exact", head: true })
            .eq("clinic_id", clinic.id)

        if (!followersRes.error) {
            setFollowersCount(followersRes.count ?? 0)
        }

        if (currentUserId) {
            const { data: existing } = await supabase
                .from("clinic_follows")
                .select("id")
                .eq("follower_id", currentUserId)
                .eq("clinic_id", clinic.id)
                .maybeSingle()

            setIsFollowingClinic(Boolean(existing))
        } else {
            setIsFollowingClinic(false)
        }
    }

    useEffect(() => {
        checkClinicMembers()
    }, [clinic?.id])

    useEffect(() => {
        fetchClinicFollowStats()
    }, [clinic?.id, currentUserId])

    const handleToggleClinicFollow = async () => {
        if (!clinic?.id || !currentUserId || followLoading) return
        setFollowLoading(true)

        const nextFollow = !isFollowingClinic
        setIsFollowingClinic(nextFollow)
        setFollowersCount((prev) => (nextFollow ? prev + 1 : Math.max(0, prev - 1)))

        try {
            if (nextFollow) {
                const { error } = await supabase.from("clinic_follows").insert({
                    follower_id: currentUserId,
                    clinic_id: clinic.id,
                })
                if (error) {
                    console.error("Supabase clinic_follows insert error:", {
                        message: error.message,
                        details: error.details,
                        hint: error.hint,
                        code: error.code,
                    })
                    throw error
                }
            } else {
                const { error } = await supabase
                    .from("clinic_follows")
                    .delete()
                    .eq("follower_id", currentUserId)
                    .eq("clinic_id", clinic.id)
                if (error) {
                    console.error("Supabase clinic_follows delete error:", {
                        message: error.message,
                        details: error.details,
                        hint: error.hint,
                        code: error.code,
                    })
                    throw error
                }
            }
            await fetchClinicFollowStats()
        } catch (err: unknown) {
            const message = err instanceof Error ? err.message : String(err)
            console.error("Error toggling clinic follow:", message)
            setIsFollowingClinic(!nextFollow)
            setFollowersCount((prev) => (!nextFollow ? prev + 1 : Math.max(0, prev - 1)))
        } finally {
            setFollowLoading(false)
        }
    }

    const openClinicFollowersPopup = async () => {
        if (!clinic?.id) return
        setFollowersPopupOpen(true)
        setPopupSearch("")
        setPopupLoading(true)
        setPopupUsers([])

        try {
            const { data: rows, error } = await supabase
                .from("clinic_follows")
                .select("follower_id")
                .eq("clinic_id", clinic.id)

            if (error) throw error

            const ids = Array.from(
                new Set((rows ?? []).map((r) => r.follower_id).filter(Boolean))
            )
            if (ids.length === 0) return

            const { data: users, error: usersError } = await supabase
                .from("users")
                .select("id, doctorName, doctorTitle, doctorImage, doctorType")
                .in("id", ids)

            if (usersError) throw usersError

            const orderMap = new Map(ids.map((id, idx) => [id, idx]))
            const sorted = [...(users ?? [])].sort(
                (a, b) => (orderMap.get(a.id) ?? 999) - (orderMap.get(b.id) ?? 999)
            )
            setPopupUsers(sorted)
        } catch (err) {
            console.error("Error loading clinic followers:", err)
        } finally {
            setPopupLoading(false)
        }
    }

    const filteredPopupUsers = popupUsers.filter((user) => {
        const q = popupSearch.trim().toLowerCase()
        if (!q) return true
        return (
            (user.doctorName ?? "").toLowerCase().includes(q) ||
            (user.doctorTitle ?? "").toLowerCase().includes(q)
        )
    })

    return (
        <>
            <section className="flex md:flex-row gap-3 justify-center flex-col md:justify-between items-center">
                <article className="flex flex-col gap-2.5 items-center md:items-start">
                    <article className="flex flex-col md:flex-row items-center gap-3">
                        <Image
                            src={clinic?.clinic_image ? clinic.clinic_image : clinicSub}
                            width={200}
                            height={200}
                            className="w-35 h-35 rounded-full border-2 border-blue-600 object-cover object-top shrink-0"
                            alt={clinic?.clinic_name || "Clinic logo"}
                        />
                        <h3 className="text-4xl text-blue-500 mb-1 font-bold text-center md:text-start">
                            {clinic?.clinic_name}
                        </h3>
                    </article>

                    {/* بارتشن متابِعي العيادة */}
                    <div className="flex flex-wrap items-center justify-center md:justify-start gap-2.5">
                        <button
                            type="button"
                            onClick={openClinicFollowersPopup}
                            className={`px-4 py-1.5 rounded-full text-sm font-semibold border transition cursor-pointer ${
                                mode === "light"
                                    ? "bg-white border-gray-300 text-black hover:bg-gray-50"
                                    : "bg-[#102034] border-slate-700 text-white hover:bg-slate-800"
                            }`}
                        >
                            <span className="text-blue-500 font-bold me-1.5">{followersCount}</span>
                            <span>{t("follows.followers")}</span>
                        </button>

                        {currentUserId && (
                            <button
                                type="button"
                                disabled={followLoading}
                                onClick={handleToggleClinicFollow}
                                className={`inline-flex items-center gap-1.5 px-5 py-1.5 rounded-full text-sm font-semibold text-white transition cursor-pointer disabled:opacity-50 ${
                                    isFollowingClinic
                                        ? "bg-slate-700 border border-slate-500 hover:bg-slate-600"
                                        : "bg-blue-600 hover:bg-blue-700"
                                }`}
                            >
                                {isFollowingClinic ? <PersonCheckFill size={15} /> : <PersonPlusFill size={15} />}
                                <span>{followLoading ? "..." : isFollowingClinic ? t("follows.followingBtn") : t("follows.follow")}</span>
                            </button>
                        )}
                    </div>

                    {isMember && (
                        <Link
                            href={`/clinic_dashboard/${clinic?.id}`}
                            className="p-3 px-8 rounded-3xl border w-fit border-blue-600 hover:bg-blue-800 hover:text-white font-semibold inline-block transition cursor-pointer"
                        >
                            {t("clinics.clinic_head.dashboard_btn") || "Clinic Dashboard"}
                        </Link>
                    )}
                </article>

                <article className="flex items-center gap-2">
                    <a
                        href={`https://wa.me/${clinic?.clinic_phone}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        title={t("clinics.clinic_head.whatsapp_tooltip") || "Contact via WhatsApp"}
                        className="p-3.5 rounded-full border text-[19px] border-blue-600 hover:bg-blue-600 hover:text-white transition"
                    >
                        <Whatsapp />
                    </a>

                    <a
                        href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(clinic?.clinic_address || '')}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        title={t("clinics.clinic_head.map_tooltip") || "View on Google Maps"}
                        className="p-3.5 rounded-full border text-[19px] border-blue-600 hover:bg-blue-600 hover:text-white transition"
                    >
                        <GeoAltFill />
                    </a>
                </article>
            </section>

            {/* Pop-up متابِعي العيادة */}
            {followersPopupOpen && (
                <div
                    onClick={() => setFollowersPopupOpen(false)}
                    className="fixed inset-0 z-50 bg-black/65 backdrop-blur-xs flex items-center justify-center p-4"
                >
                    <div
                        onClick={(e) => e.stopPropagation()}
                        className={`w-full max-w-md rounded-3xl p-5 shadow-2xl border ${
                            mode === "light"
                                ? "bg-white border-gray-200 text-black"
                                : "bg-[#102034] border-slate-700 text-white"
                        }`}
                    >
                        <div className="flex items-center justify-between gap-2 mb-3">
                            <h4 className="text-base font-bold text-blue-500">
                                {t("follows.followers")} ({followersCount})
                            </h4>

                            <button
                                type="button"
                                onClick={() => setFollowersPopupOpen(false)}
                                className="p-1.5 rounded-full hover:bg-slate-700/40 cursor-pointer"
                                aria-label={t("follows.close")}
                            >
                                <X size={24} />
                            </button>
                        </div>

                        <input
                            type="text"
                            value={popupSearch}
                            onChange={(e) => setPopupSearch(e.target.value)}
                            placeholder={t("follows.searchPlaceholder")}
                            className={`w-full mb-3 px-3.5 py-2 rounded-2xl text-sm border outline-none transition ${
                                mode === "light"
                                    ? "bg-gray-100 border-gray-300 text-black focus:border-blue-500"
                                    : "bg-slate-900/70 border-slate-700 text-white focus:border-blue-500"
                            }`}
                        />

                        <div className="max-h-80 overflow-y-auto space-y-2 pe-1">
                            {popupLoading ? (
                                <div className="space-y-2.5 py-2">
                                    {[1, 2, 3].map((n) => (
                                        <div key={n} className="flex items-center gap-3 p-2 rounded-2xl animate-pulse bg-slate-500/15">
                                            <div className="w-12 h-12 rounded-full bg-slate-500/30 shrink-0" />
                                            <div className="flex-1 space-y-2">
                                                <div className="h-3.5 w-36 rounded bg-slate-500/30" />
                                                <div className="h-2.5 w-24 rounded bg-slate-500/20" />
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            ) : filteredPopupUsers.length === 0 ? (
                                <p className="text-center py-8 text-sm opacity-70">
                                    {t("follows.noFollowers")}
                                </p>
                            ) : (
                                filteredPopupUsers.map((user) => (
                                    <Link
                                        key={user.id}
                                        href={user.doctorType === "dentist" ? `/doctors/${user.id}` : `/visitors/${user.id}`}
                                        onClick={() => setFollowersPopupOpen(false)}
                                        className={`flex items-center gap-3 p-2.5 rounded-2xl transition ${
                                            mode === "light" ? "hover:bg-gray-100" : "hover:bg-slate-800"
                                        }`}
                                    >
                                        <Image
                                            src={user.doctorImage || clinicSub}
                                            alt={user.doctorName || t("follows.defaultDoctor")}
                                            width={48}
                                            height={48}
                                            className="w-12 h-12 rounded-full object-cover object-top shrink-0 border border-blue-500/40"
                                        />
                                        <div className="min-w-0 flex-1">
                                            <p className="font-semibold text-blue-500 truncate">
                                                {user.doctorName || t("follows.defaultDoctor")}
                                            </p>
                                            {user.doctorTitle && (
                                                <p className="text-xs opacity-75 truncate">{user.doctorTitle}</p>
                                            )}
                                        </div>
                                    </Link>
                                ))
                            )}
                        </div>
                    </div>
                </div>
            )}
        </>
    )
}