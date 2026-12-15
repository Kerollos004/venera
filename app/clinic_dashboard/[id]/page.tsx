import { supabase } from '@/app/Components/assets/supabase-client';
import { notFound } from 'next/navigation';
import ClinicAddPost from '@/app/Components/clincsComponents/ClinicAddPost';
import ClinicDashboardDoctors from '@/app/Components/clincsComponents/ClinicDashboardDoctors';
import DashboardClinicQRCode from '@/app/Components/clincsComponents/ClinicQrCode';
import ClinicDashboardStats from '@/app/Components/clincsComponents/ClinicDashoardStats';
import ClinicDashboardPosts from '@/app/Components/clincsComponents/ClinicDashboardPosts';
import UpdateClinic from '@/app/Components/clincsComponents/UpdateClinic';
import Header from '@/app/Components/basiccomponents/Header';
import Footer from '@/app/Components/basiccomponents/Footer';

export default async function ClinicDashboard({ params }: { params: Promise<{ id: string }> }) {
    const { id } = await params;
    
    if (!id) {
        notFound();
    }

    // 1. جلب بيانات العيادة الأساسية من Supabase
    const { data: clinic, error } = await supabase
        .from("clinics")
        .select("*")
        .eq("id", id)
        .maybeSingle();

    if (error || !clinic) {
        notFound();
    }

    // 2. جلب بوستات العيادة بطريقة سليمة باستخدام clinic_id
    const { data: clinicPosts } = await supabase
        .from("clinic_posts")
        .select("*")
        .eq("clinic_id", id);
    
    const posts = clinicPosts || [];

    // 3. جلب عدد التعليقات للبوستات الخاصة بالعيادة
    let commentsCount = 0;
    try {
        if (posts.length > 0) {
            const postIds = posts.map(p => p.id);
            const { data: matchedComments } = await supabase
                .from("comments")
                .select("*")
                .in("post_id", postIds);
            commentsCount = matchedComments ? matchedComments.length : 0;
        }
    } catch (err) {
        console.log("Comments fetch note:", err);
    }

    return (
        <>
        <Header/>
        <main className='w-full min-h-screen bg-fixed overflow-x-hidden py-20 px-3.5 md:px-10'>
            {/* تمرير الأري الكاملة للبوستات لكي يتم حساب اللايكات والعدد بدقة */}
            <ClinicDashboardStats comments={commentsCount} posts={posts} />
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5 mt-3.5">
                <ClinicDashboardPosts posts={clinicPosts || []} />
                <ClinicDashboardDoctors clinicId={id} />
            </div>

            <ClinicAddPost clinicId={id} />

            <div className="grid mt-3.5 grid-cols-1 md:grid-cols-2 gap-2.5">
                <DashboardClinicQRCode clinicId={id} />
                <UpdateClinic clinicId={id} />
            </div>
            </main>
            <Footer/>
        </>    
    );
}