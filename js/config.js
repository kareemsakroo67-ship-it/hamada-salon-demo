/* ==========================================================================
   Hamada Salon — كل بيانات المحل هنا
   اسم المحل مكتوب مرة واحدة بس، في السطر اللي تحت ده.
   ========================================================================== */

const SHOP = {
  name: "Hamada Salon",                 // ← الاسم الوحيد في الكود
  nameAr: "حمادة صالون",
  area: "ديرب نجم، الشرقية",
  address: "شارع الجمهورية، ديرب نجم، الشرقية",
  phone: "0100 000 0000",               // نسخة تجريبية
  whatsapp: "201143586945",            // رقم كريم الحقيقي (بطلب منه، 10 ديسمبر)
  currency: "ج.م",
  since: 2014,
  about: [
    "بدأنا سنة 2014 بكرسي واحد ومراية واحدة. دلوقتي بقينا تمانية حلاقين، كل واحد ليه طريقه، وكلهم متفقين على حاجة واحدة: الحلاقة مش مجرد تقصير شعر.",
    "بنشتغل بمقص وماكينة وموس، وبناخد وقتنا مع كل واحد. وبنقولك السعر قبل ما تقعد على الكرسي، ومحدش بيتحلق وهو مش مرتاح."
  ],
  hours: [
    { day: "السبت",   open: "10:00", close: "23:00" },
    { day: "الأحد",   open: "10:00", close: "23:00" },
    { day: "الاتنين", open: "10:00", close: "23:00" },
    { day: "الثلاث",  open: "10:00", close: "23:00" },
    { day: "الأربع",  open: "10:00", close: "23:00" },
    { day: "الخميس",  open: "10:00", close: "23:00" },
    { day: "الجمعة",  open: "14:00", close: "23:00" }
  ]
};

const SERVICES = [
  { id: "hair",    name: "حلاقة شعر",     desc: "قص وتظبيط بالمقص والماكينة، وغسيل بعدها.", duration: 30, price: 120 },
  { id: "beard",   name: "حلاقة دقن",     desc: "تحديد وترتيب، فوطة سخنة، وزيوت بعد الحلاقة.", duration: 20, price: 80 },
  { id: "both",    name: "شعر + دقن",     desc: "الشعر والدقن مع بعض، بسعر أقل من إنك تعملهم لوحدهم.", duration: 45, price: 180, featured: true },
  { id: "kids",    name: "حلاقة أطفال",   desc: "بهدوء ومن غير دوشة، وهدية صغيرة في الآخر.", duration: 25, price: 90 },
  { id: "skincare",name: "تنظيف بشرة",    desc: "تنظيف عميق، ماسك، وترطيب للبشرة.", duration: 35, price: 150 }
];

/* باكدجات: كل باقة سعرها أقل من مجموع خدماتها */
const PACKAGES = [
  { id: "pkg-beard-skin", name: "باقة الدقن والبشرة", desc: "حلاقة دقن وتنظيف بشرة في نفس القعدة.", services: ["beard", "skincare"],
    duration: 55, price: 200, was: 230, save: 30 },
  { id: "pkg-hair-skin",  name: "باقة الشعر والبشرة", desc: "حلاقة شعر وتنظيف بشرة، من غير ما تحجز مرتين.", services: ["hair", "skincare"],
    duration: 65, price: 235, was: 270, save: 35 },
  { id: "pkg-occasion",   name: "باقة المناسبة", desc: "شعر ودقن وبشرة، لليلة كبيرة أو يوم مهم.", services: ["hair", "beard", "skincare"],
    duration: 85, price: 290, was: 350, save: 60, featured: true }
];

/* صور العمل للعرض — صور تجريبية مولّدة، تتشال أول ما توصل صور المحل الحقيقية */
const WORKS = {
  fade:   { src: "assets/photos/work-1.jpg", cap: "فيد" },
  beard:  { src: "assets/photos/work-2.jpg", cap: "دقن" },
  tools:  { src: "assets/photos/work-4.jpg", cap: "العدة" },
  towel:  { src: "assets/photos/work-5.jpg", cap: "فوط سخنة" },
  shop:   { src: "assets/photos/hero.jpg",   cap: "المحل" }
};

