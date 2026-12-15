import { supabase } from "@/app/Components/assets/supabase-client"
import ClinicHead from "@/app/Components/clincsComponents/ClinicHead"
import ClinicDoctors from "@/app/Components/clincsComponents/ClinicDoctors"
import ClinicPosts from "@/app/Components/clincsComponents/ClinicPosts"
import ClinicFeedBacks from "@/app/Components/clincsComponents/ClinicFeedBacks"
import Header from "@/app/Components/basiccomponents/Header"
import Footer from "@/app/Components/basiccomponents/Footer"

export default async function ClinicPage({ params }: { params: Promise<{ id: string }> }) {
    const { id } = await params
    if (!id) {
        return
    }

    // 1. جلب بيانات العيادة
    const { data: clinic, error: clinicError } = await supabase
        .from("clinics")
        .select("*")
        .eq("id", id)
        .maybeSingle()

    if (!clinic || clinicError) {
        return
    }

    // 2. جلب الدكاترة المرتبطين بالعيادة
    const getClinicDoctors = async () => {
        const doctorIds = clinic.clinic_doctors || []
        if (doctorIds.length === 0) return []
        
        const { data, error } = await supabase
            .from("users")
            .select("*")
            .in("id", doctorIds)
            
        if (error) return []
        return data || []
    }

    // 3. جلب بوستات العيادة
    const getClinicPosts = async () => {
        const { error, data } = await supabase
            .from("clinic_posts")
            .select("*")
            .eq("clinic_id", id)
        .maybeSingle()

        if (error) return []
        return data || []
    }


    const getClinicFeedbacks = async () => {
        const { data, error: postsError } = await supabase
            .from("feedbacks")
            .select("*")
            .eq("feedback_doctor", clinic?.id);
        if (postsError) console.log("Error fetching posts:", postsError.message);
        return data || [] ;
    }

    const [clinicDoctors, clinicPosts , clinicFeedbacks ] = await Promise.all([
        getClinicDoctors(),
        getClinicPosts(),
        getClinicFeedbacks()
    ])
    
    return (
        <>
            <Header/>
            <main className='w-full min-h-screen bg-fixed overflow-x-hidden py-20 pt-20 px-3.5 md:px-10'>
            <ClinicHead clinic={clinic} />
            <ClinicDoctors clinicId={id} doctors={clinicDoctors} />
            <ClinicFeedBacks clinicId={id} feedbacks={clinicFeedbacks} />
            <ClinicPosts clinic={clinic} post={clinicPosts} />
            </main>
            <Footer/>
        </>    
    )
}