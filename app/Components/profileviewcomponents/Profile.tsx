/* eslint-disable react-hooks/set-state-in-effect */
"use client"
import React, { useEffect, useRef, useState } from 'react'
import { useOpenSearchDoctorsContext, useThemeContext } from '../assets/contexts'
import Image from 'next/image'
import { ProfileType } from '../assets/assets'
import Certificate from './Certificate'
import Achievments from './Achievment'
import ProfilePost from './ProfilePost'
import { Whatsapp, Envelope, GeoAltFill, ChevronDown, BuildingGear, Speedometer2, X, PersonCheckFill, PersonPlusFill, BookmarkFill } from 'react-bootstrap-icons'
import Link from 'next/link'
import subImg from "../../../public/images/doc-removebg-preview.png"
import "../../reacti18"
import { useTranslation } from 'react-i18next'
import { supabase } from '../assets/supabase-client'
import { useRouter } from 'next/navigation'
import AddFeedBack from './AddFeedBack'
import Feedback from './FeedBack'
import PatientAppointments from './Appointments'

interface FollowDoctorItem {
    id: string
    doctorName?: string | null
    doctorTitle?: string | null
    doctorImage?: string | null
    doctorType?: string | null
}

export default function Profile({ profile }: { profile: ProfileType }) {
    const { mode } = useThemeContext()
    const { t } = useTranslation()
    const router = useRouter()
    const dropdownRef = useRef<HTMLDivElement | null>(null)

    const [activeAlert, setActiveAlert] = useState<boolean>(false)
    const [isOwner, setIsOwner] = useState<boolean>(false)
    const [loading, setLoading] = useState<boolean>(true)
    const [isAuthenticated, setIsAuthenticated] = useState<boolean>(false)
    const [profileOwnerId, setProfileOwnerId] = useState<string | null>(null)
    const [openFeedBack, setOpenedFeedBack] = useState<boolean>(false)
    const { setOpenSearchDoctors } = useOpenSearchDoctorsContext()
    const [isDropdownOpen, setIsDropdownOpen] = useState<boolean>(false)

    // حالة الفولورز والبوب أب
    const [followersCount, setFollowersCount] = useState<number>(0)
    const [followingCount, setFollowingCount] = useState<number>(0)
    const [isFollowing, setIsFollowing] = useState<boolean>(false)
    const [followLoading, setFollowLoading] = useState<boolean>(false)

    const [followsPopupTab, setFollowsPopupTab] = useState<"followers" | "following" | null>(null)
    const [popupUsers, setPopupUsers] = useState<FollowDoctorItem[]>([])
    const [popupLoading, setPopupLoading] = useState<boolean>(false)
    const [popupSearch, setPopupSearch] = useState<string>("")

    useEffect(() => {
        setOpenSearchDoctors(false)
    }, [setOpenSearchDoctors])

    useEffect(() => {
        const handleClickOutside = (e: MouseEvent) => {
            if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
                setIsDropdownOpen(false)
            }
        }
        document.addEventListener("mousedown", handleClickOutside)
        return () => document.removeEventListener("mousedown", handleClickOutside)
    }, [])

    useEffect(() => {
        const verifyUser = async () => {
            setLoading(true)
            const { data: { session }, error } = await supabase.auth.getSession()

            if (error || !session || !session.user) {
                console.log("No active session found", error?.message)
                setIsAuthenticated(false)
                setProfileOwnerId(null)
                setActiveAlert(true)
                setLoading(false)
                router.push("/")
                return
            }

            setIsAuthenticated(true)
            setProfileOwnerId(session.user.id)
            setActiveAlert(false)
            setLoading(false)
        }

        verifyUser()
    }, [router])

    useEffect(() => {
        if (profile?.id && profileOwnerId) {
            setIsOwner(profile.id === profileOwnerId)
        } else {
            setIsOwner(false)
        }
    }, [profile?.id, profileOwnerId])

    const fetchFollowStats = async () => {
        if (!profile?.id) return

        const [followersRes, followingRes] = await Promise.all([
            supabase
                .from("follows")
                .select("follower_id", { count: "exact", head: true })
                .eq("following_id", profile.id),
            supabase
                .from("follows")
                .select("following_id", { count: "exact", head: true })
                .eq("follower_id", profile.id),
        ])

        if (!followersRes.error) setFollowersCount(followersRes.count ?? 0)
        if (!followingRes.error) setFollowingCount(followingRes.count ?? 0)

        if (profileOwnerId && profileOwnerId !== profile.id) {
            const { data: existing } = await supabase
                .from("follows")
                .select("id")
                .eq("follower_id", profileOwnerId)
                .eq("following_id", profile.id)
                .maybeSingle()

            setIsFollowing(Boolean(existing))
        } else {
            setIsFollowing(false)
        }
    }

    useEffect(() => {
        fetchFollowStats()
    }, [profile?.id, profileOwnerId])

    const handleToggleFollow = async () => {
        if (!profile?.id || !profileOwnerId || isOwner || followLoading) return
        setFollowLoading(true)

        const nextFollow = !isFollowing
        setIsFollowing(nextFollow)
        setFollowersCount((prev) => (nextFollow ? prev + 1 : Math.max(0, prev - 1)))

        try {
            if (nextFollow) {
                const { error } = await supabase.from("follows").insert({
                    follower_id: profileOwnerId,
                    following_id: profile.id,
                })
                if (error) throw error
            } else {
                const { error } = await supabase
                    .from("follows")
                    .delete()
                    .eq("follower_id", profileOwnerId)
                    .eq("following_id", profile.id)
                if (error) throw error
            }
            await fetchFollowStats()
        } catch (err) {
            console.error("Error toggling follow:", err)
            setIsFollowing(!nextFollow)
            setFollowersCount((prev) => (!nextFollow ? prev + 1 : Math.max(0, prev - 1)))
        } finally {
            setFollowLoading(false)
        }
    }

    const loadFollowsPopupList = async (tab: "followers" | "following") => {
        if (!profile?.id) return
        setFollowsPopupTab(tab)
        setPopupSearch("")
        setPopupLoading(true)
        setPopupUsers([])

        try {
            const column = tab === "followers" ? "follower_id" : "following_id"
            const filterColumn = tab === "followers" ? "following_id" : "follower_id"

            const { data: rows, error } = await supabase
                .from("follows")
                .select(column)
                .eq(filterColumn, profile.id)

            if (error) throw error

            const ids = Array.from(
                new Set((rows ?? []).map((r: Record<string, string>) => r[column]).filter(Boolean))
            )
            if (ids.length === 0) return

            const { data: doctors, error: usersError } = await supabase
                .from("users")
                .select("id, doctorName, doctorTitle, doctorImage, doctorType")
                .in("id", ids)

            if (usersError) throw usersError

            const orderMap = new Map(ids.map((id, idx) => [id, idx]))
            const sorted = [...(doctors ?? [])].sort(
                (a, b) => (orderMap.get(a.id) ?? 999) - (orderMap.get(b.id) ?? 999)
            )
            setPopupUsers(sorted)
        } catch (err) {
            console.error("Error loading follows list:", err)
        } finally {
            setPopupLoading(false)
        }
    }

    const filteredPopupUsers = popupUsers.filter((doc) => {
        const q = popupSearch.trim().toLowerCase()
        if (!q) return true
        return (
            (doc.doctorName ?? "").toLowerCase().includes(q) ||
            (doc.doctorTitle ?? "").toLowerCase().includes(q)
        )
    })

    if (loading) {
        return (
            <main className={`w-full min-h-screen md:pt-20 py-10 px-3.5 md:px-10 ${mode === "light" ? "bg-gray-100" : "bg-[#0f172a]"}`}>
                <section className='flex flex-col md:flex-row items-center gap-4 justify-between mb-8 animate-pulse'>
                    <div className='flex flex-col md:flex-row items-center gap-4 w-full md:w-auto'>
                        <div className='w-36 h-36 rounded-full bg-gray-500/30 border-2 border-blue-500/40 shrink-0' />
                        <div className='flex flex-col items-center md:items-start gap-3 w-full'>
                            <div className='h-10 bg-gray-500/30 rounded-xl w-64' />
                            <div className='h-4 bg-gray-500/20 rounded-lg w-40' />
                            <div className='h-10 bg-gray-500/20 rounded-3xl w-32 mt-2' />
                        </div>
                    </div>
                    <div className='flex items-center gap-3 mt-4 md:mt-0'>
                        <div className='w-12 h-12 rounded-full bg-gray-500/30' />
                        <div className='w-12 h-12 rounded-full bg-gray-500/30' />
                        <div className='w-12 h-12 rounded-full bg-gray-500/30' />
                    </div>
                </section>

                <section className='grid grid-cols-1 md:grid-cols-4 gap-3.5 items-start animate-pulse'>
                    <div className={`col-span-1 md:col-span-4 p-5 rounded-2xl ${mode === "light" ? "bg-gray-300" : "bg-[#1e293b]"} h-32`} />
                    <div className={`col-span-1 md:col-span-4 p-5 rounded-2xl ${mode === "light" ? "bg-gray-300" : "bg-[#1e293b]"} h-40`} />
                    <div className={`col-span-1 md:col-span-4 p-5 rounded-2xl ${mode === "light" ? "bg-gray-300" : "bg-[#1e293b]"} h-40`} />
                </section>

                <section className={`mt-6 ${mode === "light" ? "bg-gray-300" : "bg-[#1e293b]"} p-5 md:px-20 lg:px-40 rounded-2xl animate-pulse h-64`} />
            </main>
        )
    }

    if (!isAuthenticated || !profile) {
        return (
            <main className={`w-full min-h-screen flex flex-col items-center justify-center px-3.5 md:pt-20 py-10 ${mode === "light" ? "bg-gray-100 text-black" : "bg-[#0f172a] text-white"}`}>
                <div className={`p-8 rounded-3xl text-center max-w-md shadow-xl ${mode === "light" ? "bg-white" : "bg-[#1e293b]"}`}>
                    <h3 className='text-2xl font-bold text-red-500 mb-3'>
                        {t("profile.alert")}
                    </h3>
                    <Link href="/login" className='inline-block px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-2xl transition'>
                        {t("navbar.login")}
                    </Link>
                </div>
            </main>
        )
    }

    return (
        <main className={`w-full min-h-screen bg-fixed pt-20 py-10 px-3.5 md:px-10 ${mode === "light" ? "bg-gray-100 text-black" : "bg-[#0f172a] text-white"}`}>
            <section className='flex flex-col md:flex-row items-center gap-2.5 justify-between mb-4'>
                <article className='flex flex-col gap-2.5'>
                    <article className='flex flex-col md:flex-row items-center gap-3'>
                        <Image
                            src={profile.doctorImage ? profile.doctorImage : subImg}
                            alt={profile.doctorName || t("follows.defaultDoctor")}
                            width={130}
                            height={130}
                            className='rounded-full w-36 h-36 border-2 border-blue-500 object-top object-cover shrink-0'
                            loading='lazy'
                        />
                        <article className='text-center md:text-left'>
                            <h3 className='text-4xl text-center md:text-left text-blue-500 mb-1 font-bold'>{profile.doctorName}</h3>
                            {profile.doctorTitle ? <p>{profile.doctorTitle}</p> : ""}
                        </article>
                    </article>

                    {/* بارتشن الفولورز والمتابَعة */}
                    <div className="flex flex-wrap items-center justify-center md:justify-start gap-2.5">
                        <button
                            type="button"
                            onClick={() => loadFollowsPopupList("followers")}
                            className={`px-4 py-1.5 rounded-full text-sm font-semibold border transition cursor-pointer ${
                                mode === "light"
                                    ? "bg-white border-gray-300 text-black hover:bg-gray-50"
                                    : "bg-[#102034] border-slate-700 text-white hover:bg-slate-800"
                            }`}
                        >
                            <span className="text-blue-500 font-bold me-1.5">{followersCount}</span>
                            <span>{t("follows.followers")}</span>
                        </button>

                        <button
                            type="button"
                            onClick={() => loadFollowsPopupList("following")}
                            className={`px-4 py-1.5 rounded-full text-sm font-semibold border transition cursor-pointer ${
                                mode === "light"
                                    ? "bg-white border-gray-300 text-black hover:bg-gray-50"
                                    : "bg-[#102034] border-slate-700 text-white hover:bg-slate-800"
                            }`}
                        >
                            <span className="text-blue-500 font-bold me-1.5">{followingCount}</span>
                            <span>{t("follows.following")}</span>
                        </button>

                        {!isOwner && profileOwnerId && (
                            <button
                                type="button"
                                disabled={followLoading}
                                onClick={handleToggleFollow}
                                className={`inline-flex items-center gap-1.5 px-5 py-1.5 rounded-full text-sm font-semibold text-white transition cursor-pointer disabled:opacity-50 ${
                                    isFollowing
                                        ? "bg-slate-700 border border-slate-500 hover:bg-slate-600"
                                        : "bg-blue-600 hover:bg-blue-700"
                                }`}
                            >
                                {isFollowing ? <PersonCheckFill size={15} /> : <PersonPlusFill size={15} />}
                                <span>{followLoading ? "..." : isFollowing ? t("follows.followingBtn") : t("follows.follow")}</span>
                            </button>
                        )}
                    </div>

                    <article>
                        {isOwner && (
                            <div className="relative inline-block text-left" ref={dropdownRef}>
                                <button
                                    type="button"
                                    onClick={() => setIsDropdownOpen(!isDropdownOpen)}
                                    className={`flex items-center gap-2.5 p-3 px-8 rounded-3xl border border-blue-600 font-semibold transition cursor-pointer ${
                                        mode === "light"
                                            ? "bg-white text-black hover:bg-blue-50"
                                            : "bg-[#102034] text-white hover:bg-blue-900/40"
                                    }`}
                                >
                                    <span>{t("profile.view")}</span>
                                    <ChevronDown size={14} className={`transition-transform duration-300 ${isDropdownOpen ? "rotate-180" : ""}`} />
                                </button>

                                {isDropdownOpen && (
                                    <div className={`absolute left-0 mt-2 w-56 rounded-2xl shadow-xl border overflow-hidden z-50 ${
                                        mode === "light"
                                            ? "bg-white border-gray-200 text-black"
                                            : "bg-[#102034] border-gray-700 text-white"
                                    }`}>
                                        <div className="p-1.5 space-y-1">
                                            <Link
                                                href={`/doctor_dashboard/${profile?.id}`}
                                                onClick={() => setIsDropdownOpen(false)}
                                                className={`flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-medium transition ${
                                                    mode === "light" ? "hover:bg-gray-100" : "hover:bg-gray-800"
                                                }`}
                                            >
                                                <Speedometer2 size={16} className="text-blue-500" />
                                                <span>{t("profile.accountDashboard")}</span>
                                            </Link>

                                            <Link
                                                href={`/library/${profile?.id}`}
                                                onClick={() => setIsDropdownOpen(false)}
                                                className={`flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-medium transition ${
                                                    mode === "light" ? "hover:bg-gray-100" : "hover:bg-gray-800"
                                                }`}
                                            >
                                                <BookmarkFill size={15} className="text-blue-500" />
                                                <span>{t("library.title")}</span>
                                            </Link>

                                            <Link
                                                href={`/doctor_management/${profile?.id}`}
                                                onClick={() => setIsDropdownOpen(false)}
                                                className={`hidden items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-medium transition ${
                                                    mode === "light" ? "hover:bg-gray-100" : "hover:bg-gray-800"
                                                }`}
                                            >
                                                <BuildingGear size={16} className="text-blue-500" />
                                                <span>{t("profile.clinicDashboard")}</span>
                                            </Link>
                                        </div>
                                    </div>
                                )}
                            </div>
                        )}
                    </article>
                </article>

                <article className={`${profile?.currentPlan === "free" ? "hidden" : "flex"} items-center gap-2`}>
                    <a href={`https://wa.me/${profile?.doctorPhoneNumber}`} target="_blank" rel="noopener noreferrer" className="p-3.5 rounded-full border text-[19px] border-blue-600 hover:bg-blue-600 hover:text-white transition">
                        <Whatsapp />
                    </a>

                    <a
                        href={`https://mail.google.com/mail/?view=cm&fs=1&to=${profile?.doctorEmail}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="p-3.5 rounded-full border text-[19px] border-blue-600 hover:bg-blue-600 hover:text-white transition"
                    >
                        <Envelope />
                    </a>

                    <a
                        href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(profile?.doctorAddress || '')}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="p-3.5 rounded-full border text-[19px] border-blue-600 hover:bg-blue-600 hover:text-white transition"
                    >
                        <GeoAltFill />
                    </a>
                </article>
            </section>

            <section className='grid grid-cols-1 md:grid-cols-4 gap-3.5 items-start'>
                <article className={`col-span-1 md:col-span-4 p-3 rounded-2xl ${mode === "light" ? "bg-gray-300 text-black" : "bg-[#1e293b] text-white"} border-b-8 border-blue-600`}>
                    <h3 className="text-3xl font-bold text-blue-600 mb-2">{t("profile.about")}</h3>
                    {profile?.doctorBio ? <p className='leading-relaxed'>{profile?.doctorBio}</p> : ""}
                </article>

                <article className={`col-span-1 md:col-span-4 p-3 rounded-2xl ${mode === "light" ? "bg-gray-300 text-black" : "bg-[#1e293b] text-white"} border-b-8 border-blue-600`}>
                    <h3 className="text-3xl font-bold text-blue-600 mb-2">{t("profile.certificates")}</h3>
                    {profile?.doctorCertificates && profile.doctorCertificates.length > 0 ? (
                        <Certificate certificates={profile.doctorCertificates} />
                    ) : (
                        <h3 className='text-xl text-center text-blue-600 capitalize'>{t("profile.noCerticates")}</h3>
                    )}
                </article>

                <article className={`col-span-1 md:col-span-4 p-3 rounded-2xl ${mode === "light" ? "bg-gray-300 text-black" : "bg-[#1e293b] text-white"} border-b-8 border-blue-600`}>
                    <h3 className="text-3xl font-bold text-blue-600 mb-2">{t("profile.achievements")}</h3>
                    {profile?.doctorAchievements && profile.doctorAchievements.length > 0 ? (
                        <Achievments achievements={profile.doctorAchievements} />
                    ) : (
                        <h3 className='text-xl text-center text-blue-600 capitalize'>{t("profile.noAchievements")}</h3>
                    )}
                </article>

                <article className={`flex flex-col justify-center col-span-1 md:col-span-4 p-3 rounded-2xl ${mode === "light" ? "bg-gray-300 text-black" : "bg-[#1e293b] text-white"} border-b-8 border-blue-600`}>
                    <h3 className="text-3xl text-left font-bold text-blue-600 mb-2">{t("profile.feedbacks")}</h3>
                    {profile?.doctorFeedbacks && profile.doctorFeedbacks.length > 0 ? (
                        <Feedback feedbacks={profile.doctorFeedbacks} />
                    ) : (
                        <h3 className='text-xl text-center text-blue-600 capitalize'>{t("profile.noFeedbacks")}</h3>
                    )}
                    <div className="flex mt-2 justify-center">
                        <button
                            onClick={(e: React.MouseEvent) => {
                                e.preventDefault()
                                setOpenedFeedBack(true)
                            }}
                            className={`p-3 ${isAuthenticated ? "inline-block" : "hidden"} rounded-3xl bg-blue-600 text-white hover:bg-blue-800 transition cursor-pointer`}>
                            {t("feedback.title")}
                        </button>
                    </div>
                    <AddFeedBack id={profile?.id} opened={openFeedBack} setOPened={setOpenedFeedBack} />
                </article>

                {/* <article className={`flex flex-col justify-center col-span-1 md:col-span-4 p-3 rounded-2xl ${mode === "light" ? "bg-gray-300 text-black" : "bg-[#1e293b] text-white"} border-b-8 border-blue-600`}>
                    <h3 className="text-3xl text-left font-bold text-blue-600 mb-2"> available appointments </h3>
                    <PatientAppointments/>
                </article> */}
            </section>

            <section className={`mt-3.5 ${mode === "light" ? "bg-gray-300 text-black" : "bg-[#1e293b] text-white"} p-3 md:px-20 lg:px-40 rounded-2xl border-b-8 border-blue-600`}>
                <h3 className="text-3xl font-bold text-blue-600 mb-4">{t("profile.posts")}</h3>
                {profile.doctorPosts && profile.doctorPosts.length > 0 ? (
                    <ProfilePost profile={profile} />
                ) : (
                    <h3 className='text-blue-600 capitalize text-center'>{t("profile.noPosts")}</h3>
                )}
            </section>

            {followsPopupTab && (
                <div
                    onClick={() => setFollowsPopupTab(null)}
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
                            <div className="flex gap-2">
                                <button
                                    type="button"
                                    onClick={() => loadFollowsPopupList("followers")}
                                    className={`px-3.5 py-1.5 rounded-full text-sm font-semibold transition cursor-pointer ${
                                        followsPopupTab === "followers"
                                            ? "bg-blue-600 text-white"
                                            : mode === "light"
                                                ? "bg-gray-200 text-black hover:bg-gray-300"
                                                : "bg-slate-800 text-slate-300 hover:bg-slate-700"
                                    }`}
                                >
                                    {t("follows.followers")} ({followersCount})
                                </button>
                                <button
                                    type="button"
                                    onClick={() => loadFollowsPopupList("following")}
                                    className={`px-3.5 py-1.5 rounded-full text-sm font-semibold transition cursor-pointer ${
                                        followsPopupTab === "following"
                                            ? "bg-blue-600 text-white"
                                            : mode === "light"
                                                ? "bg-gray-200 text-black hover:bg-gray-300"
                                                : "bg-slate-800 text-slate-300 hover:bg-slate-700"
                                    }`}
                                >
                                    {t("follows.following")} ({followingCount})
                                </button>
                            </div>

                            <button
                                type="button"
                                onClick={() => setFollowsPopupTab(null)}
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
                                    {followsPopupTab === "followers" ? t("follows.noFollowers") : t("follows.noFollowing")}
                                </p>
                            ) : (
                                filteredPopupUsers.map((doc) => (
                                    <Link
                                        key={doc.id}
                                        href={doc.doctorType === "dentist" ? `/doctors/${doc.id}` : `/visitors/${doc.id}`}
                                        onClick={() => setFollowsPopupTab(null)}
                                        className={`flex items-center gap-3 p-2.5 rounded-2xl transition ${
                                            mode === "light" ? "hover:bg-gray-100" : "hover:bg-slate-800"
                                        }`}
                                    >
                                        <Image
                                            src={doc.doctorImage || subImg}
                                            alt={doc.doctorName || t("follows.defaultDoctor")}
                                            width={48}
                                            height={48}
                                            className="w-12 h-12 rounded-full object-cover object-top shrink-0 border border-blue-500/40"
                                        />
                                        <div className="min-w-0 flex-1">
                                            <p className="font-semibold text-blue-500 truncate">
                                                {doc.doctorName || t("follows.defaultDoctor")}
                                            </p>
                                            {doc.doctorTitle && (
                                                <p className="text-xs opacity-75 truncate">{doc.doctorTitle}</p>
                                            )}
                                        </div>
                                    </Link>
                                ))
                            )}
                        </div>
                    </div>
                </div>
            )}

            <article className={`fixed ${activeAlert ? "block" : "hidden"} ${mode === "light" ? "bg-gray-300 text-black" : "bg-[#1e293b] text-white"} left-1/2 top-1/2 rounded-3xl z-50 -translate-x-1/2 -translate-y-1/2 p-4 text-xl text-red-600 shadow-lg`}>
                <h3>{t("profile.alert")}</h3>
            </article>
        </main>
    )
}