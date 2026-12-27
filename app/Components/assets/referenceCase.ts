export type ReferenceCategory = "emergency" | "interview"

export type LocalizedText = {
  ar: string
  en: string
}

export type LocalizedList = {
  ar: string[]
  en: string[]
}

export type ReferenceSpecialty =
  | "endodontics"
  | "oral_surgery"
  | "prosthodontics"
  | "conservative"
  | "orthodontics"
  | "implantology"
  | "periodontics"
  | "pedodontics"

export type ReferenceCase = {
  id: string
  category: ReferenceCategory
  specialty: ReferenceSpecialty
  teethFdi?: string[]
  image: string
  title: LocalizedText
  caseSummary: LocalizedText
  problem: LocalizedText
  redFlags: LocalizedList
  solutionSteps: LocalizedList
  interviewTip?: LocalizedText
}

export const REFERENCE_FALLBACK_IMAGE = "/images/references/fallback-dental.svg"

export const REFERENCE_IMAGE_MAP: Record<string, string> = {
  // Emergency cases (10/10)
  "em-01": "/images/references/em-pulpitis.png",
  "em-02": "/images/references/em-bleeding.png",
  "em-03": "/images/references/em-avulsion.png",
  "em-04": "/images/references/em-space-infection.png",
  "em-05": "/images/references/em-pericoronitis.png",
  "em-06": "/images/references/em-dry-socket.png",
  "em-07": "/images/references/em-luxation.png",
  "em-08": "/images/references/em-tmj-luxation.png",
  "em-09": "/images/references/em-crown-fracture.png",
  "em-10": "/images/references/em-debonded-crown.png",

  // Interview cases (10/10)
  "in-01": "/images/references/in-diagnosis.png",
  "in-02": "/images/references/in-shade.png",
  "in-03": "/images/references/in-isolation.png",
  "in-04": "/images/references/in-antibiotics.png",
  "in-05": "/images/references/in-consent.png",
  "in-06": "/images/references/in-implant-risk.png",
  "in-07": "/images/references/in-ortho-referral.png",
  "in-08": "/images/references/in-space-maintainer.png",
  "in-09": "/images/references/in-cracked-tooth.png",
  "in-10": "/images/references/in-ferrule.png",
}

export function getReferenceImage(item: Pick<ReferenceCase, "id" | "image">): string {
  return REFERENCE_IMAGE_MAP[item.id] || item.image || REFERENCE_FALLBACK_IMAGE
}

