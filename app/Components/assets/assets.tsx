

//cases


export  interface postType {
    id?:string
    name: string,
    description?: string,
    images?: string[],
    type?: string,
    likes?: number,
    user_id?: string, 
    post_likers: string[],
}

export interface CommentType{
    id: string, 
    comment_text: string
    comment_likes: number, 
    post_id : string,
    owner_id: string,
    comment_likers: string[]
}



export interface ProfileType {
    id: string;
    doctorName: string;
    doctorTitle?: string;
    doctorImage?: string;
    doctorBio?: string;
    doctorCertificates?: postType[];
    doctorAchievements?:postType [];
    doctorPosts?: postType[];           
    currentPlan?: string,
    current_offer?: string,
    doctorType: string
    doctorPhoneNumber: string,
    doctorEmail: string,
    is_admin?:boolean , 
    created_at: string,
    doctorFeedbacks: feedBack[],
    doctorAddress: string,
    doctorAppointments :AppointmentType []
}



//login and signup

export interface Logintype{
    email:string
    password: string,
}

export interface signupType{
    doctorName: string,
    doctorPhoneNumber: string,
    doctorEmail: string,
    doctorImage?: string,
    password: string,
    doctorType: string,
    doctorBio: string,
    id: string,
    doctorTitle: string,
    doctorAddress:string
}

//payment details

export interface paymentPlan  {
    id: number, 
    name: string, 
    selected:boolean
}

export const paymentPlans: paymentPlan[] = [
    {
        id: 0, 
        name: "free",
        selected:false
    },
    {
        id: 1, 
        name: "pro",
        selected:false
    },
    {
        id: 2, 
        name: "premium",
        selected:false
    }
] 

//payment offer

export interface PaymentOffer {
    id: number,
    name: string,
    proValue: number,
    premValue:number
}

export const PaymentOffers: PaymentOffer[] = [
    {
        id: 1,
        name: " one month",
        proValue: 250,
        premValue:400
    },
    {
        id: 2,
        name: "three months",
        proValue: 500,
        premValue:800
    },
    {
        id: 3,
        name: " six months",
        proValue: 1000,
        premValue:1600
    },
    {
        id: 4,
        name: "one year",
        proValue: 2250,
        premValue:3200
    }
]

//feed backs
export interface feedBack {
    id?: string, 
    feedback_owner?: string,
    feedback?: string,
    feedback_doctor?: string,
    feedback_rate?:number
}


// clinic

export interface ClinicType {
    id?: string;
    clinic_name: string;
    clinic_image: string;
    clinic_address: string;
    clinic_phone: string;
    clinic_doctors: string[];
    clinic_owner: string;
}

export interface ClinicPostType {
    id: string,
    name: string,
    description: string,
    images: string[],
    clinic_id: string,
    post_doctor: string
    post_likers: string[],
    doctor_image: string,
    doctor_name: string,
    likes:number
}

//  appointments

// 1. Interface لمواعيد الدكتور المتاحة
export interface ClinicSlotType {
    id: string;
    clinic_id: string;
    doctor_id: string;
    slot_date: string;
    slot_time: string;
    is_booked: boolean;
    created_at?: string;
}

// 2. Interface لحجوزات المرضى
export interface AppointmentType {
    id: string;
    slot_id: string;
    patient_id: string;
    doctor_id: string;
    clinic_id: string;
    disease_type?: string;          // نوع المرض / التشخيص
    examination_fee?: number;       // تكلفة الكشف
    platform_fee?: number;          // تكلفة منصة فينيرا
    status: string; // حالة الحجز
    created_at?: string;

}

export interface NewAppointmentDraft {
    id: string
    address: string
    date: string
    time: string
    hasOffer: boolean
    price: number | null
    oldPrice: number | null
    newPrice: number | null
    discountPercentage: number
}


export async function triggerPushNotification({
  userId,
  title,
  message,
  url = "/notifications",
}: {
  userId: string;
  title: string;
  message: string;
  url?: string;
}) {
  if (!userId) {
    console.warn("⚠️ triggerPushNotification: userId is missing");
    return null;
  }

  try {
    const res = await fetch("/api/send-push", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        userId,
        title,
        message,
        url,
      }),
    });

    const data = await res.json();
    if (!res.ok) {
      console.error("❌ Push API failed:", res.status, data);
    }
    return data;
  } catch (err) {
    console.error("❌ Network error calling /api/send-push:", err);
    return null;
  }
}

export type ClinicalCaseMeta = {
    specialty?: "prosthodontics" | "endodontics" | "implantology" | "orthodontics" | "conservative" | "oral_surgery" | "periodontics" | string;
    teethFdi?: string[];         
    materials?: string[];       
    caseStage?: "initial" | "prep" | "shade" | "final" | "follow_up";
    shade?: string;              
    seekSecondOpinion?: boolean;  
};