const BARBERS = [
  {
    id: "b1", slug: "hamada", name: "حمادة", role: "المؤسس · فيد وماكينة", since: 2014,
    photo: "assets/photos/barber-1.jpg", before: "assets/photos/bb-hamada-before.jpg",
    bio: "بدأ المحل سنة 2014، ولسه بيقف على الكرسي بنفسه كل يوم. شغله في الفيد بالمقص والماكينة، وبيحب تسيبه الشكل وهو اللي يقرر.",
    services: ["hair", "both", "beard"],
    works: ["fade", "tools", "shop"]
  },
  {
    id: "b2", slug: "mostafa", name: "مصطفى", role: "مقص وتشطيب", since: 2016,
    photo: "assets/photos/barber-2.jpg", before: "assets/photos/bb-mostafa-before.jpg",
    bio: "شغله كله مقص. بيقص على الشعر الجاف الأول، وبعدين يغسله ويظبطه، وعشان كده القصة بتقعد معاك أسبوعين بنفس الشكل.",
    services: ["hair", "both"],
    works: ["fade", "beard", "shop"]
  },
  {
    id: "b3", slug: "karim", name: "كريم", role: "دقن ورسمة", since: 2015,
    photo: "assets/photos/barber-3.jpg", before: "assets/photos/bb-karim-before.jpg",
    bio: "الدقن عنده رسمة قبل ما تكون حلاقة. بيحدد الخط بالموس ويظبط السماكة على شكل الوش. لو دقنك مش متناسقة، كلمه.",
    services: ["beard", "both", "skincare"],
    works: ["beard", "towel", "tools"]
  },
  {
    id: "b4", slug: "ahmed", name: "أحمد", role: "فيد ناعم", since: 2018,
    photo: "assets/photos/barber-4.jpg", before: "assets/photos/bb-ahmed-before.jpg",
    bio: "شغال على الفيد الناعم بالدرجات، من صفر لحد 2، من غير خطوط واضحة. مناسب لو بتحب شكل نضيف من غير مبالغة.",
    services: ["hair", "both"],
    works: ["fade", "shop", "tools"]
  },
  {
    id: "b5", slug: "yousef", name: "يوسف", role: "شعر طويل وتصفيف", since: 2017,
    photo: "assets/photos/barber-5.jpg", before: "assets/photos/bb-yousef-before.jpg",
    bio: "متخصص في الشعر الطويل والمموج. القصة بتحافظ على الطول، وتخلي الشعر يتصفف بسهولة في البيت، وبينصحك بالمنتجات اللي تناسب شعرك.",
    services: ["hair", "beard"],
    works: ["shop", "beard", "fade"]
  },
  {
    id: "b6", slug: "amr", name: "عمرو", role: "أطفال", since: 2019,
    photo: "assets/photos/barber-6.jpg", before: "assets/photos/bb-amr-before.jpg",
    bio: "بيحلق للأطفال من 3 سنين. كرسي لوحده، وهدوء، ووقت كفاية، وهدية صغيرة في الآخر عشان الطفل ييجي تاني من نفسه.",
    services: ["kids", "hair"],
    works: ["tools", "shop", "fade"]
  },
  {
    id: "b7", slug: "ziad", name: "زياد", role: "بشرة وتنظيف", since: 2020,
    photo: "assets/photos/barber-7.jpg", before: "assets/photos/bb-ziad-before.jpg",
    bio: "تنظيف بشرة وماسك وترطيب، للبشرة الدهنية خصوصًا. بيشرحلك كل خطوة، ومش بيبيعلك حاجة مش محتاجها.",
    services: ["skincare", "beard"],
    works: ["towel", "tools", "beard"]
  },
  {
    id: "b8", slug: "tarek", name: "طارق", role: "فيد وماكينة", since: 2011,
    photo: "assets/photos/barber-8.jpg", before: "assets/photos/bb-tarek-before.jpg",
    bio: "أطول واحد في المحل خبرة. بيشتغل بسرعة وبإيد ثابتة، وبيعرف من أول نظرة الشكل اللي يناسب وش العميل.",
    services: ["hair", "both", "beard"],
    works: ["fade", "towel", "shop"]
  }
];

/* مواعيد العمل بالدقايق من بداية اليوم */
const SLOTS = ["10:00","10:30","11:00","11:30","12:00","12:30","13:00","13:30",
               "16:00","16:30","17:00","17:30","18:00","18:30","19:00","19:30",
               "20:00","20:30","21:00","21:30","22:00","22:30"];

/* مواعيد محجوزة بشكل ثابت للعرض (نسخة تجريبية، مفيش سيرفر) */
const TAKEN = {
  0: ["11:00","12:30","17:00","18:30","20:00"],
  1: ["10:30","13:00","16:30","19:00","21:00"],
  2: ["12:00","17:30","20:30"],
  3: ["10:00","11:30","16:00","18:00","21:30"],
  4: ["12:30","17:00","19:30"],
  5: ["10:30","13:30","18:30","22:00"],
  6: ["11:00","16:30","19:00","20:30"]
};