export const REFERENCE_CASES: ReferenceCase[] = [
  // ==========================================
  // 10 EMERGENCY CASES (حالات الطوارئ)
  // ==========================================
  {
    id: "em-01",
    category: "emergency",
    specialty: "endodontics",
    teethFdi: ["36"],
    image: REFERENCE_IMAGE_MAP["em-01"],
    title: {
      ar: "التهاب لبّي حاد غير عكسي (Irreversible Pulpitis)",
      en: "Acute Irreversible Pulpitis",
    },
    caseSummary: {
      ar: "مريض يراجع ليلًا بألم نابض شديد في الضرس السفلي يزداد مع الحرارة ولا يهدأ بالمسكنات.",
      en: "Patient presents with severe throbbing mandibular molar pain lingering to heat and unrelieved by analgesics.",
    },
    problem: {
      ar: "ضغط التهابي مرتفع داخل حجرة اللب مع احتمال وجود Periodontitis مصاحب.",
      en: "Elevated intrapulpal inflammatory pressure with possible periapical involvement.",
    },
    redFlags: {
      ar: ["تورم وجهي منتشر", "حرارة عالية أو وعكة عامة", "عدم استجابة للتخدير الموضعي بعد فحص التشخيص"],
      en: ["Diffuse facial swelling", "Fever or systemic malaise", "Refractory pain after diagnostic verification"],
    },
    solutionSteps: {
      ar: [
        "تأكيد التشخيص بالاختبارات اللبية والأشعة واستبعاد ألم محوّل.",
        "تخدير كافٍ (مع اعتبار IANB + buccal infiltration أو intraligamental عند اللزوم).",
        "عزل بـ Rubber Dam وعمل Pulpotomy أو Pulpectomy وتخفيف الإطباق.",
      ],
      en: [
        "Confirm diagnosis with pulp testing and radiographs; rule out referred pain.",
        "Achieve profound anesthesia (IANB plus supplemental techniques if needed).",
        "Rubber dam isolation, emergency pulpotomy/pulpectomy, and occlusal reduction.",
      ],
    },
    interviewTip: {
      ar: "أهم خطوة لتسكين الألم فورًا هي إزالة نسيج اللب الملتهب وتخفيف الـ Occlusion مش كتابة مضاد حيوي.",
      en: "Definitive relief comes from pulp extirpation and occlusal adjustment—not antibiotics alone.",
    },
  },
  {
    id: "em-02",
    category: "emergency",
    specialty: "oral_surgery",
    teethFdi: ["46"],
    image: REFERENCE_IMAGE_MAP["em-02"],
    title: {
      ar: "نزيف مستمر بعد الخلع",
      en: "Post-Extraction Hemorrhage",
    },
    caseSummary: {
      ar: "مريض عاد بعد 3 ساعات من خلع ضرس مع استمرار نزول دم من السنخ.",
      en: "Patient returns 3 hours post-extraction with persistent oozing from the socket.",
    },
    problem: {
      ar: "فشل تكوّن جلطة مستقرة أو رضّ للأنسجة الرخوة أو تأثير أدوية مضادة للتجلط.",
      en: "Failure of clot stabilization, soft-tissue trauma, or anticoagulant/antiplatelet effect.",
    },
    redFlags: {
      ar: ["نزيف غزير لا يتوقف بالضغط المباشر", "دوخة أو شحوب أو هبوط ضغط", "INR مرتفع خارج النطاق الآمن"],
      en: ["Brisk bleeding unresponsive to pressure", "Dizziness, pallor, or hypotension", "Supratherapeutic INR"],
    },
    solutionSteps: {
      ar: [
        "تهدئة المريض، إزالة الجلطات الرخوة، وتحديد مصدر النزيف تحت إضاءة جيدة.",
        "تخدير موضعي وضغط مباشر بشاش مبلل لمدة 15–20 دقيقة.",
        "وضع مادة مذيبة/موقفة للنزيف (مثل Gelatin sponge) وخياطة محكمة مع مراجعة الطبيب المعالج للأدوية.",
      ],
      en: [
        "Reassure patient, clear loose clots, and inspect socket/soft tissues under good light.",
        "Administer local anesthesia and apply firm gauze pressure for 15–20 minutes.",
        "Pack hemostatic agent (e.g., gelatin sponge), suture, and coordinate anticoagulants with physician.",
      ],
    },
  },
  {
    id: "em-03",
    category: "emergency",
    specialty: "oral_surgery",
    teethFdi: ["11", "21"],
    image: REFERENCE_IMAGE_MAP["em-03"],
    title: {
      ar: "خلع سنة دائمة كاملة (Tooth Avulsion)",
      en: "Avulsed Permanent Tooth",
    },
    caseSummary: {
      ar: "طفل أو شاب سقط على وجهه وخرجت القاطعة العلوية بالكامل من مكانها.",
      en: "Patient suffered trauma resulting in complete displacement of a maxillary central incisor.",
    },
    problem: {
      ar: "جفاف خلايا الرباط اللثوي (PDL) يقلل بشدة فرص نجاح إعادة الزرع.",
      en: "PDL cell desiccation rapidly lowers replantation prognosis.",
    },
    redFlags: {
      ar: ["فقدان وعي أو اشتباه ارتجاج مخ", "كسر في عظم الفك", "تجاوز زمن الجفاف الطويل مع تلف شديد"],
      en: ["Loss of consciousness or concussion signs", "Alveolar/jaw fracture", "Prolonged dry time with severe damage"],
    },
    solutionSteps: {
      ar: [
        "إمساك السن من التاج فقط وشطفه برفق بمحلول ملحي إذا كان متسخًا.",
        "إعادة زرعه في السنخ فورًا أو حفظه في حليب بارد/HBSS حتى الوصول للعيادة.",
        "تثبيت بـ Flexible splint ومتابعة علاج الجذور وتحديث الكزاز (Tetanus).",
      ],
      en: [
        "Handle by crown only; gently rinse debris with saline without scrubbing root.",
        "Replant immediately or store in cold milk/HBSS until chairside care.",
        "Apply flexible splinting, plan endodontic follow-up, and verify tetanus status.",
      ],
    },
  },
  {
    id: "em-04",
    category: "emergency",
    specialty: "oral_surgery",
    teethFdi: [],
    image: REFERENCE_IMAGE_MAP["em-04"],
    title: {
      ar: "عدوى فراغات وجهية وتورم قاع الفم",
      en: "Fascial Space Infection & Floor-of-Mouth Swelling",
    },
    caseSummary: {
      ar: "تورم سريع تحت الفك مع ارتفاع قاع الفم وصعوبة في بلع اللعاب.",
      en: "Rapid submandibular swelling with elevated floor of mouth and dysphagia.",
    },
    problem: {
      ar: "عدوى سنية منتشرة قد تهدد مجرى الهواء (مثل Ludwig's angina).",
      en: "Spreading odontogenic cellulitis with potential airway compromise.",
    },
    redFlags: {
      ar: ["ضيق نفس أو صرير تنفسي (Stridor)", "صعوبة بلع أو Trismus شديد", "حمى مرتفعة أو انتشار سريع للرقبة"],
      en: ["Dyspnea or stridor", "Severe dysphagia or trismus", "High fever or rapid cervical spread"],
    },
    solutionSteps: {
      ar: [
        "تقييم العلامات الحيوية ومجرى الهواء فورًا.",
        "تحويل عاجل لقسم الطوارئ / جراحة الوجه والفكين للتصريف والمضادات الوريدية.",
        "عدم الاكتفاء بعيادة خارجية إذا وُجدت علامات خطورة مجرى الهواء.",
      ],
      en: [
        "Assess vitals and airway patency immediately.",
        "Urgent referral to ED/OMFS for incision & drainage and IV antibiotics.",
        "Do not manage airway-threatening cases solely in an outpatient setting.",
      ],
    },
  },
  {
    id: "em-05",
    category: "emergency",
    specialty: "oral_surgery",
    teethFdi: ["38"],
    image: REFERENCE_IMAGE_MAP["em-05"],
    title: {
      ar: "التهاب حول التاج الحاد (Acute Pericoronitis)",
      en: "Acute Pericoronitis",
    },
    caseSummary: {
      ar: "ألم وتورم خلف ضرس العقل السفلي مع طعم سيئ وصعوبة خفيفة في فتح الفم.",
      en: "Pain and opercular swelling behind a mandibular third molar with bad taste and mild trismus.",
    },
    problem: {
      ar: "انحباس بقايا الطعام والبكتيريا تحت الـ Operculum مع احتمال عضّ السن المقابل.",
      en: "Food/plaque entrapment beneath the operculum, often aggravated by opposing trauma.",
    },
    redFlags: {
      ar: ["تورم يمتد للبلعوم أو الرقبة", "صعوبة بلع أو حرارة جهازية", "عدم تحسن بعد التفريغ الموضعي"],
      en: ["Pharyngeal or neck extension", "Dysphagia or fever", "No improvement after local debridement"],
    },
    solutionSteps: {
      ar: [
        "إرواء لطيف تحت الـ Operculum بمحلول ملحي أو Chlorhexidine وإزالة البقايا.",
        "تخفيف إطباق السن المقابل أو تلميع حوافه الحادة.",
        "تحديد خطة نهائية بعد هدوء الالتهاب (خلع أو إزالة الـ Operculum).",
      ],
      en: [
        "Gentle sub-opercular irrigation with saline/chlorhexidine and debris removal.",
        "Relieve opposing occlusal trauma if present.",
        "Schedule definitive management (extraction or operculectomy) once acute phase settles.",
      ],
    },
  },
  {
    id: "em-06",
    category: "emergency",
    specialty: "oral_surgery",
    teethFdi: ["36", "46"],
    image: REFERENCE_IMAGE_MAP["em-06"],
    title: {
      ar: "التهاب السنخ الجاف (Alveolar Osteitis / Dry Socket)",
      en: "Alveolar Osteitis (Dry Socket)",
    },
    caseSummary: {
      ar: "ألم عميق يمتد للأذن بعد 3 أيام من خلع ضرس سفلي مع سنخ فارغ وعظم مكشوف.",
      en: "Deep radiating otalgia 3 days post-extraction with an empty socket and exposed bone.",
    },
    problem: {
      ar: "تحلل أو فقدان مبكر للجلطة الدموية دون قيح صريح كعدوى شاملة.",
      en: "Premature fibrinolysis/loss of blood clot; localized osteitis rather than frank abscess.",
    },
    redFlags: {
      ar: ["تورم وجهي واضح أو حرارة", "إفراز صديدي غزير", "ألم لا يستجيب للمتابعة الموضعية"],
      en: ["Marked facial swelling or fever", "Purulent discharge", "Persistent pain despite local care"],
    },
    solutionSteps: {
      ar: [
        "إرواء السنخ بلطف بمحلول ملحي دافئ دون كشط عنيف للعظم.",
        "وضع ضمادة مهدئة مناسبة وتنظيم المسكنات.",
        "متابعة خلال 48–72 ساعة وتجنب المضادات الحيوية الروتينية بلا مبرر.",
      ],
      en: [
        "Gentle warm saline irrigation without aggressive curettage.",
        "Place appropriate obtundant dressing and optimize analgesia.",
        "Review in 48–72 hours; avoid routine antibiotics without systemic signs.",
      ],
    },
  },
  {
    id: "em-07",
    category: "emergency",
    specialty: "endodontics",
    teethFdi: ["11"],
    image: REFERENCE_IMAGE_MAP["em-07"],
    title: {
      ar: "إزاحة جانبية أو تداخل سنة (Lateral Luxation / Intrusion)",
      en: "Lateral Luxation or Intrusion",
    },
    caseSummary: {
      ar: "قاطعة علوية مائلة للداخل أو غائرة جزئيًا في العظم بعد صدمة مباشرة.",
      en: "Maxillary incisor displaced palatally or intruded following direct impact.",
    },
    problem: {
      ar: "تضرر الأوعية اللبّية والرباط اللثوي مع كسر محتمل في الجدار السنخي.",
      en: "Compromised pulp neurovascular supply with possible alveolar wall fracture.",
    },
    redFlags: {
      ar: ["تداخل كامل (Complete intrusion) مع اشتباه كسر فك", "نزيف أنفي أو تغير إطباق حاد", "أعراض عصبية"],
      en: ["Severe intrusion with suspected fracture", "Epistaxis or major malocclusion", "Neurologic signs"],
    },
    solutionSteps: {
      ar: [
        "تصوير شعاعي لتقييم وضع الجذر والعظم.",
        "ردّ الإزاحة الجانبية برفق تحت التخدير وتثبيت مرن؛ أما الـ Intrusion فيُدار حسب درجة الغور والنضج الجذري.",
        "متابعة حيوية اللب والتصوير الدوري لاكتشاف الامتصاص الجذري مبكرًا.",
      ],
      en: [
        "Radiograph to assess root position and alveolar integrity.",
        "Gently reposition luxated teeth under anesthesia and splint; manage intrusion by severity/root maturity.",
        "Monitor pulp vitality and radiographs for resorption.",
      ],
    },
  },
  {
    id: "em-08",
    category: "emergency",
    specialty: "oral_surgery",
    teethFdi: [],
    image: REFERENCE_IMAGE_MAP["em-08"],
    title: {
      ar: "خلع الفك الصدغي (TMJ Dislocation)",
      en: "Temporomandibular Joint Dislocation",
    },
    caseSummary: {
      ar: "مريض لا يستطيع إغلاق فمه بعد تثاؤب واسع أو علاج مطوّل مع ألم أمام الأذن.",
      en: "Patient locked in open mouth after yawning or prolonged procedure with preauricular discomfort.",
    },
    problem: {
      ar: "انزلاق اللقمة الفكية أمام الـ Articular eminence وانحباسها.",
      en: "Condylar head displaced anterior to the articular eminence.",
    },
    redFlags: {
      ar: ["تاريخ رضّ عنيف أو اشتباه كسر", "نزيف من قناة الأذن", "فشل الردّ البسيط"],
      en: ["Trauma with suspected fracture", "External canal bleeding", "Failed simple reduction"],
    },
    solutionSteps: {
      ar: [
        "تهدئة المريض وإرخاء العضلات (تخدير موضعي أو مسكن عند الحاجة).",
        "حماية الإبهامين وتطبيق ضغط لأسفل ثم للخلف على الأرحاء السفلية (مناورة ردّ).",
        "تثبيت مؤقت وتجنب الفتح الواسع وتحويل إذا استمر القفل.",
      ],
      en: [
        "Reassure patient and facilitate muscle relaxation.",
        "Protect thumbs and apply downward/posterior pressure on mandibular molars to reduce.",
        "Advise soft diet and restrict wide opening; refer if reduction fails.",
      ],
    },
  },
  {
    id: "em-09",
    category: "emergency",
    specialty: "conservative",
    teethFdi: ["21"],
    image: REFERENCE_IMAGE_MAP["em-09"],
    title: {
      ar: "كسر تاج مع انكشاف لبّي (Complicated Crown Fracture)",
      en: "Complicated Crown Fracture (Pulp Exposure)",
    },
    caseSummary: {
      ar: "كسر جزء من القاطعة العلوية مع ظهور نقطة حمراء نازفة من اللب.",
      en: "Fractured maxillary incisor with visible bleeding pulp exposure.",
    },
    problem: {
      ar: "انكشاف اللب للبيئة الفموية مع خطر التهاب أو نخر لبّي.",
      en: "Direct pulp exposure risking contamination and necrosis.",
    },
    redFlags: {
      ar: ["كسر جذري طولي أو حركية عالية", "وجود إزاحة مرافقة", "ألم شديد مستمر"],
      en: ["Vertical root fracture or high mobility", "Concomitant luxation", "Severe persistent pain"],
    },
    solutionSteps: {
      ar: [
        "تقييم نضج الجذر بالأشعة وحفظ القطعة المكسورة في محلول ملحي إن وُجدت.",
        "عزل بـ Rubber Dam وعمل Pulp Capping أو Partial Pulpotomy حسب الحالة.",
        "تغطية مؤقتة أو ترميم مباشر محكم ومتابعة لبيّة.",
      ],
      en: [
        "Radiograph to assess root maturity; keep fragment moist if available.",
        "Rubber dam isolation and direct pulp cap or partial pulpotomy as indicated.",
        "Seal restoration and monitor pulp response.",
      ],
    },
  },
  {
    id: "em-10",
    category: "emergency",
    specialty: "prosthodontics",
    teethFdi: ["14", "15"],
    image: REFERENCE_IMAGE_MAP["em-10"],
    title: {
      ar: "سقوط تاج أو جسر مؤقت/دائم مع حساسية",
      en: "Debonded Crown / Bridge with Sensitivity",
    },
    caseSummary: {
      ar: "مريض يراجع ومعه التاج في يده مع حساسية شديدة للهواء والبرد.",
      en: "Patient presents holding a dislodged crown with sharp sensitivity to air and cold.",
    },
    problem: {
      ar: "انكشاف العاج أو الدعامة وفقدان الإطباق المؤقت.",
      en: "Exposed dentin/core and loss of occlusal stability.",
    },
    redFlags: {
      ar: ["تسوس ثانوي عميق أو كسر جذر", "خراج ذروي أو تورم", "خطر ابتلاع أو استنشاق قطعة صغيرة"],
      en: ["Deep secondary caries or root fracture", "Periapical abscess", "Aspiration/ingestion risk"],
    },
    solutionSteps: {
      ar: [
        "تنظيف التاج والدعامة وفحص الملاءمة الهامشية والإطباق.",
        "استبعاد التسوس أو الكسر بالأشعة.",
        "إعادة الإلصاق المؤقت أو الدائم حسب الحالة وتصحيح أي تداخل إطباقي.",
      ],
      en: [
        "Clean crown and abutment; check marginal fit and occlusion.",
        "Rule out caries or fracture radiographically.",
        "Recement temporarily or definitively and adjust occlusion.",
      ],
    },
  },

  // ==========================================
  // 10 INTERVIEW / OSCE CASES (حالات وأسئلة انترفيو)
  // ==========================================
  {
    id: "in-01",
    category: "interview",
    specialty: "endodontics",
    teethFdi: ["36"],
    image: REFERENCE_IMAGE_MAP["in-01"],
    title: {
      ar: "تفريق الألم اللبي عن الألم اللثوي/الإطباقي",
      en: "Differentiating Pulpal vs. Periodontal/Occlusal Pain",
    },
    caseSummary: {
      ar: "مريض يشكي من ألم عند العض على ضرس مرمّم حديثًا بحشوة مركبة.",
      en: "Patient reports pain on biting on a recently restored posterior composite.",
    },
    problem: {
      ar: "الخلط بين ارتفاع الإطباق (Traumatic occlusion) والتهاب الذروة يسبب علاج جذور غير مبرر.",
      en: "Confusing high occlusion with apical pathology leads to unnecessary RCT.",
    },
    redFlags: {
      ar: ["غياب الاستجابة لاختبارات الحيوية مع تورم ذروي", "شق طولي واضح في الجذر"],
      en: ["Non-responsive pulp tests with swelling", "Obvious vertical root fracture"],
    },
    solutionSteps: {
      ar: [
        "أخذ تاريخ زمني دقيق لبدء الألم بعد الحشوة.",
        "فحص الإطباق بورق العض واختبار الحيوية والقرع.",
        "تعديل الحشوة أولًا إذا كان السبب إطباقيًا ثم المتابعة.",
      ],
      en: [
        "Clarify symptom onset relative to recent restoration.",
        "Perform articulating paper check, sensibility tests, and percussion.",
        "Adjust high occlusion first and reassess before endodontic entry.",
      ],
    },
    interviewTip: {
      ar: "دائمًا ابدأ بالـ Conservative diagnosis وورق العض قبل أي إجراء تداخلي.",
      en: "Always rule out reversible occlusal trauma before committing to root canal therapy.",
    },
  },
  {
    id: "in-02",
    category: "interview",
    specialty: "prosthodontics",
    teethFdi: ["11", "21"],
    image: REFERENCE_IMAGE_MAP["in-02"],
    title: {
      ar: "اختيار الدرجة اللونية (Shade Matching) وتجنب الـ Metamerism",
      en: "Shade Matching & Avoiding Metamerism",
    },
    caseSummary: {
      ar: "سؤال شائع: ليه الفينير أو التاج بيطابق اللون في العيادة وبيفرق في ضوء النهار؟",
      en: "Common interview prompt: Why does a crown match in-chair but clash in daylight?",
    },
    problem: {
      ar: "اختلاف التوزيع الطيفي للإضاءة (Metamerism) وجفاف الأسنان أثناء الاختيار.",
      en: "Metamerism across light sources and tooth dehydration during selection.",
    },
    redFlags: {
      ar: ["اختيار اللون بعد العزل الطويل أو التبييض الفوري", "تجاهل الـ Translucency والـ Value"],
      en: ["Matching after prolonged isolation or immediate bleaching", "Ignoring value and translucency"],
    },
    solutionSteps: {
      ar: [
        "اختيار اللون في بداية الجلسة قبل وضع الـ Rubber Dam.",
        "المقارنة تحت إضاءة متوازنة (5500K–6500K) مع مراعاة الـ Value أولًا.",
        "إرسال صور معايرة للمعمل مع خريطة لونية واضحة.",
      ],
      en: [
        "Match shade at the start of the visit before dehydration.",
        "Verify under balanced daylight/corrected lighting, prioritizing value.",
        "Send calibrated photos and a shade map to the lab.",
      ],
    },
    interviewTip: {
      ar: "الـ Value أهم من الـ Hue والـ Chroma في نجاح التطابق البصري.",
      en: "Value is the most critical determinant of perceived shade match.",
    },
  },
  {
    id: "in-03",
    category: "interview",
    specialty: "conservative",
    teethFdi: ["46"],
    image: REFERENCE_IMAGE_MAP["in-03"],
    title: {
      ar: "متى يكون العزل بـ Rubber Dam إلزاميًا وكيف تتعامل مع صعوبته؟",
      en: "Rubber Dam Indications & Challenging Cases",
    },
    caseSummary: {
      ar: "كيف تبرر استخدام الـ Rubber Dam في حشوة عميقة أو علاج جذور لمريض يرفضه؟",
      en: "How do you justify rubber dam isolation for deep restorations or RCT in a hesitant patient?",
    },
    problem: {
      ar: "التلوث اللعابي يضعف الـ Bonding ويزيد فشل الجذور، وخطر بلع الأدوات.",
      en: "Salivary contamination compromises bonding/endodontics and risks instrument aspiration.",
    },
    redFlags: {
      ar: ["انسداد أنفي شديد مع قلق خانق دون تدرج", "عدم توفر بديل آمن لحماية المجرى الهوائي"],
      en: ["Severe nasal obstruction with panic", "Lack of airway protection alternatives"],
    },
    solutionSteps: {
      ar: [
        "شرح الفائدة بلغة بسيطة (حماية الحلق + ثبات أفضل للحشوة).",
        "استخدام تقنيات مساعدة (split-dam، ربط الأسنان، أو clamp مناسب).",
        "توثيق أي استثناء نادر في الملف الطبي مع بدائل حماية.",
      ],
      en: [
        "Explain benefits plainly (airway safety and bond longevity).",
        "Use split-dam, floss ligatures, or appropriate clamps/barriers.",
        "Document rare exceptions with alternative safety precautions.",
      ],
    },
  },
  {
    id: "in-04",
    category: "interview",
    specialty: "periodontics",
    teethFdi: [],
    image: REFERENCE_IMAGE_MAP["in-04"],
    title: {
      ar: "متى تصف مضادًا حيويًا في طب الأسنان؟",
      en: "Antibiotic Stewardship in Dentistry",
    },
    caseSummary: {
      ar: "مريض عنده خراج موضعي صغير بدون حرارة ويطلب مضادًا حيويًا فقط.",
      en: "Patient with a localized abscess, no systemic signs, requesting antibiotics only.",
    },
    problem: {
      ar: "الإفراط في المضادات الحيوية يسبب مقاومة بكتيرية ولا يغني عن التصريف أو العلاج.",
      en: "Overuse drives resistance and fails to substitute for source control.",
    },
    redFlags: {
      ar: ["انتشار فراغي أو تورم وجهي متزايد", "حمى أو نقص مناعة", "عدم إمكانية التصريف الفوري"],
      en: ["Spreading cellulitis or facial swelling", "Fever or immunocompromised state", "Inability to achieve immediate drainage"],
    },
    solutionSteps: {
      ar: [
        "تحديد وجود علامات جهازية أو انتشار من عدمه.",
        "تقديم العلاج الموضعي (تصريف / فتح حجرة لبية) كأولوية.",
        "وصف المضاد فقط عند وجود استطباب سريري واضح.",
      ],
      en: [
        "Assess for systemic involvement or spreading infection.",
        "Prioritize definitive local source control (drainage/endodontic access).",
        "Prescribe antibiotics only when clinically indicated.",
      ],
    },
    interviewTip: {
      ar: "الجملة الذهبية: Source control first, antibiotics second.",
      en: "Core principle: source control first, antibiotics only as adjuncts.",
    },
  },
  {
    id: "in-05",
    category: "interview",
    specialty: "oral_surgery",
    teethFdi: ["48"],
    image: REFERENCE_IMAGE_MAP["in-05"],
    title: {
      ar: "إدارة الموافقة المستنيرة (Informed Consent) قبل خلع ضرس عقل سفلي",
      en: "Informed Consent for Mandibular Third Molar Extraction",
    },
    caseSummary: {
      ar: "أشعة بانورامية تُظهر قرب جذر ضرس العقل من القناة السنية السفلية.",
      en: "Panoramic radiograph shows close proximity of third molar roots to the IAN canal.",
    },
    problem: {
      ar: "إغفال شرح مخاطر الخدر المؤقت أو الدائم يخلق أزمة قانونية وأخلاقية.",
      en: "Omitting paresthesia risks creates medico-legal and ethical exposure.",
    },
    redFlags: {
      ar: ["علامات تشريحية عالية الخطورة (تضيق القناة/انحراف الجذر)", "توقعات غير واقعية من المريض"],
      en: ["High-risk radiographic signs", "Unrealistic patient expectations"],
    },
    solutionSteps: {
      ar: [
        "عرض الأشعة وشرح البدائل (المتابعة، Coronectomy، أو الخلع).",
        "ذكر النزيف، التورم، السنخ الجاف، واحتمال إصابة العصب.",
        "تقييم الحاجة لـ CBCT وتوثيق موافقة المريض بوضوح.",
      ],
      en: [
        "Review radiographs and alternatives (observation, coronectomy, extraction).",
        "Disclose bleeding, swelling, dry socket, and potential nerve injury.",
        "Consider CBCT when indicated and document informed consent.",
      ],
    },
  },
  {
    id: "in-06",
    category: "interview",
    specialty: "implantology",
    teethFdi: ["14"],
    image: REFERENCE_IMAGE_MAP["in-06"],
    title: {
      ar: "تقييم مريض مدخن شره قبل زراعة الأسنان",
      en: "Pre-Implant Risk Assessment in a Heavy Smoker",
    },
    caseSummary: {
      ar: "مريض يدخن علبة كاملة يوميًا يطلب زراعة فورية بعد الخلع.",
      en: "Heavy smoker (1 pack/day) requests immediate implant placement after extraction.",
    },
    problem: {
      ar: "التدخين يضعف التروية الدموية والالتئام العظمي ويرفع خطر Peri-implantitis.",
      en: "Smoking impairs angiogenesis/osseointegration and raises peri-implantitis risk.",
    },
    redFlags: {
      ar: ["أمراض لثة غير مسيطر عليها", "سكري غير منضبط", "حجم عظمي غير كافٍ للثبات الأولي"],
      en: ["Uncontrolled periodontitis", "Poorly controlled diabetes", "Insufficient bone for primary stability"],
    },
    solutionSteps: {
      ar: [
        "مراجعة التاريخ الطبي والـ HbA1c والحالة اللثوية.",
        "مناقشة تقليل/إيقاف التدخين قبل وبعد الجراحة.",
        "اختيار توقيت مناسب (غالبًا تأجيل الزرع الفوري في الحالات عالية الخطورة).",
      ],
      en: [
        "Evaluate medical history, glycemic control, and periodontal status.",
        "Counsel on smoking cessation pre- and post-operatively.",
        "Favor staged/delayed placement over immediate loading in high-risk cases.",
      ],
    },
  },
  {
    id: "in-07",
    category: "interview",
    specialty: "orthodontics",
    teethFdi: ["11", "21"],
    image: REFERENCE_IMAGE_MAP["in-07"],
    title: {
      ar: "متى تحوّل حالة تقويم مبكر لأخصائي؟",
      en: "When to Refer Early Orthodontic Cases",
    },
    caseSummary: {
      ar: "طفل بعمر 8 سنوات لديه Crossbite أمامي مع إزاحة وظيفية للفك.",
      en: "8-year-old child presents with anterior crossbite and functional mandibular shift.",
    },
    problem: {
      ar: "تأخير التداخل قد يثبت عدم تناسق هيكلي أو يسبب تآكلًا مبكرًا للقواطع.",
      en: "Delayed intervention risks skeletal asymmetry or incisal wear.",
    },
    redFlags: {
      ar: ["عدم تناسق وجهي واضح", "فقدان مبكر لأرحاء لبنية مع ازدحام شديد", "تنفس فموي أو مشاكل مجرى هواء"],
      en: ["Facial asymmetry", "Early primary molar loss with severe crowding", "Airway/mouth-breathing concerns"],
    },
    solutionSteps: {
      ar: [
        "تقييم الإطباق المركزي والوظيفي والـ Shift.",
        "تقديم إرشادات العناية والوقاية من التسوس.",
        "تحويل مبكر لأخصائي التقويم للتقييم الهيكلي.",
      ],
      en: [
        "Assess centric relation vs. maximum intercuspation and shifts.",
        "Reinforce preventive care and caries control.",
        "Refer early to an orthodontist for skeletal evaluation.",
      ],
    },
  },
  {
    id: "in-08",
    category: "interview",
    specialty: "pedodontics",
    teethFdi: ["74", "84"],
    image: REFERENCE_IMAGE_MAP["in-08"],
    title: {
      ar: "الخلع المبكر لضرس لبني واختيار حافظ المسافة",
      en: "Premature Primary Molar Loss & Space Maintenance",
    },
    caseSummary: {
      ar: "طفل احتاج خلع ضرس لبني خلفي مبكرًا بسبب تسوس غير قابل للترميم.",
      en: "Child required early extraction of a primary molar due to non-restorable caries.",
    },
    problem: {
      ar: "انجراف الأسنان المجاورة وفقدان طول القوس للسن الدائم البديل.",
      en: "Adjacent tooth migration and arch-length loss for succedaneous teeth.",
    },
    redFlags: {
      ar: ["غياب خلقي للسن الدائم أو قرب بزوغه الشديد", "ازدحام شديد يحتاج خطة تقويمية شاملة"],
      en: ["Congenitally missing successor or imminent eruption", "Severe crowding needing ortho workup"],
    },
    solutionSteps: {
      ar: [
        "تأكيد وجود السن الدائم وعمق تغطيته العظمية بالأشعة.",
        "اختيار حافظ المسافة المناسب (مثل Band & Loop أحادي الجانب).",
        "متابعة دورية للنظافة وفك الجهاز عند البزوغ.",
      ],
      en: [
        "Confirm successor presence and bone coverage radiographically.",
        "Select appropriate appliance (e.g., band-and-loop for unilateral loss).",
        "Monitor hygiene and remove upon eruption.",
      ],
    },
  },
  {
    id: "in-09",
    category: "interview",
    specialty: "conservative",
    teethFdi: ["36"],
    image: REFERENCE_IMAGE_MAP["in-09"],
    title: {
      ar: "تشخيص متلازمة السن المتشققة (Cracked Tooth Syndrome)",
      en: "Diagnosing Cracked Tooth Syndrome",
    },
    caseSummary: {
      ar: "ألم حاد لحظي عند تحرير العض (Rebound pain) على ضرس خلفي سليم ظاهريًا.",
      en: "Sharp rebound pain on release of biting in a seemingly intact posterior tooth.",
    },
    problem: {
      ar: "شق غير مكتمل يسبب حركة مجهرية للحدبات وتهيجًا لبيًا متقطعًا.",
      en: "Incomplete fracture causing cusp flexure and intermittent pulpal irritation.",
    },
    redFlags: {
      ar: ["جيب لثوي عميق ضيق معزول", "إفراز صديدي أو كسر ممتد للأرضية"],
      en: ["Isolated narrow deep probing defect", "Purulence or fracture extending to floor"],
    },
    solutionSteps: {
      ar: [
        "استخدام Tooth Slooth لاختبار حدبة بحدبة وTransillumination.",
        "تقييم الحالة اللبية والأشعة لاستبعاد الكسر الكامل.",
        "حماية الحدبات بـ Onlay/Crown أو تحويل للخلع إذا كان الشق جذريًا.",
      ],
      en: [
        "Perform cusp-by-cusp bite testing (e.g., Tooth Slooth) and transillumination.",
        "Evaluate pulp status and radiographs to rule out complete split.",
        "Provide cuspal coverage restoration or extract if split.",
      ],
    },
  },
  {
    id: "in-10",
    category: "interview",
    specialty: "prosthodontics",
    teethFdi: [],
    image: REFERENCE_IMAGE_MAP["in-10"],
    title: {
      ar: "أهمية الـ Ferrule Effect قبل عمل تاج على سن معالج جذوره",
      en: "Ferrule Effect in Endodontically Treated Teeth",
    },
    caseSummary: {
      ar: "سن معالج جذوره تبقى منه جدار عاجي بارتفاع أقل من 1 مم.",
      en: "Endodontically treated tooth has less than 1 mm of remaining coronal dentin wall.",
    },
    problem: {
      ar: "غياب الـ Ferrule يرفع بشدة خطر كسر الجذر تحت أحمال الإطباق.",
      en: "Lack of ferrule markedly increases root fracture risk under occlusal loads.",
    },
    redFlags: {
      ar: ["نسبة تاج/جذر غير مناسبة", "عدم كفاية العرض البيولوجي بعد الإطالة"],
      en: ["Unfavorable crown-to-root ratio", "Insufficient biologic width after lengthening"],
    },
    solutionSteps: {
      ar: [
        "قياس ارتفاع وعرض العاج المتبقي بعد إزالة الحشوات القديمة.",
        "تقييم Crown Lengthening أو Extrusion لتأمين 1.5–2 مم من العاج.",
        "مناقشة الخلع والزراعة إذا كانت البنية المتبقية غير قابلة للترميم.",
      ],
      en: [
        "Measure remaining dentin height/thickness after core cleanup.",
        "Assess crown lengthening or extrusion to achieve ~1.5–2 mm ferrule.",
        "Discuss extraction/implant if restorability is compromised.",
      ],
    },
    interviewTip: {
      ar: "الـ Ferrule أهم من نوع الـ Post نفسه في مقاومة الكسر.",
      en: "Ferrule design outperforms post material in fracture resistance.",
    },
  },
]