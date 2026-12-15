/* eslint-disable react-hooks/set-state-in-effect */
"use client"
import React, { useState, useEffect, useCallback } from 'react';
import { supabase } from '../assets/supabase-client';

import SearchResult from './SearchResult';
import { ClinicType, ProfileType } from '../assets/assets';
import { XCircleFill, X } from 'react-bootstrap-icons';
import { useOpenSearchDoctorsContext, useThemeContext } from '../assets/contexts';
import { useTranslation } from 'react-i18next';
import Link from 'next/link';
import Image from 'next/image';

export default function SearchContainer() {
    const [mounted, setMounted] = useState<boolean>(false);
    const [searchQuery, setSearchQuery] = useState<string>('');
    const [allUsers, setAllUsers] = useState<ProfileType[]>([]);       // المستخدمين العاديين
    const [allDoctors, setAllDoctors] = useState<ProfileType[]>([]);   // الأطباء
    const [allClinics, setAllClinics] = useState<ClinicType[]>([]);     // العيادات

    const [searchedUsers, setSearchedUsers] = useState<ProfileType[]>([]);
    const [searchedDoctors, setSearchedDoctors] = useState<ProfileType[]>([]);
    const [searchedClinics, setSearchedClinics] = useState<ClinicType[]>([]);

    const { setOpenSearchDoctors, openSearchDoctors } = useOpenSearchDoctorsContext();
    const { mode } = useThemeContext();
    const { t } = useTranslation();

    // جلب الدكاترة والمستخدمين والعيادات أول ما المكون يفتح
    const getData = useCallback(async () => {
        const { data: usersData } = await supabase.from("users").select("*");
        if (usersData) {
            const users = usersData.filter(u => u.doctorType !== "dentist");
            setAllUsers(users);

            const doctors = usersData.filter(u => u.doctorType === "dentist");
            setAllDoctors(doctors);
        }

        const { data: clinicsData } = await supabase.from("clinics").select("*");
        if (clinicsData) setAllClinics(clinicsData);
    }, []);

    useEffect(() => {
        setMounted(true);
        getData();
    }, [getData]);

    const handleSearch = (query: string) => {
        setSearchQuery(query);

        if (!query.trim()) {
            setSearchedUsers([]);
            setSearchedDoctors([]);
            setSearchedClinics([]);
            return;
        }

        const lowerQuery = query.toLowerCase();

        // 1. فلترة الأطباء لوحدهم
        const filteredDoctors = allDoctors.filter((doc) =>
            doc?.doctorName?.toLowerCase().includes(lowerQuery)
        );
        setSearchedDoctors(filteredDoctors);

        // 2. فلترة المستخدمين العاديين لوحدهم
        const filteredUsers = allUsers.filter((user) =>
            user?.doctorName?.toLowerCase().includes(lowerQuery)
        );
        setSearchedUsers(filteredUsers);

        // 3. فلترة العيادات لوحدها
        const filteredClinics = allClinics.filter((clinic) =>
            clinic?.clinic_name?.toLowerCase().includes(lowerQuery)
        );
        setSearchedClinics(filteredClinics);
    };

    const closeSearchLabel = mounted ? t("search.close_search") : "Close Search";
    const placeholderLabel = mounted
        ? t("search.placeholder")
        : "ابحث عن طبيب، عيادة، أو مستخدم...";
    const doctorsSectionLabel = mounted
        ? t("search.doctors_section")
        : "الأطباء";
    const clinicsSectionLabel = mounted
        ? t("search.clinics_section")
        : "العيادات والمراكز";
    const usersSectionLabel = mounted
        ? t("search.users_section")
        : "مستخدمين آخرين";

    return (
        <section
            className={`w-full min-h-screen overflow-y-scroll ${
                openSearchDoctors ? "fixed" : "hidden"
            } inset-0 z-70 flex flex-col items-center justify-start px-2.5 py-10 md:px-40 bg-black/80 text-white backdrop-blur-md animate-fadeIn`}
        >
            {/* زرار خروج علوي سريع وواضح */}
            <div className="w-full max-w-2xl flex justify-end mb-2">
                <button
                    type="button"
                    onClick={() => setOpenSearchDoctors(false)}
                    className="flex items-center gap-1.5 bg-red-600/20 text-red-500 hover:bg-red-600 hover:text-white px-4 py-2 rounded-xl transition-all font-bold text-sm cursor-pointer"
                >
                    <X className="text-xl" /> <span>{closeSearchLabel}</span>
                </button>
            </div>

            {/* صندوق البحث (متوافق مع الدارك واللايت مود) */}
            <div className="w-full max-w-2xl relative mb-6">
                <input
                    className={`w-full p-4 rounded-2xl border-2 outline-none shadow-lg text-lg transition-colors ${
                        mode === "light"
                            ? "bg-gray-100 text-black border-gray-300 focus:border-blue-600"
                            : "bg-slate-900/90 text-white border-slate-700 focus:border-blue-500"
                    }`}
                    type="text"
                    placeholder={placeholderLabel}
                    value={searchQuery}
                    onChange={(e: React.ChangeEvent<HTMLInputElement>) => {
                        handleSearch(e.target.value);
                    }}
                    autoFocus
                />
            </div>

            {/* نتائج البحث مقسمة ومرتبة */}
            <div className="w-full max-w-2xl flex flex-col gap-4">
                {/* قسم الأطباء */}
                {searchedDoctors.length > 0 && (
                    <>
                        <h4 className="text-blue-500 text-sm font-bold px-2">
                            {doctorsSectionLabel} ({searchedDoctors.length})
                        </h4>
                        {searchedDoctors.map(doctor => (
                            <SearchResult profile={doctor} key={doctor?.id} />
                        ))}
                    </>
                )}

                {/* قسم العيادات */}
                {searchedClinics.length > 0 && (
                    <>
                        <h4 className="text-green-500 text-sm font-bold px-2 mt-2">
                            {clinicsSectionLabel} ({searchedClinics.length})
                        </h4>
                        {searchedClinics.map(clinic => (
                            <Link
                                href={`/clinic/${clinic.id}`}
                                key={clinic.id}
                                onClick={() => setOpenSearchDoctors(false)}
                                className={`flex items-center gap-4 p-3 rounded-2xl border transition shadow-md ${
                                    mode === "light"
                                        ? "bg-white border-gray-200 text-black"
                                        : "bg-[#102034] border-slate-700 text-white"
                                } hover:border-blue-500`}
                            >
                                <div className="relative w-12 h-12 rounded-full overflow-hidden bg-slate-800 shrink-0 border border-blue-500">
                                    <Image
                                        src={clinic.clinic_image || "/images/images (9).png"}
                                        alt={clinic.clinic_name}
                                        fill
                                        className="object-cover"
                                    />
                                </div>
                                <div>
                                    <h3 className="font-bold text-blue-500 text-base">
                                        {clinic.clinic_name}
                                    </h3>
                                </div>
                            </Link>
                        ))}
                    </>
                )}

                {/* قسم المستخدمين الآخرين */}
                {searchedUsers.length > 0 && (
                    <>
                        <h4 className="text-gray-500 text-sm font-bold px-2 mt-2">
                            {usersSectionLabel} ({searchedUsers.length})
                        </h4>
                        {searchedUsers.map(user => (
                            <SearchResult profile={user} key={user?.id} />
                        ))}
                    </>
                )}
            </div>

            {/* زرار إغلاق سفلي كبير */}
            <XCircleFill
                onClick={() => setOpenSearchDoctors(false)}
                className={`mt-15 text-3xl hover:text-red-600 ${
                    mode === "light" ? "text-black" : "text-white"
                } cursor-pointer transition-transform hover:scale-110`}
            />
        </section>
    );
}