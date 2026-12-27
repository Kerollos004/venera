import type { Metadata } from "next";
import { supabase } from '../Components/assets/supabase-client';
import Post from '../Components/communitycomponents/Post';
import { ProfileType } from "../Components/assets/assets";
import ClinicPost from "../Components/clincsComponents/ClinicPost";
import Header from "../Components/basiccomponents/Header";
import Footer from "../Components/basiccomponents/Footer";
export const dynamic = 'force-dynamic';
export const revalidate = 0;

export const metadata: Metadata = {
    title: "Veneraup - فينيرا أب | منصة الأطباء والعيادات وحجز المواعيد",
    description: "منصة فينيرا أب (Veneraup) المتكاملة للأطباء والمراكز الطبية لحجز المواعيد، إدارة العيادات، ومتابعة الحالات الطبية بسهولة.",
};

// دالة منفصلة لجلب بيانات العيادة بناءً على الـ clinic_id أو الـ post
async function fetchClinicForPost(clinicId: string) {
    if (!clinicId) return { clinic_name: "عيادة طبية", clinic_image: "" };

    const { data, error } = await supabase
        .from("clinics")
        .select("*")
        .eq("id", clinicId)
        .maybeSingle();

    if (error || !data) {
        return { clinic_name: "عيادة طبية", clinic_image: "" };
    }

    return data;
}

export default async function Feed() {
    // 1. جلب أحدث 20 بوست عادي
    const { data: posts } = await supabase
        .from("posts")
        .select("*")
        .order('created_at', { ascending: false })
        .range(0, 19);

    // 2. جلب أحدث 20 بوست عيادة
    const { error, data: clinicPosts } = await supabase
        .from("clinic_posts")
        .select("*")
        .order('created_at', { ascending: false })
        .range(0, 19);
    
    if (error) {
        console.log("error in getting clinic posts", error.message);
    }

    const allPosts = posts || [];
    const allClinicPosts = clinicPosts || [];

    // 3. جلب بيانات الدكاترة للبوستات العادية
    const userIds = [...new Set(allPosts.map(p => p.user_id))];
    let currentUsers: ProfileType[] = [];
    if (userIds.length > 0) {
        const { data: users } = await supabase
            .from("users")
            .select("*")
            .in('id', userIds);
        currentUsers = users || [];
    }

    return (

            <>
        <Header />
        <main className='w-full min-h-screen bg-fixed grid grid-cols-1 gap-4 px-3.5 pt-20 md:px-40 lg:px-80 md:pt-20 py-10'>

            {/* عرض بوستات العيادات بعد جلب بيانات كل عيادة بشكل مستقل */}
            {await Promise.all(
                allClinicPosts.map(async (cp) => {
                    // بنستدعي الدالة المنفصلة لجلب بيانات العيادة الخاصة بالبوست ده
                    const clinicData = await fetchClinicForPost(cp.clinic_id);

                    return (
                        <ClinicPost 
                            key={cp.id} 
                            post={cp} 
                            clinic={clinicData} 
                        />
                    );
                })
            )}

            {/* عرض البوستات العادية */}
            {allPosts.map((post) => {
                const matchedUser = currentUsers.find((user) => user.id === post.user_id);
                return (
                    <Post 
                        key={post.id} 
                        post={post} 
                        profile={matchedUser} 
                    />
                );
            })}
        </main>
        <Footer/>
            </>

    );
}