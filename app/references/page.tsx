"use client"

import React, { useEffect, useMemo, useState } from "react"
import Image from "next/image"
import { useTranslation } from "react-i18next"
import { Search, X, ShieldAlert, CheckCircle2, Lightbulb } from "lucide-react"

import { useThemeContext } from "../Components/assets/contexts"
import {
  REFERENCE_CASES,
  type ReferenceCase,
  type ReferenceCategory,
} from "../Components/assets/referenceCase"

import Header from "../Components/basiccomponents/Header"
import Footer from "../Components/basiccomponents/Footer"

import "../reacti18"

type TabFilter = "all" | ReferenceCategory

const TABS: TabFilter[] = ["all", "emergency", "interview"]

const countOf = (tab: TabFilter) =>
  tab === "all" ? REFERENCE_CASES.length : REFERENCE_CASES.filter((c) => c.category === tab).length

// الصور مقاسها 8:5 فالإطار بنفس النسبة
function CaseImage({ src, alt, className = "" }: { src: string; alt: string; className?: string }) {
  return (
    <div
      className={`relative w-full aspect-[8/5] rounded-xl overflow-hidden bg-[#eaf3f8] border border-slate-500/20 ${className}`}
    >
      <Image src={src} alt={alt} fill unoptimized className="object-cover" />
    </div>
  )
}

