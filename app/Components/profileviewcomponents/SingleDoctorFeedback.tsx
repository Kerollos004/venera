/* eslint-disable react-hooks/set-state-in-effect */
"use client"
import React, { useEffect, useState } from 'react'
import { feedBack, ProfileType } from '../assets/assets'
import { supabase } from '../assets/supabase-client'
import Link from 'next/link'
import Image from 'next/image'
import subImg from "../../../public/images/doc-removebg-preview.png"
import { useThemeContext } from '../assets/contexts'
import { StarFill } from 'react-bootstrap-icons'

export default function SingleDoctorFeedback({ feedback }: { feedback: feedBack }) {
    const [owner, setOwner] = useState<ProfileType | null>(null)
    const { mode } = useThemeContext()

    const getFeedbackOwner = async () => {
        if (!feedback?.feedback_owner) return
        const { data, error } = await supabase
            .from("users")
            .select("*")
            .eq("id", feedback.feedback_owner)
            .maybeSingle()

        if (!data || error) {
            console.log("error in getting owner", error?.message)
            return
        }
        setOwner(data)
    }

    useEffect(() => {
        getFeedbackOwner()
    }, [feedback?.feedback_owner])

    const rating = Math.max(0, Math.min(5, Number(feedback?.feedback_rate) || 0))

    return (
        <div className={`p-3 flex flex-col items-center justify-center gap-2.5 ${mode === "light" ? "bg-white text-black" : "bg-[#102034] text-white"} rounded-3xl`}>
            <Link href={`/visitors/${owner?.id}`}>
                <Image
                    src={owner?.doctorImage ? owner.doctorImage : subImg}
                    alt={owner?.doctorName || 'Doctor avatar'}
                    width={200}
                    height={200}
                    loading='lazy'
                    className='w-24 h-24 rounded-full border-2 border-blue-600 mb-1 object-cover object-top shrink-0'
                />
            </Link>
            <h3 className='text-2xl text-center text-blue-600'>{owner?.doctorName}</h3>
            <p className='text-xl'>{feedback.feedback}</p>
            {rating > 0 && (
                <div>
                    {Array.from({ length: rating }).map((_, i) => (
                        <StarFill key={i} className='mx-1 text-yellow-400 inline-block' size={18} />
                    ))}
                </div>
            )}
        </div>
    )
}