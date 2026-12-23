"use client"
import { useEffect, useState } from "react"
import { HeartFill, ChatDotsFill, PostcardFill, PeopleFill } from "react-bootstrap-icons"
import { useThemeContext } from "../assets/contexts"
import "../../reacti18"
import { useTranslation } from "react-i18next"
import { ProfileType } from "../assets/assets"
import { supabase } from "../assets/supabase-client"

export default function DasboardStats({ profile, comments }: { profile: ProfileType; comments: number }) {
    const { mode } = useThemeContext()
    const { t } = useTranslation()
    const [followersCount, setFollowersCount] = useState<number>(0)

    const profileLikes =
        profile?.doctorPosts?.reduce((acc, curr) => acc + (Number(curr?.likes) || 0), 0) ?? 0

    useEffect(() => {
        if (!profile?.id) return
        let cancelled = false

        const fetchFollowersCount = async () => {
            const { count, error } = await supabase
                .from("follows")
                .select("follower_id", { count: "exact", head: true })
                .eq("following_id", profile.id)

            if (!error && !cancelled) {
                setFollowersCount(count ?? 0)
            }
        }

        fetchFollowersCount()

        return () => {
            cancelled = true
        }
    }, [profile?.id])

    const cardTone = mode === "light" ? "bg-gray-300 text-black" : "text-white bg-[#1e293b]"

    return (
        <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5 mb-3.5">
            <article className={`p-3 rounded-3xl ${cardTone}`}>
                <div className="flex justify-between items-center mb-2">
                    <h3 className="capitalize text-2xl">{t("dashboard.allPosts")}</h3>
                    <PostcardFill className="text-2xl" />
                </div>
                <span className="text-3xl text-blue-600">{profile?.doctorPosts?.length ?? 0}</span>
            </article>

            <article className={`p-3 rounded-3xl ${cardTone}`}>
                <div className="flex justify-between items-center mb-2">
                    <h3 className="capitalize text-2xl">{t("dashboard.allLikes")}</h3>
                    <HeartFill className="text-2xl" />
                </div>
                <span className="text-3xl text-blue-600">{profileLikes}</span>
            </article>

            <article className={`p-3 rounded-3xl ${cardTone}`}>
                <div className="flex justify-between items-center mb-2">
                    <h3 className="capitalize text-2xl">{t("dashboard.allComments")}</h3>
                    <ChatDotsFill className="text-2xl" />
                </div>
                <span className="text-3xl text-blue-600">{comments}</span>
            </article>

            <article className={`p-3 rounded-3xl ${cardTone}`}>
                <div className="flex justify-between items-center mb-2">
                    <h3 className="capitalize text-2xl">{t("follows.followers")}</h3>
                    <PeopleFill className="text-2xl" />
                </div>
                <span className="text-3xl text-blue-600">{followersCount}</span>
            </article>
        </section>
    )
}