export default function ReferencesPage() {
  const { t, i18n } = useTranslation()
  const { mode } = useThemeContext()
  const isLight = mode === "light"
  const isAr = (i18n.language || "en").startsWith("ar")
  const lang = isAr ? "ar" : "en"

  const [tab, setTab] = useState<TabFilter>("all")
  const [specialty, setSpecialty] = useState<string>("all")
  const [query, setQuery] = useState<string>("")
  const [selectedCase, setSelectedCase] = useState<ReferenceCase | null>(null)

  // Esc يقفل الـ Modal ونوقف سكرول الصفحة وهو مفتوح
  useEffect(() => {
    if (!selectedCase) return
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setSelectedCase(null)
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = "hidden"
    window.addEventListener("keydown", onKey)
    return () => {
      document.body.style.overflow = previousOverflow
      window.removeEventListener("keydown", onKey)
    }
  }, [selectedCase])

  const specialties = useMemo(() => {
    const set = new Set(REFERENCE_CASES.map((item) => item.specialty))
    return ["all", ...Array.from(set)]
  }, [])

  const filteredCases = useMemo(() => {
    const q = query.trim().toLowerCase()

    return REFERENCE_CASES.filter((item) => {
      if (tab !== "all" && item.category !== tab) return false
      if (specialty !== "all" && item.specialty !== specialty) return false
      if (!q) return true

      return [
        item.title.ar,
        item.title.en,
        item.caseSummary.ar,
        item.caseSummary.en,
        item.problem.ar,
        item.problem.en,
        item.specialty,
        ...(item.teethFdi || []),
      ]
        .join(" ")
        .toLowerCase()
        .includes(q)
    })
  }, [tab, specialty, query])

  const specialtyLabel = (spec: string) =>
    t(`community.specialties.${spec}`, { defaultValue: spec.replace("_", " ") })

  const categoryLabel = (category: ReferenceCategory) =>
    t(`references.category.${category}`, {
      defaultValue:
        category === "emergency" ? (isAr ? "طوارئ" : "Emergency") : isAr ? "انترفيو" : "Interview",
    })

  const categoryClass = (category: ReferenceCategory) =>
    category === "emergency"
      ? `bg-rose-500/15 border-rose-500/35 ${isLight ? "text-rose-700" : "text-rose-400"}`
      : `bg-amber-500/15 border-amber-500/35 ${isLight ? "text-amber-700" : "text-amber-400"}`

  const badge = "px-2.5 py-0.5 rounded-full text-[11px] font-bold border"
  const specialtyClass = `${badge} bg-blue-600/15 text-blue-500 border-blue-500/30`

  const cardClass = isLight
    ? "bg-white text-slate-900 border-slate-200 hover:border-blue-500/60"
    : "bg-[#1e293b] text-slate-100 border-slate-700/80 hover:border-blue-500/70"

  const inputClass = `w-full rounded-xl px-3.5 py-2.5 text-sm border outline-none transition ${
    isLight
      ? "bg-white text-slate-900 border-slate-300 focus:border-blue-500"
      : "bg-[#0f172a] text-slate-100 border-slate-700 focus:border-blue-500"
  }`

  return (
    <>
      <Header />
      <main
        dir={isAr ? "rtl" : "ltr"}
        className="w-full min-h-screen pt-20 pb-20 md:pt-22 md:pb-12 px-4 sm:px-6 lg:px-8"
      >
        <div className="max-w-7xl mx-auto">
          <header className="mb-6">
            <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight">
              {t("references.title", { defaultValue: "Clinical Reference Library" })}
            </h1>
            <p className="text-sm opacity-75 mt-1">
              {t("references.subtitle", {
                defaultValue: "10 emergency protocols and 10 interview/OSCE cases for quick review",
              })}
            </p>
          </header>

          <section
            className={`rounded-2xl border p-4 mb-6 shadow-sm ${
              isLight ? "bg-white/90 border-slate-200" : "bg-[#1e293b]/80 border-slate-700/80"
            }`}
          >
            <div className="flex flex-wrap items-center justify-between gap-3 mb-3.5">
              <div className="flex flex-wrap items-center gap-2">
                {TABS.map((key) => (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setTab(key)}
                    aria-pressed={tab === key}
                    className={`px-4 py-1.5 rounded-full text-xs font-bold transition cursor-pointer border ${
                      tab === key
                        ? "bg-blue-600 text-white border-blue-600"
                        : isLight
                          ? "bg-slate-100 text-slate-700 border-slate-200 hover:bg-slate-200"
                          : "bg-slate-900/70 text-slate-300 border-slate-700 hover:bg-slate-800"
                    }`}
                  >
                    {t(`references.tabs.${key}`, {
                      defaultValue: `${
                        key === "all"
                          ? isAr ? "الكل" : "All"
                          : key === "emergency"
                            ? isAr ? "طوارئ" : "Emergency"
                            : isAr ? "انترفيو" : "Interview"
                      } (${countOf(key)})`,
                    })}
                  </button>
                ))}
              </div>

              <span className="text-xs font-semibold opacity-75">
                {t("references.count", {
                  defaultValue: isAr ? "{{count}} حالة" : "{{count}} cases",
                  count: filteredCases.length,
                })}
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              <div className="relative md:col-span-2">
                <Search className="w-4 h-4 opacity-60 absolute top-1/2 -translate-y-1/2 start-3.5 pointer-events-none" />
                <input
                  type="search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder={t("references.searchPlaceholder", {
                    defaultValue: isAr
                      ? "ابحث باسم الحالة أو العَرَض أو رقم السن (مثلًا 36)..."
                      : "Search case, symptom, or FDI tooth (e.g. 36, 11)...",
                  })}
                  className={`${inputClass} ps-10`}
                />
              </div>

              <select
                value={specialty}
                onChange={(e) => setSpecialty(e.target.value)}
                className={inputClass}
              >
                {specialties.map((spec) => (
                  <option key={spec} value={spec}>
                    {spec === "all"
                      ? t("community.filters.allSpecialties", { defaultValue: "All specialties" })
                      : specialtyLabel(spec)}
                  </option>
                ))}
              </select>
            </div>
          </section>

          {filteredCases.length === 0 ? (
            <div className={`rounded-2xl border p-10 text-center text-sm ${cardClass}`}>
              {t("references.empty", { defaultValue: "No matching reference cases found." })}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredCases.map((item) => (
                <article
                  key={item.id}
                  role="button"
                  tabIndex={0}
                  onClick={() => setSelectedCase(item)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault()
                      setSelectedCase(item)
                    }
                  }}
                  className={`rounded-2xl border p-4 cursor-pointer transition shadow-sm flex flex-col focus-visible:outline-2 focus-visible:outline-blue-500 ${cardClass}`}
                >
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <span className={`${badge} ${categoryClass(item.category)}`}>
                      {categoryLabel(item.category)}
                    </span>
                    <span className={specialtyClass}>{specialtyLabel(item.specialty)}</span>
                  </div>

                  <CaseImage src={item.image} alt={item.title[lang]} className="mb-3" />

                  <h2 className="text-base font-bold leading-snug mb-1.5">{item.title[lang]}</h2>
                  <p className="text-xs opacity-80 leading-relaxed line-clamp-3 mb-4">
                    {item.caseSummary[lang]}
                  </p>

                  <div className="mt-auto pt-3 border-t border-slate-500/25 flex items-center justify-between text-xs">
                    <span dir="ltr" className="font-mono opacity-75">
                      {item.teethFdi?.length
                        ? `FDI: ${item.teethFdi.join(", ")}`
                        : t("references.general", { defaultValue: isAr ? "عام" : "General" })}
                    </span>
                    <span className="text-blue-500 font-bold">
                      {t("references.openCase", {
                        defaultValue: isAr ? "عرض البروتوكول ←" : "View protocol →",
                      })}
                    </span>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>

        {selectedCase && (
          <div
            onClick={() => setSelectedCase(null)}
            className="fixed inset-0 z-[100] flex items-center justify-center bg-black/65 p-4"
          >
            <div
              role="dialog"
              aria-modal="true"
              aria-labelledby="case-title"
              onClick={(e) => e.stopPropagation()}
              className={`w-full max-w-2xl max-h-[88vh] overflow-y-auto rounded-2xl border p-5 md:p-6 shadow-2xl ${
                isLight
                  ? "bg-white text-slate-900 border-slate-200"
                  : "bg-[#0f172a] text-slate-100 border-slate-700"
              }`}
            >
              <div className="flex items-start justify-between gap-3 mb-4">
                <div>
                  <div className="flex flex-wrap items-center gap-2 mb-2">
                    <span className={`${badge} ${categoryClass(selectedCase.category)}`}>
                      {categoryLabel(selectedCase.category)}
                    </span>
                    <span className={specialtyClass}>{specialtyLabel(selectedCase.specialty)}</span>
                    {!!selectedCase.teethFdi?.length && (
                      <span dir="ltr" className={`${badge} font-mono border-slate-500/50`}>
                        FDI: {selectedCase.teethFdi.join(", ")}
                      </span>
                    )}
                  </div>
                  <h3 id="case-title" className="text-xl font-extrabold">
                    {selectedCase.title[lang]}
                  </h3>
                </div>

                <button
                  type="button"
                  autoFocus
                  onClick={() => setSelectedCase(null)}
                  aria-label={isAr ? "إغلاق" : "Close"}
                  className="p-2 rounded-xl hover:bg-slate-500/15 cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <CaseImage
                src={selectedCase.image}
                alt={selectedCase.title[lang]}
                className="max-w-lg mx-auto mb-4"
              />

              <div className="space-y-4 text-sm leading-relaxed">
                <div>
                  <h4 className="font-bold mb-1">
                    {t("references.caseSummary", { defaultValue: "Case Scenario" })}
                  </h4>
                  <p className="opacity-85">{selectedCase.caseSummary[lang]}</p>
                </div>

                <div>
                  <h4 className="font-bold mb-1">
                    {t("references.problem", { defaultValue: "Core Problem" })}
                  </h4>
                  <p className="opacity-85">{selectedCase.problem[lang]}</p>
                </div>

                <div className="rounded-xl border border-rose-500/35 bg-rose-500/10 p-3.5">
                  <h4
                    className={`font-bold flex items-center gap-1.5 mb-2 ${isLight ? "text-rose-700" : "text-rose-400"}`}
                  >
                    <ShieldAlert className="w-4 h-4" />
                    {t("references.redFlags", { defaultValue: "Red Flags / Urgent Referral" })}
                  </h4>
                  <ul
                    className={`list-disc list-inside space-y-1 ${isLight ? "text-rose-900" : "text-rose-200"}`}
                  >
                    {selectedCase.redFlags[lang].map((flag) => (
                      <li key={flag}>{flag}</li>
                    ))}
                  </ul>
                </div>

                <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-3.5">
                  <h4
                    className={`font-bold flex items-center gap-1.5 mb-2 ${isLight ? "text-emerald-700" : "text-emerald-400"}`}
                  >
                    <CheckCircle2 className="w-4 h-4" />
                    {t("references.solution", { defaultValue: "Step-by-Step Protocol" })}
                  </h4>
                  <ol className="list-decimal list-inside space-y-1.5">
                    {selectedCase.solutionSteps[lang].map((step) => (
                      <li key={step}>{step}</li>
                    ))}
                  </ol>
                </div>

                {selectedCase.interviewTip && (
                  <div className="rounded-xl border border-amber-500/35 bg-amber-500/10 p-3.5">
                    <h4
                      className={`font-bold flex items-center gap-1.5 mb-1 ${isLight ? "text-amber-700" : "text-amber-400"}`}
                    >
                      <Lightbulb className="w-4 h-4" />
                      {t("references.interviewTip", { defaultValue: "Interview Takeaway" })}
                    </h4>
                    <p>{selectedCase.interviewTip[lang]}</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </main>
      <Footer />
    </>
  )
}