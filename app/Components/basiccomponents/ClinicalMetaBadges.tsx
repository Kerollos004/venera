"use client"
import React from "react"
import { useTranslation } from "react-i18next"
import "../../reacti18"
import { useThemeContext } from "../assets/contexts"
import type { ClinicalCaseMeta } from "../assets/assets" // أو عدّل مسار النوع حسب مكان تعريفه

type Props = {
  meta?: ClinicalCaseMeta | null
}

export default function ClinicalMetaBadges({ meta }: Props) {
  const { t } = useTranslation()
  const { mode } = useThemeContext()
  const isLight = mode === "light"

  if (!meta) return null

  const specialty = meta.specialty?.trim()
  const shade = meta.shade?.trim()
  const materials = Array.isArray(meta.materials) ? meta.materials.filter(Boolean) : []
  const teeth = Array.isArray(meta.teethFdi) ? meta.teethFdi.filter(Boolean) : []
  const needsSecondOpinion = Boolean(meta.seekSecondOpinion)

  const hasAny = specialty || shade || materials.length > 0 || teeth.length > 0 || needsSecondOpinion
  if (!hasAny) return null

  const chipBase = `inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold border ${
    isLight
      ? "bg-white/80 text-slate-800 border-slate-300"
      : "bg-slate-900/70 text-slate-200 border-slate-700"
  }`

  return (
    <div className="flex flex-wrap items-center gap-1.5 mb-3">
      {needsSecondOpinion && (
        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold bg-amber-500/20 text-amber-400 border border-amber-500/40">
          {t("dashboard.add.metaData.secondOpinionBadge", {
            defaultValue: "Second Opinion",
          })}
        </span>
      )}

      {specialty && (
        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-blue-600/15 text-blue-500 border border-blue-500/30">
          {t(`dashboard.add.metaData.specialties.${specialty}`, {
            defaultValue: specialty,
          })}
        </span>
      )}

      {teeth.length > 0 && (
        <span dir="ltr" className={chipBase}>
          FDI: {teeth.slice(0, 6).join(", ")}
          {teeth.length > 6 ? ` +${teeth.length - 6}` : ""}
        </span>
      )}

      {materials.slice(0, 3).map((mat, i) => (
        <span key={`${mat}-${i}`} className={chipBase}>
          {mat}
        </span>
      ))}

      {shade && <span className={chipBase}>{shade}</span>}
    </div>
  )
}
