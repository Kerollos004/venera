/* eslint-disable @typescript-eslint/no-explicit-any */
/* eslint-disable react-hooks/set-state-in-effect */
"use client"
import React, { Dispatch, SetStateAction, useEffect, useState } from 'react'
import { Drawer, DrawerHeader, DrawerContent, DrawerTitle } from '@/components/ui/drawer'
import { StarFill } from 'react-bootstrap-icons'
import { useThemeContext } from '../assets/contexts'
import { feedBack } from '../assets/assets'
import { supabase } from '../assets/supabase-client'
import { useTranslation } from 'react-i18next'

export default function AddFeedBack({ opened, setOPened, id }: { opened: boolean, setOPened: Dispatch<SetStateAction<boolean>>, id: string }) { 
    const { mode } = useThemeContext()
    const { t } = useTranslation()
    
    const [newFeedBack, setNewFeedBack] = useState<Partial<feedBack>>({
        feedback: '',
        feedback_rate: 0,
        feedback_doctor: id,
        feedback_owner: ''
    })
    
    const [clickedStars, setClickedStars] = useState<number>(0)
    
    const getuser = async () => {
        const { data: authUser, error: authError } = await supabase.auth.getUser()
        if (authError || !authUser?.user) {
            console.log("error in getting data", authError?.message)
            return
        }
        const userId = authUser.user.id
        if (userId) {
            setNewFeedBack(prev => ({ ...prev, feedback_owner: userId }))
        }
    }

    useEffect(() => {
        getuser()
    }, [])
    
    useEffect(() => {
        if (id) {
            setNewFeedBack(prev => ({ ...prev, feedback_doctor: id }))
        }
    }, [id])
    
    // دالة إرسال إشعار التقييم للطبيب صاحب البروفايل
const sendFeedbackNotification = async () => {
        try {
            if (!id || !newFeedBack.feedback_owner) return;

            if (id === newFeedBack.feedback_owner) return;

            // 1. نبحث الأول هل الـ id ده دكتور ولا عيادة؟
            let targetUserId = id;
            let targetUrl = `/profile/${id}`;

            // نجرب نبحث في جدول الدكاترة (users)
            const { data: doctorData } = await supabase
                .from("users")
                .select("id, doctorName")
                .eq("id", id)
                .maybeSingle();

            if (!doctorData) {
                // لو مش دكتور، يبقى غالباً ID عيادة! نروح نجيب صاحب العيادة من جدول الـ clinics
                const { data: clinicData } = await supabase
                    .from("clinics")
                    .select("clinic_owner, clinic_name") // تأكد من اسم عمود صاحب العيادة عندك (clinic_owner أو user_id أو post_doctor)
                    .eq("id", id)
                    .maybeSingle();

                if (clinicData && (clinicData.clinic_owner || (clinicData as any).user_id)) {
                    targetUserId = clinicData.clinic_owner || (clinicData as any).user_id;
                    targetUrl = `/clinics/${id}`; // أو مسار عرض تفاصيل العيادة عندك
                }
            }

            if (!targetUserId) return;

            // 2. جلب اسم الطبيب اللي عمل التقييم
            const { data: senderData } = await supabase
                .from("users")
                .select("doctorName")
                .eq("id", newFeedBack.feedback_owner)
                .maybeSingle();

            const senderName = senderData?.doctorName || "أحد الأطباء";
            const rateValue = newFeedBack.feedback_rate || 0;

            // 3. إرسال الإشعار بالشكل السليم سواء لدكتور أو لصاحب عيادة
            const { error } = await supabase.from("notifications").insert([{
                user_id: targetUserId, // هتروح لصاحب البروفايل أو لصاحب العيادة الصح
                post_id: null,
                title: "تقييم جديد ⭐",
                body: `قام ${senderName} بتقييمك بـ ${rateValue} نجوم`,
                url: targetUrl,
                type: "feedback",
                is_read: false
            }]);

            if (error) {
                console.error("🔥 Error sending feedback notification:", error.message);
            }
        } catch (err) {
            console.error("Unexpected error in feedback notification:", err);
        }
    };

    const handleAddFeedBack = async () => {
        const { error, data } = await supabase.from("feedbacks").insert([newFeedBack])
        if (error) {
            console.log("error in adding feedbacks", error?.message)
        } else {
            console.log("Feedback added successfully", data)
            
            // إرسال الإشعار بعد نجاح إضافة التقييم
            await sendFeedbackNotification()

            setNewFeedBack({ feedback: '', feedback_rate: 0, feedback_doctor: id, feedback_owner: newFeedBack.feedback_owner })
            setClickedStars(0)
            setOPened(false)
        }
    }
    
    const starsRate = () => {
        return Array.from({ length: 5 }).map((_, i) => {
            const starNumber = i + 1; 
            const isSelected = clickedStars >= starNumber;

            return (
                <StarFill 
                    key={i}
                    onClick={() => {
                        setClickedStars(starNumber)
                        setNewFeedBack(prev => ({ ...prev, feedback_rate: starNumber }))
                    }} 
                    size={24} 
                    className={`inline-block mx-1 cursor-pointer transition-colors ${
                        isSelected ? "text-yellow-400 fill-yellow-400" : "text-gray-400"
                    }`} 
                />
            )
        })
    }

    return (
        <Drawer
            open={opened}
            onOpenChange={(open) => setOPened(open)}
        >
            <DrawerContent className={`overflow-y-auto [scrollbar-width:none] [-ms-overflow-style:none] flex [&::-webkit-scrollbar]:hidden h-[50vh] ${mode === "light" ? "bg-gray-300 text-black" : "bg-gray-800 text-white"}`}>
                <div className="flex justify-center my-2.5">
                    <div className="w-2/5 h-2 rounded-lg bg-blue-300"></div>
                </div>
                
                <DrawerHeader>
                    <DrawerTitle className="mb-2.5 capitalize text-center text-3xl text-blue-600">
                        {t("feedback.title")}
                    </DrawerTitle>
                </DrawerHeader>

                <div className="p-4 mb-3 flex flex-col items-center gap-4 overflow-y-auto [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden">
                    <textarea 
                        value={newFeedBack?.feedback || ''}
                        onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) => {
                            e.preventDefault()
                            const val = e.target.value
                            setNewFeedBack(prev => ({ ...prev, feedback: val }))
                        }}
                        placeholder={t("feedback.placeholder")} 
                        className='w-full md:w-[700px] text-xl p-3 border border-gray-200 focus:border-blue-600 rounded-3xl bg-transparent' 
                    ></textarea>
                    
                    {/* النجوم */}
                    <div className="flex items-center">
                        {starsRate()}
                    </div>

                    <button 
                        onClick={async (e) => {
                            e.preventDefault()
                            await handleAddFeedBack()
                        }} 
                        className='w-full md:w-[700px] text-2xl p-3 bg-blue-600 text-white rounded-3xl hover:bg-blue-800 transition-colors cursor-pointer'
                    > 
                        {t("feedback.submit")} 
                    </button>
                </div>
            </DrawerContent>
        </Drawer>
    )
}