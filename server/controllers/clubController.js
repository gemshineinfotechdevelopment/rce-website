const fs = require("fs");
const path = require("path");

function getMongoModels() {
  const mongoose = require("mongoose");
  const { ClubData } = require("../models/ClubData");
  return { mongoose, ClubData };
}

const DATA_FILE = path.join(__dirname, "../data/clubData.json");

// Default Website CMS Details
const defaultSiteContent = {
  brand: {
    name: "RCE",
    subtitle: "RIGHT CLUB FOR EDUCATION",
    mission: "Empowering students, schools, and communities through accessible education, mentorship, and youth-led social initiatives.",
    trustReg: "TN/CH/2021/84920",
    taxExemption80G: "",
    reg12A: "",
    pan: "AAATR8492G"
  },
  hero: {
    tag: "Right Club for Education",
    titlePrefix: "Empowering Youth Through ",
    titleGradient: "Education & Service",
    titleSuffix: "",
    description: "Uniting passionate students, educators, and volunteers to widen access to quality learning, school support, and grassroots impact.",
    primaryCta: "Join As Volunteer",
    secondaryCta: "Support A Cause",
    tertiaryCta: "Active Drives",
    trustBadge1: "100% Transparent Impact",
    trustBadge2: "Govt. Registered NGO",
    trustBadge3: "100% Volunteer Driven",
    imageUrl: "/hero-banner.jpeg",
    vipGuestPhotos: [
      "https://res.cloudinary.com/kkbtbhkk/image/upload/v1794548091/dizmvrj7i3tl6cz7dt7a.jpg",
      "https://res.cloudinary.com/kkbtbhkk/image/upload/v1794548030/lcxagzoezemlnfdgkp2t.jpg",
      "https://images.unsplash.com/photo-1524178232363-1fb2b075b655?auto=format&fit=crop&w=900&q=80",
      "https://images.unsplash.com/photo-1540575467063-178a50c2df87?auto=format&fit=crop&w=900&q=80",
      "https://images.unsplash.com/photo-1511578314322-379afb476865?auto=format&fit=crop&w=900&q=80"
    ],
    badgeTagline: "✨ Right Club for Education",
    statTreesLabel: "Saplings Planted",
    statLivesLabel: "Lives Impacted"
  },
  about: {
    tag: "About RCE",
    title: "Empowering Youth Through ",
    titleGradient: "Education & Service",
    subtitle: "Right Club for Education unites passionate students, teachers, and volunteers to widen learning opportunities across communities.",
    storyHeading: "From a Campus Initiative to a Statewide Educational Movement",
    storyParagraph1: "RCE began with dedicated students committed to ensuring every child has textbooks, evening coaching, and a supportive learning environment.",
    storyParagraph2: "Today, we connect volunteers, educators, and communities across chapters to run coaching hubs, school kit drives, and awareness campaigns.",
    checklist1: "100% of public contributions support direct on-ground drives",
    checklist2: "Transparent community reporting across every initiative",
    checklist3: "Active youth & educator volunteers across chapters",
    yearsExperience: "5+",
    yearsExperienceLabel: "Years of Active Service",
    drivesExperience: "180+ Successful Drives",
    imageUrl: "https://images.unsplash.com/photo-1593113598332-cd288d649433?auto=format&fit=crop&w=800&q=80",
    pillarsTitle: "Our 4 Core Pillars of Service",
    pillars: [
      {
        id: "pillar-1",
        title: "Vidhya (Education)",
        description: "Bridging the educational divide by supporting government schools, setting up smart digital labs, and conducting free weekend tutoring."
      },
      {
        id: "pillar-2",
        title: "Prakriti (Environment)",
        description: "Championing high-density Miyawaki urban forests, lake restoration, rainwater harvesting drives, and single-use plastic eradication."
      },
      {
        id: "pillar-3",
        title: "Arogya (Healthcare)",
        description: "Zero-cost screening camps for eyes, cardiac health, diabetes, and maintaining an emergency volunteer blood donation grid."
      },
      {
        id: "pillar-4",
        title: "Seva (Relief & Nutrition)",
        description: "Immediate flood and disaster relief packages, weekend nutritious meal distributions to attendants outside public hospitals."
      }
    ]
  },
  contact: {
    tag: "Connect With Us",
    title: "Have Questions or a ",
    titleGradient: "Cause to Champion?",
    subtitle: "Every great initiative begins with a conversation. Let us know how we can collaborate.",
    officeAddress: "RCE Youth Movement Hub, 42 Community Avenue, Anna Nagar, Chennai, Tamil Nadu - 600040",
    phone: "",
    email: "contact@rceclub.org / volunteer@rceclub.org",
    hours: "Monday - Saturday: 9:00 AM - 7:00 PM\nSunday: On-Ground Field Drives",
    emergencyHotline: ""
  }
};

let siteContent = JSON.parse(JSON.stringify(defaultSiteContent));

let adminCredentials = {
  username: process.env.ADMIN_USERNAME || "admin",
  passcode: process.env.ADMIN_PASSCODE || "rce@admin"
};

let volunteerApplications = [
  {
    id: "RCE-VOL-849201",
    fullName: "Arunachalam S",
    email: "arun.cse@rce.ac.in",
    phone: "+91 98401 23456",
    roleType: "Active Member",
    department: "Computer Science & Engineering",
    collegeId: "22CS104",
    yearOfStudy: "3rd Year",
    bloodGroup: "O+ Positive",
    emergencyContact: "+91 94441 55667",
    city: "Chennai",
    occupation: "Student",
    skills: "Web Development, Event Photography, Social Media",
    availability: "Weekends & College Evenings",
    preferredDomain: "Child Education & Vidhya Connect",
    message: "Passionate about teaching coding & digital literacy to rural school children.",
    status: "Approved",
    joinedAt: "2026-10-18T10:30:00.000Z"
  },
  {
    id: "RCE-VOL-712390",
    fullName: "Priya Dharshini K",
    email: "priya.biotech@rce.ac.in",
    phone: "+91 97890 65432",
    roleType: "Volunteer",
    department: "Biotechnology",
    collegeId: "23BT045",
    yearOfStudy: "2nd Year",
    bloodGroup: "B+ Positive",
    emergencyContact: "+91 99400 11223",
    city: "Kanchipuram",
    occupation: "Student",
    skills: "Medical Screening Support, First Aid, Logistics",
    availability: "Sunday Drives Only",
    preferredDomain: "Arogya Free Health & Eye Camps",
    message: "Volunteered at Red Cross earlier. Eager to assist doctors in village medical camps.",
    status: "Approved",
    joinedAt: "2026-10-19T14:15:00.000Z"
  },
  {
    id: "RCE-VOL-552109",
    fullName: "Vigneshwaran M",
    email: "vicky.mech@rce.ac.in",
    phone: "+91 91760 99887",
    roleType: "Campus Ambassador",
    department: "Mechanical Engineering",
    collegeId: "21ME088",
    yearOfStudy: "4th Year",
    bloodGroup: "A+ Positive",
    emergencyContact: "+91 98840 77665",
    city: "Tambaram, Chennai",
    occupation: "Student Leader",
    skills: "Crowd Management, Transport, Audio/Stage Setup",
    availability: "Flexible Schedule",
    preferredDomain: "Green Earth Miyawaki Afforestation",
    message: "Can coordinate college transport buses and mobilize 50+ junior student volunteers.",
    status: "Pending Review",
    joinedAt: "2026-10-21T09:40:00.000Z"
  }
];

let projectRegistrations = [];

let donationRecords = [
  {
    receiptNo: "RCE-REC-2026-00412",
    donorName: "Dr. Sundararajan Ramanathan",
    email: "dr.sundar@medicare.in",
    phone: "+91 98410 88776",
    pan: "ABCDE1234F",
    city: "Chennai",
    amount: 25000,
    cause: "Child Education & Vidhya Connect",
    paymentMethod: "UPI / Net Banking",
    transactionId: "UPI/329481928410",
    taxBenefit: "Official Charitable Contribution Receipt",
    timestamp: "2026-10-15T11:20:00.000Z",
    status: "Verified & Received"
  },
  {
    receiptNo: "RCE-REC-2026-00413",
    donorName: "Ananya Narayanan",
    email: "ananya.n@gmail.com",
    phone: "+91 99620 44332",
    pan: "BNXPN5544K",
    city: "Bangalore",
    amount: 10000,
    cause: "Green Earth: Miyawaki Groves",
    paymentMethod: "Credit Card / Razorpay",
    transactionId: "TXN_774910294",
    taxBenefit: "Official Charitable Contribution Receipt",
    timestamp: "2026-10-18T16:45:00.000Z",
    status: "Verified & Received"
  },
  {
    receiptNo: "RCE-REC-2026-00414",
    donorName: "RCE Alumni Batch 2018",
    email: "alumni.rce18@gmail.com",
    phone: "+91 94440 12890",
    pan: "AAATR8492G",
    city: "Coimbatore",
    amount: 50000,
    cause: "Annapoorna Hospital Food Drive",
    paymentMethod: "Direct Bank Transfer / NEFT",
    transactionId: "NEFT/SBIN8492019",
    taxBenefit: "Official Charitable Contribution Receipt",
    timestamp: "2026-10-20T08:10:00.000Z",
    status: "Verified & Received"
  }
];

let contactMessages = [
  {
    id: "MSG-101",
    name: "Kavitha Rajan (Headmistress)",
    email: "gths.poonamallee@tngov.in",
    phone: "+91 94442 33221",
    subject: "Request for Vidhya Connect Weekend Math & Science Coaching",
    category: "Assistance Request",
    priority: "High",
    message: "Our Government High School at Poonamallee has 120 10th-standard students. We would be immensely grateful if RCE student volunteers could conduct weekend coaching sessions for them.",
    status: "New",
    date: "2026-10-21T15:20:00.000Z"
  },
  {
    id: "MSG-102",
    name: "Manoj Kumar (Rotary Club)",
    email: "manoj@rotarychennaicentral.org",
    phone: "+91 98841 00998",
    subject: "Joint Mega Blood Donation & Eye Screening Camp Proposal",
    category: "Partnership / CSR",
    priority: "Normal",
    message: "We would like to partner with RCE Social Service Club to sponsor 300 cataract surgeries and co-host a mega blood drive on Campus next month.",
    status: "In Progress",
    date: "2026-10-20T12:00:00.000Z"
  }
];

let newsletterSubscribers = new Set(["arun.cse@rce.ac.in", "priya.biotech@rce.ac.in", "alumni.rce18@gmail.com", "volunteer@mykutumb.com"]);

let currentStats = {
  livesImpacted: 28450,
  activeVolunteers: 1420,
  projectsCompleted: 185,
  treesPlanted: 12400,
  mealsServed: 45200,
  medicalCamps: 68,
  citiesCovered: 14,
  satisfactionRate: 98,
};

const WHITE_MARATHON_PROJECT = {
  id: "proj-white-marathon-2026",
  title: "WHITE MARATHON 2026",
  category: "Marathon",
  tagline: "Run for a Better Tomorrow! • Run for Health • Run for Change • Run for Humanity!",
  description: [
    "Organized by Right Club for Education (RCE) — Run for a Better Tomorrow!",
    "",
    "📅 Date: October 25, 2026",
    "📍 Venue: Tr. N.R.K.R. Arts Club, Sivakasi",
    "🏃 Distance: 8 Kms  |  🎟️ Entry Fee: Just ₹5/-",
    "",
    "🏆 Exciting Cash Prizes:",
    "🥇 1st Prize – ₹2,000  |  🥈 2nd Prize – ₹1,000  |  🥉 3rd Prize – ₹500",
    "",
    "👥 Age Categories: 5–10 | 11–17 | 18–25 | 26–35 | 36–50 | Above 50",
    "👕 Participants will receive a T-shirt, Certificate & Gifts!",
    "",
    "💚 Run for Health • Run for Change • Run for Humanity!",
    "📞 Register Now: 90033 27019 | 80567 23946",
    "#WhiteMarathon2026 #RCE #Sivakasi #RunForChange #Marathon #RunForHumanity #FitnessForAll"
  ].join("\n"),
  goal: 200000,
  raised: 85000,
  volunteersEnrolled: 150,
  beneficiaries: "All Age Groups (5 to 50+) • 8 Kms",
  badge: "Oct 25, 2026 • Entry ₹5/-",
  featured: true,
  formUrl: "https://forms.gle/kkk95FK9MJSzjWki7",
  image: "https://images.unsplash.com/photo-1530549387789-4c1017266635?auto=format&fit=crop&w=800&q=80",
  highlights: [
    "Date: October 25, 2026 • Tr. N.R.K.R. Arts Club, Sivakasi",
    "8 Kms Run • Entry Fee: Just ₹5/-",
    "Cash Prizes: 1st ₹2,000 | 2nd ₹1,000 | 3rd ₹500",
    "Ages: 5–10 | 11–17 | 18–25 | 26–35 | 36–50 | Above 50",
    "Participants receive T-shirt, Certificate & Gifts",
    "Contact: 90033 27019 | 80567 23946"
  ]
};

function isMarathonProject(p) {
  if (!p) return false;
  return (
    p.id === "proj-white-marathon-2026" ||
    /marathon/i.test(p.title || "") ||
    /marathon/i.test(p.category || "")
  );
}

function ensureMarathonFirst(list) {
  const safeList = Array.isArray(list) ? list.filter(Boolean) : [];
  const hasMarathon = safeList.some(isMarathonProject);
  const withMarathon = hasMarathon ? safeList : [WHITE_MARATHON_PROJECT, ...safeList];
  const marathonItems = withMarathon.filter(isMarathonProject);
  const otherItems = withMarathon.filter((p) => !isMarathonProject(p));
  return [...marathonItems, ...otherItems];
}

let projectsList = [
  WHITE_MARATHON_PROJECT,
  {
    id: "proj-1",
    title: "Vidhya Connect: Youth & Child Education",
    category: "Education",
    tagline: "Empowering 1,500+ rural & underprivileged students with after-school tutoring and study kits",
    description: "Providing quality learning kits, digital tabs, mentorship, and weekend coaching for government school students across Tamil Nadu to reduce dropout rates.",
    goal: 500000,
    raised: 412000,
    volunteersEnrolled: 84,
    beneficiaries: "1,500+ Students",
    badge: "Flagship Initiative",
    featured: true,
    image: "https://images.unsplash.com/photo-1497633762265-9d179a990aa6?auto=format&fit=crop&w=800&q=80",
    highlights: ["Free STEM toolkits", "English fluency workshops", "High school scholarship grants"]
  },
  {
    id: "proj-2",
    title: "Green Earth: 25,000 Miyawaki Plantation",
    category: "Environment",
    tagline: "Restoring local biodiversity, urban green pockets, and rejuvenating dried water bodies",
    description: "Transforming barren public grounds, school perimeters, and lakeshores into dense native oxygen groves using the proven Miyawaki afforestation method.",
    goal: 350000,
    raised: 295000,
    volunteersEnrolled: 230,
    beneficiaries: "12+ Local Ecosystems",
    badge: "Eco Champion",
    featured: true,
    image: "https://images.unsplash.com/photo-1542601906990-b4d3fb778b09?auto=format&fit=crop&w=800&q=80",
    highlights: ["Native indigenous saplings", "Drip irrigation maintenance", "Community sapling gifting"]
  },
  {
    id: "proj-3",
    title: "Arogya: Community Eye & Health Camps",
    category: "Healthcare",
    tagline: "Free preventive screenings, pediatric checkups, and prescription glasses distribution",
    description: "Partnering with top doctors to bring mobile screening vans, free cataract diagnostics, pediatric anemia screenings, and basic medications to remote hamlets.",
    goal: 400000,
    raised: 375000,
    volunteersEnrolled: 62,
    beneficiaries: "4,200+ Villagers",
    badge: "Critical Need",
    featured: true,
    image: "https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?auto=format&fit=crop&w=800&q=80",
    highlights: ["Free spectacles given", "Full general health review", "Zero-cost referral treatments"]
  },
  {
    id: "proj-4",
    title: "Annapoorna: Zero-Hunger Weekend Drives",
    category: "Relief",
    tagline: "Nutritious warm meals distributed to hospital attendants and homeless shelters",
    description: "Every Saturday & Sunday morning, our volunteer team prepares wholesome, hygienic meals and delivers them to government hospital attenders and night shelters.",
    goal: 250000,
    raised: 218000,
    volunteersEnrolled: 110,
    beneficiaries: "45,000+ Meals Served",
    badge: "Weekly Active",
    featured: false,
    image: "https://images.unsplash.com/photo-1488521787991-ed7bbaae773c?auto=format&fit=crop&w=800&q=80",
    highlights: ["100% hygienic prep", "Eco-friendly packaging", "Zero food wastage network"]
  },
  {
    id: "proj-5",
    title: "Kala Uday: Youth Talent & Sports Wing",
    category: "Culture & Youth",
    tagline: "Fostering arts, traditional crafts, leadership workshops, and youth sports",
    description: "Creating a vibrant platform for youth to discover civic leadership, public speaking, folk arts, and district-level sports tournaments.",
    goal: 200000,
    raised: 165000,
    volunteersEnrolled: 95,
    beneficiaries: "3,000+ Young Leaders",
    badge: "Inspiring Youth",
    featured: false,
    image: "https://images.unsplash.com/photo-1511632765486-a01980e01a18?auto=format&fit=crop&w=800&q=80",
    highlights: ["Inter-college youth summit", "Folk art revival camps", "Sports equipment grants"]
  },
  {
    id: "proj-6",
    title: "Shakthi: Women Skill Development Hub",
    category: "Empowerment",
    tagline: "Vocational tailoring, organic product crafting, and digital commerce skills",
    description: "Training rural and single mothers in certified tailoring, handloom weaving, financial literacy, and online micro-business setup to gain economic independence.",
    goal: 300000,
    raised: 280000,
    volunteersEnrolled: 48,
    beneficiaries: "620+ Women Entrepreneurs",
    badge: "Empowerment",
    featured: false,
    image: "https://images.unsplash.com/photo-1593113598332-cd288d649433?auto=format&fit=crop&w=800&q=80",
    highlights: ["Free sewing machines gifted", "Micro-loans guidance", "Self-help group network"]
  }
];

let eventsList = [
  {
    id: "ev-rce-1",
    title: "₹5 ரூபாய் பாடசாலை (Rs. 5 School) - Evening Learning Centers",
    date: "2025-06-15",
    time: "05:30 PM - 07:30 PM Daily",
    location: "Sivakasi & Rural Hubs, Tamil Nadu",
    category: "₹5 Paadasaalai",
    status: "Ongoing Flagship",
    studentsImpacted: "1,200+ Students Daily",
    image: "https://images.unsplash.com/photo-1497633762265-9d179a990aa6?auto=format&fit=crop&w=800&q=80",
    description: "Right Club for Education's revolutionary daily evening study hub where rural & underprivileged children receive structured coaching, homework assistance, spoken English, and holistic mentoring for just ₹5 token fee.",
    highlights: [
      "Daily evening tutoring for grades 1 to 10",
      "Spoken English & Vedic Math workshops",
      "12+ village learning centers operating actively",
      "Free notebooks & study stationery provided"
    ],
    leader: "RCE Paadasaalai Mentors Team",
    chiefGuest: "Elders & Village Education Committee",
    slotsTotal: 100,
    slotsBooked: 0
  },
  {
    id: "ev-rce-2",
    title: "மாநில அளவிலான கல்வி மேளா (State-Level Kalvi Mela & Science Expo)",
    date: "2025-10-12",
    time: "09:30 AM - 05:00 PM",
    location: "Town Hall Ground, Virudhunagar District",
    category: "Kalvi Mela",
    status: "Conducted",
    studentsImpacted: "2,800+ Students & 45 Schools",
    image: "https://images.unsplash.com/photo-1577896851231-70ef18881754?auto=format&fit=crop&w=800&q=80",
    description: "Grand educational festival featuring working science models by students, an extensive educational book exhibition, robotics demo counters, and career pathways pavilion for government school children.",
    highlights: [
      "Over 120 working science models exhibited",
      "Free career guidance handbooks gifted to 10th & 12th students",
      "Interactive STEM experiments & astronomy telescope viewing",
      "Merit awards & certificates for innovative child inventors"
    ],
    leader: "RCE Kalvi Mela Organizing Board",
    chiefGuest: "District Educational Officer (DEO) & Eminent Scientists",
    slotsTotal: 100,
    slotsBooked: 0
  },
  {
    id: "ev-rce-3",
    title: "சிறந்த நல்லாசிரியர் விருது (Best Good Teacher Award Ceremony)",
    date: "2025-09-05",
    time: "10:00 AM - 02:00 PM",
    location: "Kamarajar Memorial Auditorium, Tamil Nadu",
    category: "Teachers Award",
    status: "Conducted",
    studentsImpacted: "85+ Dedicated Teachers Honored",
    image: "https://images.unsplash.com/photo-1524178232363-1fb2b075b655?auto=format&fit=crop&w=800&q=80",
    description: "Annual state-level award presentation honoring selfless teachers and headmasters from government and village schools who transformed rural children's lives through dedication and love for teaching.",
    highlights: [
      "Special memento & citation presented to 85 inspiring educators",
      "Keynote talks on value-based child education",
      "Documentary screening on unsung rural school teachers",
      "Attended by 600+ educators, students, and parents"
    ],
    leader: "RCE Executive Council",
    chiefGuest: "Retd. Vice Chancellor & Distinguished Educationists",
    slotsTotal: 100,
    slotsBooked: 0
  },
  {
    id: "ev-rce-4",
    title: "கல்வி விழிப்புணர்வு வெள்ளை மாரத்தான் (White Marathon for Education)",
    date: "2025-08-15",
    time: "06:00 AM - 09:30 AM",
    location: "Sivakasi Arterial Route, Tamil Nadu",
    category: "Education Awareness",
    status: "Conducted",
    studentsImpacted: "1,500+ Runners & Youth Volunteers",
    image: "https://images.unsplash.com/photo-1530549387789-4c1017266635?auto=format&fit=crop&w=800&q=80",
    description: "Massive community marathon with hundreds of youth, students, and citizens sporting white T-shirts to champion child education rights, stop child labor, and promote zero school dropouts in rural belts.",
    highlights: [
      "5K & 10K awareness runs for schools & colleges",
      "Distribution of educational awareness flyers across town",
      "Medals, t-shirts, and participation certificates for all runners",
      "Fund mobilization for village school libraries"
    ],
    leader: "RCE Youth Marathon Wing",
    chiefGuest: "Superintendent of Police & National Sports Personalities",
    slotsTotal: 100,
    slotsBooked: 0
  },
  {
    id: "ev-rce-5",
    title: "இலவச கல்வி உபகரணங்கள் வழங்கும் விழா (Free School Kits & Bags Distribution)",
    date: "2025-06-08",
    time: "09:00 AM - 01:30 PM",
    location: "Panchayat Union Middle School, Rural Enclave",
    category: "Kit Distribution",
    status: "Conducted",
    studentsImpacted: "3,200+ School Kits Distributed",
    image: "https://images.unsplash.com/photo-1509062522246-3755977927d7?auto=format&fit=crop&w=800&q=80",
    description: "Comprehensive school reopening kit distribution providing durable school backpacks, geometry kits, long-size notebooks, pens, and water bottles to deserving government school students.",
    highlights: [
      "High quality waterproof school bags & stationery kits",
      "Full academic year notebook bundles for 3,200+ students",
      "18 rural government schools reached across Virudhunagar district",
      "Zero financial burden on underprivileged daily-wage parents"
    ],
    leader: "RCE Student Welfare Team",
    chiefGuest: "Village Panchayat President & School Headmistress",
    slotsTotal: 100,
    slotsBooked: 0
  },
  {
    id: "ev-rce-6",
    title: "அரசு பள்ளி மாணவர்களுக்கான உயர்கல்வி வழிகாட்டு முகாம் (Higher Education Guidance Conclave)",
    date: "2025-04-20",
    time: "10:00 AM - 04:00 PM",
    location: "District Community Auditorium",
    category: "Career Guidance",
    status: "Conducted",
    studentsImpacted: "950+ 12th Standard Students Guided",
    image: "https://images.unsplash.com/photo-1523240795612-9a054b0db644?auto=format&fit=crop&w=800&q=80",
    description: "Expert career guidance camp for rural 11th and 12th standard government school students covering government college admissions, 7.5% reservation guidance, entrance exam coaching, and scholarships.",
    highlights: [
      "Guidance on Engineering, Medicine, Arts & Science college admissions",
      "Detailed session on Tamil Nadu Government 7.5% quota & scholarships",
      "One-on-one counseling with professors and career advisors",
      "Free college admission handbook distributed to every student"
    ],
    leader: "RCE Higher Education Cell",
    chiefGuest: "University Professors & Career Counselors",
    slotsTotal: 100,
    slotsBooked: 0
  }
];

function normalizeStoryCategory(story) {
  if (story && (story.category === "member" || story.category === "guest")) {
    return story.category;
  }
  const combined = `${story?.role || ""} ${story?.impactTag || ""}`.toLowerCase();
  if (
    combined.includes("volunteer") ||
    combined.includes("member") ||
    combined.includes("coordinator") ||
    combined.includes("mentor")
  ) {
    return "member";
  }
  return "guest";
}

let storiesList = [
  {
    id: "story-1",
    category: "guest",
    name: "Kavitha M.",
    role: "Mother of 8th Grade Student",
    location: "Rural Tiruvallur",
    quote: "Through Vidhya Connect's weekend mentoring, my daughter is scoring above 90% in Mathematics today. The books and tablet made all the difference.",
    avatar: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=200&q=80",
    impactTag: "Parent & Guest"
  },
  {
    id: "story-2",
    category: "member",
    name: "Senthil Nathan",
    role: "Senior RCE Member & Volunteer (3 Years)",
    location: "Chennai Hub",
    quote: "Being a part of RCE transformed how I see my weekends. When you teach students and mentor classrooms, you gain a sense of purpose no corporate job can give.",
    avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=200&q=80",
    impactTag: "RCE Member"
  },
  {
    id: "story-3",
    category: "guest",
    name: "Dr. Rajeshwar Rao",
    role: "Chief Guest & Visiting Ophthalmologist",
    location: "Sivakasi & Chennai Conclaves",
    quote: "RCE's commitment to rural students and public schools is extraordinary. Their educational camps and health screenings reach families who truly need guidance.",
    avatar: "https://images.unsplash.com/photo-1622253692010-333f2da6031d?auto=format&fit=crop&w=200&q=80",
    impactTag: "Distinguished Guest"
  },
  {
    id: "story-4",
    category: "member",
    name: "Priya Dharshini",
    role: "Education Wing Coordinator",
    location: "Sivakasi Chapter",
    quote: "Leading weekend coaching hubs under Right Club for Education helped me watch first-generation learners gain confidence in science, English, and public speaking.",
    avatar: "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=200&q=80",
    impactTag: "Education Mentor"
  }
];

let leadershipPillarsList = [
  {
    id: "pillar-leader-1",
    name: "Aravindhan K.",
    position: "Founder & President",
    wing: "Core Executive",
    photo: "https://images.unsplash.com/photo-1560250097-0b93528c311a?auto=format&fit=crop&w=600&q=80",
    shortWork: "Spearheads RCE's statewide educational mission, school partnerships, and flagship Kalvi Mela & Paadasaalai initiatives.",
    location: "Sivakasi & Chennai",
    since: "2021",
    featured: true
  },
  {
    id: "pillar-leader-2",
    name: "Priya Dharshini",
    position: "General Secretary",
    wing: "Core Executive",
    photo: "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=600&q=80",
    shortWork: "Coordinates chapter operations, volunteer mobilization, and inter-school academic competitions across rural clusters.",
    location: "Sivakasi Chapter",
    since: "2021",
    featured: true
  },
  {
    id: "pillar-leader-3",
    name: "Senthil Nathan",
    position: "Treasurer & Audit Lead",
    wing: "Core Executive",
    photo: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=600&q=80",
    shortWork: "Manages public trust funds, zero-leakage stationery procurement, scholarship disbursals, and annual financial transparency.",
    location: "Chennai Hub",
    since: "2022",
    featured: true
  },
  {
    id: "pillar-leader-4",
    name: "Meenakshi Sundaram",
    position: "Education Wing Director",
    wing: "Education Wing",
    photo: "https://images.unsplash.com/photo-1580489944761-15a19d654956?auto=format&fit=crop&w=600&q=80",
    shortWork: "Designs ₹5 Paadasaalai evening coaching curriculum, spoken English modules, and exam preparation kits for government school students.",
    location: "Virudhunagar District",
    since: "2022",
    featured: false
  },
  {
    id: "pillar-leader-5",
    name: "Karthikeyan R.",
    position: "Event & Conclave Coordinator",
    wing: "Program Leadership",
    photo: "https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?auto=format&fit=crop&w=600&q=80",
    shortWork: "Executes district-wide White Marathon rallies, science expos, and career guidance workshops reaching thousands of learners.",
    location: "Sivakasi Hub",
    since: "2023",
    featured: false
  },
  {
    id: "pillar-leader-6",
    name: "Divya Bharathi",
    position: "Student & Youth Wing Lead",
    wing: "Student Leadership",
    photo: "https://images.unsplash.com/photo-1594744803329-e58b31de8bf5?auto=format&fit=crop&w=600&q=80",
    shortWork: "Mentors college student volunteers, organizes weekend classroom teaching drives, and coordinates library setup projects.",
    location: "Madurai & Sivakasi",
    since: "2023",
    featured: false
  }
];

let galleryList = [
  {
    id: "g-1",
    title: "Miyawaki Urban Forest Drive",
    category: "Environment",
    image: "https://images.unsplash.com/photo-1542601906990-b4d3fb778b09?auto=format&fit=crop&w=800&q=80",
    location: "Kattivakkam Lake",
    year: "2026",
  },
  {
    id: "g-2",
    title: "Vidhya Connect Book Distribution",
    category: "Education",
    image: "https://images.unsplash.com/photo-1497633762265-9d179a990aa6?auto=format&fit=crop&w=800&q=80",
    location: "Govt Model High School",
    year: "2026",
  },
  {
    id: "g-3",
    title: "Free Community Eye Screening",
    category: "Healthcare",
    image: "https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?auto=format&fit=crop&w=800&q=80",
    location: "Rural Health Center",
    year: "2026",
  },
  {
    id: "g-4",
    title: "Annapoorna Food Aid Distribution",
    category: "Relief",
    image: "https://images.unsplash.com/photo-1488521787991-ed7bbaae773c?auto=format&fit=crop&w=800&q=80",
    location: "GH Attendant Shelters",
    year: "2026",
  },
  {
    id: "g-5",
    title: "Youth Leadership & Sports Fest",
    category: "Youth",
    image: "https://images.unsplash.com/photo-1511632765486-a01980e01a18?auto=format&fit=crop&w=800&q=80",
    location: "District Stadium",
    year: "2026",
  },
  {
    id: "g-6",
    title: "Women Sewing Machine Donation",
    category: "Empowerment",
    image: "https://images.unsplash.com/photo-1593113598332-cd288d649433?auto=format&fit=crop&w=800&q=80",
    location: "Shakthi Skill Center",
    year: "2026",
  },
];

let activitiesList = [
  {
    id: "act-1",
    title: "Green Earth: Morning Sapling Watering & Nurture",
    timeSlot: "06:00 AM - 07:15 AM",
    period: "Morning",
    schedule: "Daily (Every Morning)",
    category: "Environment",
    location: "Sivakasi Eco-Groves & School Campuses",
    coordinator: "RCE Eco-Care Volunteers",
    description: "Morning drip-irrigation check, organic mulching, and nurturing newly planted native saplings across community parks and rural school yards.",
    image: "https://images.unsplash.com/photo-1542601906990-b4d3fb778b09?auto=format&fit=crop&w=800&q=80",
    status: "Active Daily",
  },
  {
    id: "act-2",
    title: "Annapoorna Morning Breakfast & Care Drive",
    timeSlot: "07:30 AM - 09:00 AM",
    period: "Morning",
    schedule: "Daily (Mon – Sun)",
    category: "Food Drive",
    location: "Government Hospital Attendant Shelters",
    coordinator: "Annapoorna Service Wing",
    description: "Preparing and distributing fresh, hygienic warm breakfast packets to patient attendants, elderly citizens, and daily-wage families.",
    image: "https://images.unsplash.com/photo-1488521787991-ed7bbaae773c?auto=format&fit=crop&w=800&q=80",
    status: "Active Daily",
  },
  {
    id: "act-3",
    title: "₹5 Paadasaalai Daily Evening Coaching Hub",
    timeSlot: "05:30 PM - 07:30 PM",
    period: "Evening",
    schedule: "Daily (Mon – Sat)",
    category: "Education",
    location: "RCE Community Study Centers",
    coordinator: "RCE Academic Mentors",
    description: "Daily evening after-school tutoring in Mathematics, Science, Spoken English, homework support, and moral mentorship for government school students.",
    image: "https://images.unsplash.com/photo-1497633762265-9d179a990aa6?auto=format&fit=crop&w=800&q=80",
    status: "Active Daily",
  },
  {
    id: "act-4",
    title: "Weekend Youth Fitness, Marathon Prep & Study Circle",
    timeSlot: "06:30 AM - 10:00 AM",
    period: "Weekend",
    schedule: "Every Saturday & Sunday",
    category: "Youth & Sports",
    location: "Tr. N.R.K.R. Arts Club & Grounds, Sivakasi",
    coordinator: "RCE Youth & Marathon Wing",
    description: "Community fitness warm-ups, White Marathon practice runs, volunteer orientation, and weekly planning for upcoming social service drives.",
    image: "https://images.unsplash.com/photo-1530549387789-4c1017266635?auto=format&fit=crop&w=800&q=80",
    status: "Weekend Routine",
  },
];

let achievementsList = [
  {
    id: "ach-1",
    title: "Tamil Nadu Govt. Environmental & Green Forest Recognition",
    category: "Government Honor",
    year: "2024",
    awardedBy: "Govt. of Tamil Nadu & Virudhunagar District Administration",
    impactStat: "1,200+ Students & Eco-Hub",
    description: "Honored with a special state and district appreciation award for creating the Pazhavam Kurungadu Miyawaki dense urban forest with RCE student volunteers.",
    photo: "https://res.cloudinary.com/kkbtbhkk/image/upload/v1794548030/lcxagzoezemlnfdgkp2t.jpg",
    featured: true,
  },
  {
    id: "ach-2",
    title: "₹5 Paadasaalai — 12+ Rural Evening Study Centers Milestone",
    category: "Education Milestone",
    year: "2025",
    awardedBy: "RCE Academic & Village Education Committees",
    impactStat: "1,200+ Daily Learners",
    description: "Expanded affordable daily evening coaching hubs providing structured mathematics, science, and spoken English mentorship for government school students.",
    photo: "https://images.unsplash.com/photo-1497633762265-9d179a990aa6?auto=format&fit=crop&w=900&q=80",
    featured: true,
  },
  {
    id: "ach-3",
    title: "5th Annual White Marathon & Clean Sivakasi Record",
    category: "Community Award",
    year: "2025",
    awardedBy: "District Police Leadership & Civic Partners",
    impactStat: "2,500+ Runners & 3,000 Bottles Recycled",
    description: "Flagged off by the District Superintendent of Police, uniting 2,500+ school and college students while executing a zero-litter Clean Sivakasi recycling drive.",
    photo: "https://images.unsplash.com/photo-1530549387789-4c1017266635?auto=format&fit=crop&w=900&q=80",
    featured: true,
  },
  {
    id: "ach-4",
    title: "Corporate Social Responsibility MoU with PSR Engineering College",
    category: "Institutional MoU",
    year: "2024",
    awardedBy: "PSR Engineering College (PSREC), Sivakasi",
    impactStat: "Joint Youth & CSR Initiatives",
    description: "Formalized an institutional MoU empowering college faculty and student volunteers to jointly drive education, drug-free rallies, and sustainability projects.",
    photo: "https://res.cloudinary.com/kkbtbhkk/image/upload/v1794548091/dizmvrj7i3tl6cz7dt7a.jpg",
    featured: false,
  },
  {
    id: "ach-5",
    title: "3,200+ Free School Reopening Kits Distributed",
    category: "Education Milestone",
    year: "2025",
    awardedBy: "18 Rural Govt. Schools & Panchayat Leaders",
    impactStat: "3,200+ Student Kits",
    description: "Equipped underprivileged students across 18 rural government schools with durable backpacks, geometry sets, full-year notebooks, and study supplies.",
    photo: "https://images.unsplash.com/photo-1509062522246-3755977927d7?auto=format&fit=crop&w=900&q=80",
    featured: false,
  },
  {
    id: "ach-6",
    title: "State-Level Kalvi Mela & Higher Education Guidance Conclave",
    category: "Community Award",
    year: "2025",
    awardedBy: "Educators, Professors & Career Counselors",
    impactStat: "950+ 12th Grade Students Guided",
    description: "Conducted dedicated 7.5% government quota counseling, college admission workshops, and student talent competitions empowering rural 12th standard learners.",
    photo: "https://images.unsplash.com/photo-1523240795612-9a054b0db644?auto=format&fit=crop&w=900&q=80",
    featured: false,
  },
];

let monthlyEventsList = [
  {
    id: "mev-jan-1",
    month: "January",
    title: "Pongal Harvest Annadanam & Student Kit Drive",
    schedule: "2nd Week • Every January",
    category: "Community & Seva",
    location: "Sivakasi & Rural Schools",
    chiefGuest: "Dr. M. Sundaram (District Welfare Officer)",
    leader: "Aravindhan K. & Annapoorna Wing",
    description: "Festival meal distribution and ₹5 Paadasaalai study kit gifting to 500+ rural students and senior citizens.",
    image: "https://images.unsplash.com/photo-1488521787991-ed7bbaae773c?auto=format&fit=crop&w=900&q=80",
    status: "Constant Monthly",
  },
  {
    id: "mev-feb-1",
    month: "February",
    title: "Arogya Free Eye & Cataract Screening Camp",
    schedule: "1st Sunday • Every February",
    category: "Healthcare",
    location: "Sivakasi Community Hall",
    chiefGuest: "Dr. Rajeshwar Rao (Visiting Ophthalmologist)",
    leader: "Priya Dharshini & Medical Wing",
    description: "Zero-cost vision screening, free spectacles distribution, and sponsored cataract surgeries with medical partners.",
    image: "https://images.unsplash.com/photo-1576091160550-2173dba999ef?auto=format&fit=crop&w=900&q=80",
    status: "Constant Monthly",
  },
  {
    id: "mev-mar-1",
    month: "March",
    title: "Board Exam Booster & Career Guidance Conclave",
    schedule: "2nd Saturday • Every March",
    category: "Education",
    location: "Govt. Hr. Sec. School Campus, Sivakasi",
    chiefGuest: "Prof. K. Subramanian (Principal & Career Mentor)",
    leader: "Meenakshi Sundaram & Education Wing",
    description: "Free revision workbooks, exam stationery kits, and subject mentor counseling for Class 10 & 12 students.",
    image: "https://images.unsplash.com/photo-1524178232363-1fb2b075b655?auto=format&fit=crop&w=900&q=80",
    status: "Constant Monthly",
  },
  {
    id: "mev-jun-1",
    month: "June",
    title: "Back-to-School Bag & ₹5 Paadasaalai Enrollment",
    schedule: "1st Week • Every June",
    category: "Education",
    location: "All RCE Paadasaalai Hubs",
    chiefGuest: "Tmt. V. Lakshmi (Block Educational Officer)",
    leader: "Divya Bharathi & RCE Academic Mentors",
    description: "Distributing school bags, notebooks, and uniforms to underprivileged children for the new academic year.",
    image: "https://images.unsplash.com/photo-1497633762265-9d179a990aa6?auto=format&fit=crop&w=900&q=80",
    status: "Constant Monthly",
  },
  {
    id: "mev-aug-1",
    month: "August",
    title: "Independence Green Earth Native Plantation Drive",
    schedule: "August 15 • Every Year",
    category: "Environment",
    location: "Virudhunagar School Yards & Parks",
    chiefGuest: "Thiru S. Karthik (Forest Range Officer)",
    leader: "Senthil Nathan & RCE Eco-Care Wing",
    description: "Planting 1,000+ native Miyawaki saplings with students, eco-volunteers, and local civic bodies.",
    image: "https://images.unsplash.com/photo-1542601906990-b4d3fb778b09?auto=format&fit=crop&w=900&q=80",
    status: "Constant Monthly",
  },
  {
    id: "mev-oct-1",
    month: "October",
    title: "White Marathon — Run for Better Tomorrow",
    schedule: "Last Sunday • Every October",
    category: "Youth & Sports",
    location: "Tr. N.R.K.R. Arts Club, Sivakasi",
    chiefGuest: "Chief Athletic Stewards & Civic Dignitaries",
    leader: "Karthikeyan R. & RCE Marathon Committee",
    description: "Flagship 8 KM community run uniting all age groups for education, fitness, and civic awareness.",
    image: "https://images.unsplash.com/photo-1530549387789-4c1017266635?auto=format&fit=crop&w=900&q=80",
    status: "Constant Monthly",
  },
  {
    id: "mev-dec-1",
    month: "December",
    title: "Winter Warmth Blanket & Night Relief Drive",
    schedule: "3rd Weekend • Every December",
    category: "Relief & Care",
    location: "GH Shelters & Bus Terminus",
    chiefGuest: "Rtn. P. Natarajan (Community Patron)",
    leader: "RCE Relief Volunteers & Night Seva Wing",
    description: "Night-time distribution of warm blankets, dry rations, and hot meals to homeless elderly and hospital attendants.",
    image: "https://images.unsplash.com/photo-1593113598332-cd288d649433?auto=format&fit=crop&w=900&q=80",
    status: "Constant Monthly",
  },
];

function extractYoutubeId(url = "") {
  if (!url) return "";
  const match = url.match(/(?:youtu\.be\/|youtube\.com\/(?:embed\/|v\/|watch\?v=|shorts\/|watch\?.+&v=))([\w-]{11})/);
  return match ? match[1] : (url.trim().length === 11 ? url.trim() : url);
}

let videosList = [
  {
    id: "vid-1",
    title: "Miyawaki Afforestation: 12,400 Native Trees Planted",
    youtubeUrl: "https://www.youtube.com/watch?v=0h9VqFq5b5I",
    youtubeId: "0h9VqFq5b5I",
    category: "Environment",
    description: "Witness 450+ passionate youth volunteers transform dry wasteland into a lush biodiverse Miyawaki urban forest in Chennai.",
    duration: "04:12",
    location: "Kattivakkam, Chennai",
    featured: true,
    createdAt: "2026-10-20T10:00:00.000Z"
  },
  {
    id: "vid-2",
    title: "Vidhya Connect: Free STEM Labs & Weekend Mentorship",
    youtubeUrl: "https://www.youtube.com/watch?v=ScMzIvxBSi4",
    youtubeId: "ScMzIvxBSi4",
    category: "Education",
    description: "Bringing high quality science experiments, math kits, and university mentors to 1,200+ rural government school students.",
    duration: "05:30",
    location: "Tiruvallur District",
    featured: false,
    createdAt: "2026-10-18T10:00:00.000Z"
  },
  {
    id: "vid-3",
    title: "Arogya Mega Blood Donation & Eye Screening Camp",
    youtubeUrl: "https://www.youtube.com/watch?v=L_LUpnjgPso",
    youtubeId: "L_LUpnjgPso",
    category: "Healthcare",
    description: "Over 680 emergency blood units mobilized for government hospitals, alongside free cataract surgeries and medicine kits.",
    duration: "03:45",
    location: "Kanchipuram Outskirts",
    featured: false,
    createdAt: "2026-10-15T10:00:00.000Z"
  },
  {
    id: "vid-4",
    title: "Annapoorna Relief: 45,000 Nutritious Meals Served",
    youtubeUrl: "https://www.youtube.com/watch?v=jNQXAC9IVRw",
    youtubeId: "jNQXAC9IVRw",
    category: "Relief & Hunger",
    description: "Delivering freshly cooked hot meals every weekend to hospital attendants, elderly shelters, and migrant worker communities.",
    duration: "04:55",
    location: "Central Chennai",
    featured: false,
    createdAt: "2026-10-10T10:00:00.000Z"
  }
];

// Persistence Helpers: MongoDB (Primary) + Local File (Backup)
async function saveDataToDB() {
  try {
    const { mongoose, ClubData } = getMongoModels();
    if (mongoose.connection.readyState !== 1) {
      return; // DB not connected yet, skipping
    }
    const state = {
      adminCredentials,
      siteContent,
      currentStats,
      projectsList,
      eventsList,
      storiesList,
      leadershipPillarsList,
      activitiesList,
      achievementsList,
      monthlyEventsList,
      galleryList,
      videosList,
      volunteerApplications,
      projectRegistrations,
      donationRecords,
      contactMessages,
      newsletterSubscribers: Array.from(newsletterSubscribers),
    };
    await ClubData.findOneAndUpdate(
      { key: "rce_master" },
      { $set: state },
      { upsert: true, new: true }
    );
  } catch (err) {
    console.warn("⚠️ Could not write to MongoDB:", err.message);
  }
}

function isLocalPath(str) {
  if (!str || typeof str !== 'string') return false;
  const s = str.trim();
  return (
    s.startsWith('C:') ||
    s.startsWith('c:') ||
    s.startsWith('file:') ||
    s.includes(':\\') ||
    s.includes('Users\\') ||
    s.includes('Users/')
  );
}

function sanitizeStateUrls() {
  let changed = false;
  if (siteContent && siteContent.hero && siteContent.hero.imageUrl && isLocalPath(siteContent.hero.imageUrl)) {
    siteContent.hero.imageUrl = '/hero-banner.jpeg';
    changed = true;
  }
  if (Array.isArray(galleryList)) {
    galleryList.forEach((item) => {
      if (item && item.image && isLocalPath(item.image)) {
        item.image = '/hero-banner.jpeg';
        changed = true;
      }
    });
  }
  return changed;
}

let isSyncingDB = false;
async function syncWithDatabase() {
  if (isSyncingDB) return;
  isSyncingDB = true;
  try {
    const { mongoose, ClubData } = getMongoModels();
    if (mongoose.connection.readyState !== 1) return;
    const existing = await ClubData.findOne({ key: "rce_master" });
    if (existing) {
      if (existing.siteContent) siteContent = existing.siteContent;
      if (existing.currentStats) currentStats = existing.currentStats;
      if (existing.projectsList?.length) projectsList = ensureMarathonFirst(existing.projectsList);
      else projectsList = ensureMarathonFirst(projectsList);
      if (existing.eventsList?.length) eventsList = existing.eventsList;
      if (existing.storiesList?.length) storiesList = existing.storiesList;
      if (existing.leadershipPillarsList?.length) leadershipPillarsList = existing.leadershipPillarsList;
      if (existing.activitiesList?.length) activitiesList = existing.activitiesList;
      if (existing.achievementsList?.length) achievementsList = existing.achievementsList;
      if (existing.monthlyEventsList?.length) monthlyEventsList = existing.monthlyEventsList;
      if (existing.galleryList?.length) galleryList = existing.galleryList;
      if (existing.videosList?.length) videosList = existing.videosList;
      if (existing.volunteerApplications?.length) volunteerApplications = existing.volunteerApplications;
      if (existing.projectRegistrations?.length) projectRegistrations = existing.projectRegistrations;
      if (existing.donationRecords?.length) donationRecords = existing.donationRecords;
      if (existing.contactMessages?.length) contactMessages = existing.contactMessages;
      if (existing.newsletterSubscribers?.length) {
        newsletterSubscribers = new Set(existing.newsletterSubscribers);
      }
      if (existing.adminCredentials) {
        adminCredentials = {
          username: existing.adminCredentials.username || "admin",
          passcode: existing.adminCredentials.passcode || "rce@admin"
        };
      }
      const didSanitize = sanitizeStateUrls();
      console.log("✅ Successfully synced and loaded live club data from MongoDB (rce_website)");
      if (didSanitize) { saveDataToDB().catch(() => {}); }
      saveDataToFile(false);
    } else {
      console.log("🌱 Seeding initial club data into MongoDB database (rce_website)...");
      await saveDataToDB();
      console.log("✅ MongoDB initial seed complete!");
    }
  } catch (err) {
    console.warn("⚠️ MongoDB sync notice:", err.message);
  } finally {
    isSyncingDB = false;
  }
}

function saveDataToFile(syncToDB = true) {
  try {
    const dir = path.dirname(DATA_FILE);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
    const state = {
      adminCredentials,
      siteContent,
      currentStats,
      projectsList,
      eventsList,
      storiesList,
      leadershipPillarsList,
      activitiesList,
      achievementsList,
      monthlyEventsList,
      galleryList,
      videosList,
      volunteerApplications,
      projectRegistrations,
      donationRecords,
      contactMessages,
      newsletterSubscribers: Array.from(newsletterSubscribers),
    };
    fs.writeFileSync(DATA_FILE, JSON.stringify(state, null, 2), "utf8");
    if (syncToDB) {
      saveDataToDB().catch(() => {});
    }
  } catch (err) {
    console.warn("⚠️ Could not write clubData.json:", err.message);
  }
}

function loadDataFromFile() {
  try {
    if (fs.existsSync(DATA_FILE)) {
      const raw = fs.readFileSync(DATA_FILE, "utf8");
      const state = JSON.parse(raw);
      if (state.siteContent) siteContent = state.siteContent;
      if (state.currentStats) currentStats = state.currentStats;
      if (state.projectsList) projectsList = ensureMarathonFirst(state.projectsList);
      else projectsList = ensureMarathonFirst(projectsList);
      if (state.eventsList) eventsList = state.eventsList;
      if (state.storiesList) storiesList = state.storiesList;
      if (state.leadershipPillarsList) leadershipPillarsList = state.leadershipPillarsList;
      if (state.activitiesList) activitiesList = state.activitiesList;
      if (state.achievementsList && state.achievementsList.length > 0) achievementsList = state.achievementsList;
      if (state.monthlyEventsList && state.monthlyEventsList.length > 0) monthlyEventsList = state.monthlyEventsList;
      if (state.galleryList) galleryList = state.galleryList;
      if (state.videosList && state.videosList.length > 0) videosList = state.videosList;
      if (state.volunteerApplications) volunteerApplications = state.volunteerApplications;
      if (state.projectRegistrations) projectRegistrations = state.projectRegistrations;
      if (state.donationRecords) donationRecords = state.donationRecords;
      if (state.contactMessages) contactMessages = state.contactMessages;
      if (state.newsletterSubscribers) {
        newsletterSubscribers = new Set(state.newsletterSubscribers);
      }
      if (state.adminCredentials) {
        adminCredentials = {
          username: state.adminCredentials.username || "admin",
          passcode: state.adminCredentials.passcode || "rce@admin"
        };
      }
      const didSanitize = sanitizeStateUrls();
      console.log("✅ Successfully loaded persisted club data from clubData.json");
      if (didSanitize) { saveDataToFile(false); }
    }
  } catch (err) {
    console.warn("⚠️ Could not read clubData.json:", err.message);
  }
}

// Initial load from file (instant startup, doesn't block)
loadDataFromFile();

// ==========================================
// SITE CONTENT / CMS CONTROLLERS
// ==========================================

const getSiteContent = (req, res) => {
  res.json({
    success: true,
    data: siteContent
  });
};

const updateSiteContent = (req, res) => {
  const updates = req.body;
  if (!updates || typeof updates !== "object") {
    return res.status(400).json({ success: false, message: "Invalid content payload" });
  }

  // Merge brand
  if (updates.brand) {
    siteContent.brand = { ...siteContent.brand, ...updates.brand };
  }
  // Merge hero
  if (updates.hero) {
    siteContent.hero = { ...siteContent.hero, ...updates.hero };
  }
  // Merge about
  if (updates.about) {
    siteContent.about = { ...siteContent.about, ...updates.about };
  }
  // Merge contact
  if (updates.contact) {
    siteContent.contact = { ...siteContent.contact, ...updates.contact };
  }

  saveDataToFile();

  res.json({
    success: true,
    message: "Public website content updated successfully!",
    data: siteContent
  });
};

// ==========================================
// GALLERY CONTROLLERS
// ==========================================

const getGallery = (req, res) => {
  res.json({
    success: true,
    count: galleryList.length,
    data: galleryList
  });
};

const createGalleryItem = (req, res) => {
  const { title, category, image, location, year } = req.body;
  if (!title || !image) {
    return res.status(400).json({ success: false, message: "Photo title and image URL are required" });
  }

  const newItem = {
    id: "g-" + Date.now(),
    title: title.trim(),
    category: category || "Environment",
    image: image.trim(),
    location: location || "Chennai Hub",
    year: year || new Date().getFullYear().toString()
  };

  galleryList.unshift(newItem);
  saveDataToFile();

  res.status(201).json({
    success: true,
    message: "Photo added to impact gallery!",
    data: newItem
  });
};

const updateGalleryItem = (req, res) => {
  const { id } = req.params;
  const index = galleryList.findIndex(g => g.id === id);
  if (index === -1) {
    return res.status(404).json({ success: false, message: "Gallery item not found" });
  }

  galleryList[index] = {
    ...galleryList[index],
    ...req.body,
    id: galleryList[index].id // preserve id
  };

  saveDataToFile();

  res.json({
    success: true,
    message: "Gallery photo details updated successfully!",
    data: galleryList[index]
  });
};

const deleteGalleryItem = (req, res) => {
  const { id } = req.params;
  galleryList = galleryList.filter(g => g.id !== id);
  saveDataToFile();

  res.json({
    success: true,
    message: "Photo removed from gallery."
  });
};

// ==========================================
// YOUTUBE VIDEOS CONTROLLERS
// ==========================================

const getVideos = (req, res) => {
  res.json({
    success: true,
    count: videosList.length,
    data: videosList
  });
};

const createVideo = (req, res) => {
  const { title, youtubeUrl, youtubeId, category, description, duration, location, featured } = req.body;
  if (!title || (!youtubeUrl && !youtubeId)) {
    return res.status(400).json({ success: false, message: "Video title and YouTube link/ID are required" });
  }

  const cleanId = youtubeId || extractYoutubeId(youtubeUrl);
  const newVideo = {
    id: `vid-${Date.now()}`,
    title: title.trim(),
    youtubeUrl: youtubeUrl ? youtubeUrl.trim() : `https://www.youtube.com/watch?v=${cleanId}`,
    youtubeId: cleanId,
    category: category || "General",
    description: description || "",
    duration: duration || "03:45",
    location: location || "Chennai",
    featured: Boolean(featured),
    createdAt: new Date().toISOString()
  };

  videosList.unshift(newVideo);
  saveDataToFile();

  res.status(201).json({
    success: true,
    message: "YouTube video added to showcase!",
    data: newVideo
  });
};

const updateVideo = (req, res) => {
  const { id } = req.params;
  const index = videosList.findIndex(v => v.id === id);
  if (index === -1) {
    return res.status(404).json({ success: false, message: "Video not found" });
  }

  const { youtubeUrl, youtubeId } = req.body;
  let cleanId = youtubeId || (youtubeUrl ? extractYoutubeId(youtubeUrl) : videosList[index].youtubeId);

  videosList[index] = {
    ...videosList[index],
    ...req.body,
    youtubeId: cleanId,
    id: videosList[index].id
  };

  saveDataToFile();

  res.json({
    success: true,
    message: "Video details updated successfully!",
    data: videosList[index]
  });
};

const deleteVideo = (req, res) => {
  const { id } = req.params;
  videosList = videosList.filter(v => v.id !== id);
  saveDataToFile();

  res.json({
    success: true,
    message: "Video removed from showcase."
  });
};

// ==========================================
// TESTIMONIAL STORIES CONTROLLERS
// ==========================================

const getStories = (req, res) => {
  const normalized = storiesList.map((s) => ({
    ...s,
    category: normalizeStoryCategory(s),
  }));
  res.json({ success: true, count: normalized.length, data: normalized });
};

const createStory = (req, res) => {
  const { name, role, location, quote, avatar, impactTag, category } = req.body;
  if (!name || !quote) {
    return res.status(400).json({ success: false, message: "Name and quote are required" });
  }

  const storyCategory = category === "guest" || category === "member"
    ? category
    : normalizeStoryCategory({ role, impactTag });

  const newStory = {
    id: "story-" + Date.now(),
    category: storyCategory,
    name: name.trim(),
    role: role || (storyCategory === "member" ? "RCE Member & Volunteer" : "Chief Guest / Partner"),
    location: location || "Chennai",
    quote: quote.trim(),
    avatar: avatar || "https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=200&q=80",
    impactTag: impactTag || (storyCategory === "member" ? "RCE Member" : "Distinguished Guest")
  };

  storiesList.unshift(newStory);
  saveDataToFile();

  res.status(201).json({
    success: true,
    message: "Impact story published!",
    data: newStory
  });
};

const updateStory = (req, res) => {
  const { id } = req.params;
  const index = storiesList.findIndex(s => s.id === id);
  if (index === -1) {
    return res.status(404).json({ success: false, message: "Story not found" });
  }

  const nextCategory = req.body.category === "guest" || req.body.category === "member"
    ? req.body.category
    : normalizeStoryCategory({ ...storiesList[index], ...req.body });

  storiesList[index] = {
    ...storiesList[index],
    ...req.body,
    category: nextCategory,
    id: storiesList[index].id
  };

  saveDataToFile();

  res.json({
    success: true,
    message: "Story updated successfully!",
    data: storiesList[index]
  });
};

const deleteStory = (req, res) => {
  const { id } = req.params;
  storiesList = storiesList.filter(s => s.id !== id);
  saveDataToFile();

  res.json({
    success: true,
    message: "Story removed."
  });
};

// ==========================================
// LEADERSHIP PILLARS CONTROLLERS
// ==========================================

const getPillars = (req, res) => {
  res.json({
    success: true,
    count: leadershipPillarsList.length,
    data: leadershipPillarsList
  });
};

const createPillar = (req, res) => {
  const { name, position, wing, photo, shortWork, location, since, featured } = req.body;
  if (!name || !position || !shortWork) {
    return res.status(400).json({
      success: false,
      message: "Member name, leadership position, and short work summary are required"
    });
  }

  const newPillar = {
    id: "pillar-leader-" + Date.now(),
    name: name.trim(),
    position: position.trim(),
    wing: (wing || "Core Executive").trim(),
    photo: photo || "https://images.unsplash.com/photo-1560250097-0b93528c311a?auto=format&fit=crop&w=600&q=80",
    shortWork: shortWork.trim(),
    location: (location || "Sivakasi / Chennai").trim(),
    since: (since || "2026").trim(),
    featured: Boolean(featured)
  };

  leadershipPillarsList.unshift(newPillar);
  saveDataToFile();

  res.status(201).json({
    success: true,
    message: "Leadership pillar added successfully!",
    data: newPillar
  });
};

const updatePillar = (req, res) => {
  const { id } = req.params;
  const index = leadershipPillarsList.findIndex((p) => p.id === id);
  if (index === -1) {
    return res.status(404).json({ success: false, message: "Leadership pillar not found" });
  }

  leadershipPillarsList[index] = {
    ...leadershipPillarsList[index],
    ...req.body,
    id: leadershipPillarsList[index].id
  };

  saveDataToFile();

  res.json({
    success: true,
    message: "Leadership pillar updated successfully!",
    data: leadershipPillarsList[index]
  });
};

const deletePillar = (req, res) => {
  const { id } = req.params;
  leadershipPillarsList = leadershipPillarsList.filter((p) => p.id !== id);
  saveDataToFile();

  res.json({
    success: true,
    message: "Leadership pillar removed."
  });
};

// ==========================================
// DAILY ACTIVITY / ROUTINE CONTROLLERS
// ==========================================

const getActivities = (req, res) => {
  res.json({
    success: true,
    count: activitiesList.length,
    data: activitiesList
  });
};

const createActivity = (req, res) => {
  const { title, timeSlot, period, schedule, category, location, coordinator, description, image, status } = req.body;
  if (!title || !timeSlot) {
    return res.status(400).json({
      success: false,
      message: "Activity title and time slot are required."
    });
  }

  const newActivity = {
    id: "act-" + Date.now(),
    title: String(title).trim(),
    timeSlot: String(timeSlot).trim(),
    period: period || "Morning",
    schedule: schedule ? String(schedule).trim() : "Daily",
    category: category || "Education",
    location: location ? String(location).trim() : "RCE Community Hub",
    coordinator: coordinator ? String(coordinator).trim() : "RCE Volunteer Team",
    description: description ? String(description).trim() : "Daily RCE community service routine.",
    image: image || "",
    status: status || "Active Daily"
  };

  activitiesList.unshift(newActivity);
  saveDataToFile();

  res.status(201).json({
    success: true,
    message: "Daily routine activity added successfully!",
    data: newActivity
  });
};

const updateActivity = (req, res) => {
  const { id } = req.params;
  const index = activitiesList.findIndex((a) => a.id === id);
  if (index === -1) {
    return res.status(404).json({ success: false, message: "Activity not found" });
  }

  activitiesList[index] = {
    ...activitiesList[index],
    ...req.body,
    id: activitiesList[index].id
  };

  saveDataToFile();

  res.json({
    success: true,
    message: "Activity routine updated successfully!",
    data: activitiesList[index]
  });
};

const deleteActivity = (req, res) => {
  const { id } = req.params;
  activitiesList = activitiesList.filter((a) => a.id !== id);
  saveDataToFile();

  res.json({
    success: true,
    message: "Activity removed from daily routine."
  });
};

// ==========================================
// RCE Achievements & Honors CRUD
// ==========================================

const getAchievements = (req, res) => {
  res.json({
    success: true,
    count: achievementsList.length,
    data: achievementsList
  });
};

const createAchievement = (req, res) => {
  const { title, category, year, awardedBy, impactStat, description, photo, featured } = req.body;
  if (!title || !description) {
    return res.status(400).json({
      success: false,
      message: "Achievement title and description are required."
    });
  }

  const newAchievement = {
    id: `ach-${Date.now()}`,
    title: title.trim(),
    category: (category && category.trim()) || "Education Milestone",
    year: (year && year.trim()) || String(new Date().getFullYear()),
    awardedBy: (awardedBy && awardedBy.trim()) || "Right Club for Education",
    impactStat: (impactStat && impactStat.trim()) || "Community Impact",
    description: description.trim(),
    photo: (photo && photo.trim()) || "https://images.unsplash.com/photo-1523240795612-9a054b0db644?auto=format&fit=crop&w=900&q=80",
    featured: Boolean(featured)
  };

  achievementsList.unshift(newAchievement);
  saveDataToFile();

  res.status(201).json({
    success: true,
    message: "Achievement added successfully!",
    data: newAchievement
  });
};

const updateAchievement = (req, res) => {
  const { id } = req.params;
  const index = achievementsList.findIndex((a) => a.id === id);
  if (index === -1) {
    return res.status(404).json({ success: false, message: "Achievement not found" });
  }

  achievementsList[index] = {
    ...achievementsList[index],
    ...req.body,
    id: achievementsList[index].id
  };

  saveDataToFile();

  res.json({
    success: true,
    message: "Achievement updated successfully!",
    data: achievementsList[index]
  });
};

const deleteAchievement = (req, res) => {
  const { id } = req.params;
  achievementsList = achievementsList.filter((a) => a.id !== id);
  saveDataToFile();

  res.json({
    success: true,
    message: "Achievement removed."
  });
};

// ==========================================
// Constant Monthly Events Carousel CRUD
// ==========================================

const getMonthlyEvents = (req, res) => {
  res.json({
    success: true,
    count: monthlyEventsList.length,
    data: monthlyEventsList
  });
};

const createMonthlyEvent = (req, res) => {
  const { month, title, schedule, category, location, chiefGuest, leader, description, image, status } = req.body;
  if (!month || !title) {
    return res.status(400).json({
      success: false,
      message: "Month and Event Title are required."
    });
  }

  const newItem = {
    id: "mev-" + Date.now(),
    month: String(month).trim(),
    title: String(title).trim(),
    schedule: schedule ? String(schedule).trim() : `Every ${String(month).trim()}`,
    category: category ? String(category).trim() : "Community Service",
    location: location ? String(location).trim() : "RCE Chapter Hub",
    chiefGuest: chiefGuest ? String(chiefGuest).trim() : "",
    leader: leader ? String(leader).trim() : "RCE Volunteer Leadership",
    description: description ? String(description).trim() : "Constant monthly RCE social initiative.",
    image: image || "",
    status: status || "Constant Monthly"
  };

  monthlyEventsList.unshift(newItem);
  saveDataToFile();

  res.status(201).json({
    success: true,
    message: "Monthly carousel event added successfully!",
    data: newItem
  });
};

const updateMonthlyEvent = (req, res) => {
  const { id } = req.params;
  const index = monthlyEventsList.findIndex((m) => m.id === id);
  if (index === -1) {
    return res.status(404).json({ success: false, message: "Monthly event not found" });
  }

  monthlyEventsList[index] = {
    ...monthlyEventsList[index],
    ...req.body,
    id: monthlyEventsList[index].id
  };

  saveDataToFile();

  res.json({
    success: true,
    message: "Monthly carousel event updated successfully!",
    data: monthlyEventsList[index]
  });
};

const deleteMonthlyEvent = (req, res) => {
  const { id } = req.params;
  monthlyEventsList = monthlyEventsList.filter((m) => m.id !== id);
  saveDataToFile();

  res.json({
    success: true,
    message: "Monthly carousel event removed."
  });
};

// ==========================================
// STATS CONTROLLERS
// ==========================================

const getStats = (req, res) => {
  res.json({
    success: true,
    data: {
      ...currentStats,
      activeVolunteers: currentStats.activeVolunteers + volunteerApplications.length,
      recentDonationsCount: donationRecords.length,
    }
  });
};

const updateStats = (req, res) => {
  const {
    livesImpacted,
    activeVolunteers,
    projectsCompleted,
    treesPlanted,
    mealsServed,
    medicalCamps,
    citiesCovered,
    satisfactionRate
  } = req.body;

  if (livesImpacted !== undefined) currentStats.livesImpacted = Number(livesImpacted);
  if (activeVolunteers !== undefined) currentStats.activeVolunteers = Number(activeVolunteers);
  if (projectsCompleted !== undefined) currentStats.projectsCompleted = Number(projectsCompleted);
  if (treesPlanted !== undefined) currentStats.treesPlanted = Number(treesPlanted);
  if (mealsServed !== undefined) currentStats.mealsServed = Number(mealsServed);
  if (medicalCamps !== undefined) currentStats.medicalCamps = Number(medicalCamps);
  if (citiesCovered !== undefined) currentStats.citiesCovered = Number(citiesCovered);
  if (satisfactionRate !== undefined) currentStats.satisfactionRate = Number(satisfactionRate);

  saveDataToFile();

  res.json({ success: true, message: "Stats updated successfully!", data: currentStats });
};

// ==========================================
// PROJECTS CONTROLLERS
// ==========================================

const getProjects = (req, res) => {
  const { category } = req.query;
  const ordered = ensureMarathonFirst(projectsList);
  let filtered = ordered;
  if (category && category !== "All") {
    filtered = ordered.filter(p => p.category.toLowerCase() === category.toLowerCase());
  }
  res.json({ success: true, count: filtered.length, data: filtered });
};

const sanitizeFormFields = (fields) => {
  if (!Array.isArray(fields)) return [];
  return fields
    .filter((f) => f && typeof f === "object" && String(f.label || "").trim())
    .map((f, idx) => {
      const cleanLabel = String(f.label).trim();
      const cleanKey = String(f.key || cleanLabel)
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "_")
        .replace(/^_+|_+$/g, "") || `field_${idx + 1}`;
      const cleanType = ["text", "number", "tel", "email", "select", "textarea", "checkbox"].includes(f.type)
        ? f.type
        : "text";
      const cleanOptions = Array.isArray(f.options)
        ? f.options.map((o) => String(o).trim()).filter(Boolean)
        : typeof f.options === "string"
        ? f.options.split(",").map((o) => o.trim()).filter(Boolean)
        : [];
      return {
        id: String(f.id || `fld-${Date.now()}-${idx}`),
        key: cleanKey,
        label: cleanLabel,
        type: cleanType,
        required: Boolean(f.required),
        placeholder: f.placeholder ? String(f.placeholder).trim() : "",
        options: cleanOptions,
      };
    });
};

const createProject = (req, res) => {
  const {
    title,
    category,
    tagline,
    description,
    goal,
    raised,
    image,
    highlights,
    beneficiaries,
    badge,
    formUrl,
    actionType,
    registrationEnabled,
    allowGroupCount,
    slotsTotal,
    formFields,
  } = req.body;
  if (!title) {
    return res.status(400).json({ success: false, message: "Project title is required." });
  }

  const resolvedActionType =
    actionType === "register" || actionType === "donate"
      ? actionType
      : (formUrl && String(formUrl).trim() ? "register" : "donate");

  const isRegMode = resolvedActionType === "register";

  const newProject = {
    id: "proj-" + Date.now(),
    title: title.trim(),
    category: category || "Education",
    tagline: tagline || "Empowering communities through grassroots action",
    description: description || "Social service initiative organized by RCE Club.",
    actionType: resolvedActionType,
    goal: resolvedActionType === "donate" ? (Number(goal) || 100000) : 0,
    raised: resolvedActionType === "donate" ? (Number(raised) || 0) : 0,
    volunteersEnrolled: 0,
    beneficiaries: beneficiaries || "1,000+ Beneficiaries",
    badge: badge || "Active Initiative",
    featured: false,
    formUrl: isRegMode && formUrl ? String(formUrl).trim() : "",
    registrationEnabled: isRegMode ? (registrationEnabled === undefined ? true : Boolean(registrationEnabled)) : false,
    allowGroupCount: isRegMode ? Boolean(allowGroupCount) : false,
    slotsTotal: isRegMode ? (slotsTotal !== undefined ? Math.max(0, Number(slotsTotal) || 0) : 100) : 0,
    slotsBooked: 0,
    formFields: isRegMode ? sanitizeFormFields(formFields) : [],
    image: image || "https://images.unsplash.com/photo-1542601906990-b4d3fb778b09?auto=format&fit=crop&w=800&q=80",
    highlights: Array.isArray(highlights) ? highlights : (highlights ? highlights.split(",").map(s => s.trim()) : ["Volunteer driven", "Community impact"])
  };

  projectsList.unshift(newProject);
  projectsList = ensureMarathonFirst(projectsList);
  saveDataToFile();

  res.status(201).json({
    success: true,
    message: "New project created successfully!",
    data: newProject
  });
};

const updateProject = (req, res) => {
  const { id } = req.params;
  const index = projectsList.findIndex(p => p.id === id);
  if (index === -1) {
    return res.status(404).json({ success: false, message: "Project not found" });
  }

  const existing = projectsList[index];
  const {
    title,
    category,
    tagline,
    description,
    goal,
    raised,
    image,
    highlights,
    beneficiaries,
    badge,
    formUrl,
    actionType,
    registrationEnabled,
    allowGroupCount,
    slotsTotal,
    slotsBooked,
    formFields,
  } = req.body;

  const resolvedActionType =
    actionType === "register" || actionType === "donate"
      ? actionType
      : (existing.actionType === "register" || existing.actionType === "donate"
        ? existing.actionType
        : ((formUrl !== undefined ? formUrl : existing.formUrl) ? "register" : "donate"));

  const isRegMode = resolvedActionType === "register";

  projectsList[index] = {
    ...existing,
    title: title !== undefined ? title.trim() : existing.title,
    category: category !== undefined ? category : existing.category,
    tagline: tagline !== undefined ? tagline : existing.tagline,
    description: description !== undefined ? description : existing.description,
    actionType: resolvedActionType,
    goal: resolvedActionType === "donate" ? (goal !== undefined ? Number(goal) : existing.goal) : 0,
    raised: resolvedActionType === "donate" ? (raised !== undefined ? Number(raised) : existing.raised) : 0,
    image: image !== undefined ? image : existing.image,
    beneficiaries: beneficiaries !== undefined ? beneficiaries : existing.beneficiaries,
    badge: badge !== undefined ? badge : existing.badge,
    formUrl: isRegMode
      ? (formUrl !== undefined ? String(formUrl).trim() : (existing.formUrl || ""))
      : "",
    registrationEnabled: isRegMode
      ? (registrationEnabled !== undefined
        ? Boolean(registrationEnabled)
        : (existing.registrationEnabled !== undefined ? Boolean(existing.registrationEnabled) : true))
      : false,
    allowGroupCount: isRegMode
      ? (allowGroupCount !== undefined ? Boolean(allowGroupCount) : Boolean(existing.allowGroupCount))
      : false,
    slotsTotal: isRegMode
      ? (slotsTotal !== undefined ? Math.max(0, Number(slotsTotal) || 0) : (existing.slotsTotal ?? 100))
      : 0,
    slotsBooked: slotsBooked !== undefined ? Math.max(0, Number(slotsBooked) || 0) : (existing.slotsBooked || 0),
    formFields: isRegMode
      ? (formFields !== undefined ? sanitizeFormFields(formFields) : (Array.isArray(existing.formFields) ? existing.formFields : []))
      : [],
    highlights: highlights !== undefined
      ? (Array.isArray(highlights) ? highlights : highlights.split(",").map(s => s.trim()))
      : existing.highlights
  };

  projectsList = ensureMarathonFirst(projectsList);
  saveDataToFile();

  const updatedItem = projectsList.find(p => p.id === id) || projectsList[0];
  res.json({
    success: true,
    message: "Project updated successfully!",
    data: updatedItem
  });
};

const deleteProject = (req, res) => {
  const { id } = req.params;
  projectsList = projectsList.filter(p => p.id !== id);
  saveDataToFile();

  res.json({ success: true, message: "Project deleted successfully." });
};

// ==========================================
// EVENTS CONTROLLERS
// ==========================================

const getEvents = (req, res) => {
  res.json({ success: true, count: eventsList.length, data: eventsList });
};

const createEvent = (req, res) => {
  const {
    title,
    date,
    time,
    location,
    category,
    status,
    studentsImpacted,
    beneficiaries,
    image,
    images,
    highlights,
    leader,
    chiefGuest,
    description,
    slotsTotal,
    formUrl,
    registrationUrl,
    registrationEnabled,
    allowGroupCount,
    formFields,
    youtubeUrl,
    youtubeId,
  } = req.body;

  const sanitizeFormFields = (fields) => {
    if (!Array.isArray(fields)) return [];
    return fields
      .filter((f) => f && typeof f === "object" && String(f.label || "").trim())
      .map((f, idx) => {
        const cleanLabel = String(f.label).trim();
        const cleanKey = String(f.key || cleanLabel)
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, "_")
          .replace(/^_+|_+$/g, "") || `field_${idx + 1}`;
        const cleanType = ["text", "number", "tel", "email", "select", "textarea", "checkbox"].includes(f.type)
          ? f.type
          : "text";
        const cleanOptions = Array.isArray(f.options)
          ? f.options.map((o) => String(o).trim()).filter(Boolean)
          : typeof f.options === "string"
          ? f.options.split(",").map((o) => o.trim()).filter(Boolean)
          : [];
        return {
          id: String(f.id || `fld-${Date.now()}-${idx}`),
          key: cleanKey,
          label: cleanLabel,
          type: cleanType,
          required: Boolean(f.required),
          placeholder: f.placeholder ? String(f.placeholder).trim() : "",
          options: cleanOptions,
        };
      });
  };

  const cleanYoutubeUrl = (youtubeUrl || "").trim();
  const cleanYoutubeId = (youtubeId || extractYoutubeId(cleanYoutubeUrl) || "").trim();

  if (!title || !date) {
    return res.status(400).json({ success: false, message: "Event title and date are required." });
  }

  const mainImage = (image || "").trim();
  const rawImages = Array.isArray(images)
    ? images.map((s) => (s && typeof s === 'string' ? s.trim() : '')).filter(Boolean)
    : [];
  const finalImages = mainImage
    ? [mainImage]
    : rawImages.length > 0
    ? [rawImages[0]]
    : [];

  const newEvent = {
    id: "ev-" + Date.now(),
    title: title.trim(),
    date,
    time: time || "10:00 AM - 01:00 PM",
    location: location || "Sivakasi & Rural Centres, Tamil Nadu",
    category: category || "₹5 Paadasaalai",
    status: status || "Conducted",
    studentsImpacted: studentsImpacted || beneficiaries || "500+ Students Benefited",
    image: mainImage,
    images: finalImages,
    highlights: Array.isArray(highlights)
      ? highlights
      : typeof highlights === "string" && highlights.trim()
      ? highlights.split(",").map((s) => s.trim()).filter(Boolean)
      : ["Educational impact initiative", "Volunteer led"],
    leader: leader || "RCE Organizing Team",
    chiefGuest: chiefGuest || "",
    description:
      description || "Educational program conducted by Right Club for Education (RCE).",
    slotsTotal: Number(slotsTotal) || 100,
    slotsBooked: 0,
    formUrl: (formUrl || registrationUrl || "").trim(),
    registrationEnabled: Boolean(registrationEnabled),
    allowGroupCount: Boolean(allowGroupCount),
    formFields: sanitizeFormFields(formFields),
    youtubeUrl: cleanYoutubeUrl,
    youtubeId: cleanYoutubeId,
  };

  eventsList.unshift(newEvent);
  saveDataToFile();

  res.status(201).json({
    success: true,
    message: "Educational event uploaded successfully!",
    data: newEvent,
  });
};

const updateEvent = (req, res) => {
  const { id } = req.params;
  const index = eventsList.findIndex((ev) => ev.id === id);
  if (index === -1) {
    return res.status(404).json({ success: false, message: "Event not found" });
  }

  const existing = eventsList[index];
  const {
    title,
    date,
    time,
    location,
    category,
    status,
    studentsImpacted,
    beneficiaries,
    image,
    images,
    highlights,
    leader,
    chiefGuest,
    description,
    slotsTotal,
    slotsBooked,
    formUrl,
    registrationUrl,
    registrationEnabled,
    allowGroupCount,
    formFields,
    youtubeUrl,
    youtubeId,
  } = req.body;

  const cleanYoutubeUrl = youtubeUrl !== undefined
    ? String(youtubeUrl).trim()
    : (existing.youtubeUrl || "");
  const cleanYoutubeId = youtubeId !== undefined
    ? String(youtubeId).trim()
    : (youtubeUrl !== undefined ? extractYoutubeId(cleanYoutubeUrl) : (existing.youtubeId || ""));

  const updatedMainImage = image !== undefined
    ? String(image).trim()
    : (images !== undefined && Array.isArray(images) && images.length > 0
      ? String(images[0]).trim()
      : existing.image);
  const updatedImages = updatedMainImage ? [updatedMainImage] : [];

  eventsList[index] = {
    ...existing,
    title: title !== undefined ? title.trim() : existing.title,
    date: date !== undefined ? date : existing.date,
    time: time !== undefined ? time : existing.time,
    location: location !== undefined ? location : existing.location,
    category: category !== undefined ? category : existing.category,
    status: status !== undefined ? status : existing.status,
    studentsImpacted:
      studentsImpacted !== undefined
        ? studentsImpacted
        : beneficiaries !== undefined
        ? beneficiaries
        : existing.studentsImpacted,
    image: updatedMainImage,
    images: updatedImages,
    highlights:
      highlights !== undefined
        ? Array.isArray(highlights)
          ? highlights
          : typeof highlights === "string"
          ? highlights.split(",").map((s) => s.trim()).filter(Boolean)
          : existing.highlights
        : existing.highlights,
    leader: leader !== undefined ? leader : existing.leader,
    chiefGuest: chiefGuest !== undefined ? chiefGuest : existing.chiefGuest,
    description: description !== undefined ? description : existing.description,
    slotsTotal: slotsTotal !== undefined ? Number(slotsTotal) : existing.slotsTotal,
    slotsBooked: slotsBooked !== undefined ? Number(slotsBooked) : existing.slotsBooked,
    formUrl:
      formUrl !== undefined
        ? String(formUrl).trim()
        : registrationUrl !== undefined
        ? String(registrationUrl).trim()
        : existing.formUrl || existing.registrationUrl || "",
    registrationEnabled:
      registrationEnabled !== undefined
        ? Boolean(registrationEnabled)
        : Boolean(existing.registrationEnabled),
    allowGroupCount:
      allowGroupCount !== undefined
        ? Boolean(allowGroupCount)
        : Boolean(existing.allowGroupCount),
    formFields:
      formFields !== undefined
        ? (Array.isArray(formFields)
            ? formFields
                .filter((f) => f && typeof f === "object" && String(f.label || "").trim())
                .map((f, idx) => ({
                  id: String(f.id || `fld-${Date.now()}-${idx}`),
                  key:
                    String(f.key || f.label)
                      .toLowerCase()
                      .replace(/[^a-z0-9]+/g, "_")
                      .replace(/^_+|_+$/g, "") || `field_${idx + 1}`,
                  label: String(f.label).trim(),
                  type: ["text", "number", "tel", "email", "select", "textarea", "checkbox"].includes(f.type)
                    ? f.type
                    : "text",
                  required: Boolean(f.required),
                  placeholder: f.placeholder ? String(f.placeholder).trim() : "",
                  options: Array.isArray(f.options)
                    ? f.options.map((o) => String(o).trim()).filter(Boolean)
                    : typeof f.options === "string"
                    ? f.options.split(",").map((o) => o.trim()).filter(Boolean)
                    : [],
                }))
            : [])
        : (existing.formFields || []),
    youtubeUrl: cleanYoutubeUrl,
    youtubeId: cleanYoutubeId,
  };

  saveDataToFile();

  res.json({
    success: true,
    message: "Educational event updated successfully!",
    data: eventsList[index],
  });
};

const deleteEvent = (req, res) => {
  const { id } = req.params;
  eventsList = eventsList.filter(ev => ev.id !== id);
  saveDataToFile();

  res.json({ success: true, message: "Event deleted successfully." });
};

// ==========================================
// FORM SUBMISSION CONTROLLERS
// ==========================================

const joinClub = (req, res) => {
  const {
    fullName,
    email,
    phone,
    roleType,
    department,
    collegeId,
    yearOfStudy,
    bloodGroup,
    emergencyContact,
    city,
    occupation,
    skills,
    availability,
    preferredDomain,
    heardFrom,
    message,
    status
  } = req.body;

  if (!fullName || !email || !phone) {
    return res.status(400).json({
      success: false,
      message: "Please provide Full Name, Email, and Phone number."
    });
  }

  const applicationId = "RCE-" + (roleType ? roleType.toUpperCase().slice(0, 3) : "VOL") + "-" + Math.floor(100000 + Math.random() * 900000);

  const applicationRecord = {
    id: applicationId,
    fullName: fullName.trim(),
    email: email.trim().toLowerCase(),
    phone: phone.trim(),
    roleType: roleType || "Volunteer",
    department: department || "General Citizen",
    collegeId: collegeId || "N/A",
    yearOfStudy: yearOfStudy || "N/A",
    bloodGroup: bloodGroup || "O+ Positive",
    emergencyContact: emergencyContact || "Not provided",
    city: city || "Sivakasi",
    occupation: occupation || "General Citizen",
    skills: skills || "Community Outreach",
    availability: availability || "Weekends",
    preferredDomain: preferredDomain || "General Volunteer",
    heardFrom: heardFrom ? String(heardFrom).trim() : "Not specified",
    message: message || "",
    status: status || "Approved",
    joinedAt: new Date().toISOString()
  };

  volunteerApplications.unshift(applicationRecord);
  saveDataToFile();

  res.status(201).json({
    success: true,
    message: "Welcome to RCE Family! Your application has been approved.",
    applicationId: applicationId,
    data: applicationRecord
  });
};

// In-App Live Project / Event Registration
const registerForProject = (req, res) => {
  const {
    registrationType,
    projectId,
    projectTitle,
    eventId,
    eventTitle,
    fullName,
    email,
    phone,
    ageCategory,
    gender,
    city,
    tshirtSize,
    emergencyContact,
    notes,
    membersCount,
    customResponses
  } = req.body;

  if (!fullName || !phone || !email) {
    return res.status(400).json({
      success: false,
      message: "Please provide Full Name, Phone number, and Email."
    });
  }

  const targetId = projectId || eventId || req.params.id || "general-event";
  const matchedProj = projectsList.find((p) => p.id === targetId);
  const matchedEvent = matchedProj ? null : eventsList.find((ev) => ev.id === targetId);
  const resolvedTitle = (projectTitle || eventTitle || matchedProj?.title || matchedEvent?.title || "RCE Live Event").trim();

  const parsedMembersCount = Math.max(1, Math.min(50, parseInt(membersCount, 10) || 1));

  const targetItem = matchedProj || matchedEvent;
  if (targetItem) {
    const totalSlots = Number(targetItem.slotsTotal) || 0;
    const currentBooked = Number(targetItem.slotsBooked) || 0;
    if (totalSlots > 0 && currentBooked + parsedMembersCount > totalSlots) {
      const remaining = Math.max(0, totalSlots - currentBooked);
      return res.status(400).json({
        success: false,
        message: remaining === 0
          ? "Sorry, registrations for this initiative are currently full."
          : `Only ${remaining} slot(s) remaining for this initiative.`
      });
    }
  }

  const cleanCustomResponses = {};
  if (customResponses && typeof customResponses === "object" && !Array.isArray(customResponses)) {
    Object.entries(customResponses).forEach(([k, v]) => {
      if (k && v !== undefined && v !== null && String(v).trim() !== "") {
        cleanCustomResponses[String(k)] = typeof v === "boolean" ? v : String(v).trim();
      }
    });
  }

  const registrationId = "RCE-REG-" + Math.floor(100000 + Math.random() * 900000);
  const record = {
    id: registrationId,
    registrationType: matchedProj ? "project" : (matchedEvent ? "event" : (registrationType || "project")),
    projectId: targetId,
    eventId: matchedEvent ? matchedEvent.id : (eventId || ""),
    projectTitle: resolvedTitle,
    fullName: String(fullName).trim(),
    email: String(email).trim().toLowerCase(),
    phone: String(phone).trim(),
    ageCategory: ageCategory ? String(ageCategory).trim() : "18–25",
    gender: gender ? String(gender).trim() : "Prefer not to say",
    city: city ? String(city).trim() : "Sivakasi",
    tshirtSize: tshirtSize ? String(tshirtSize).trim() : "Not Applicable",
    emergencyContact: emergencyContact ? String(emergencyContact).trim() : "",
    notes: notes ? String(notes).trim() : "",
    membersCount: parsedMembersCount,
    customResponses: cleanCustomResponses,
    status: "Confirmed",
    registeredAt: new Date().toISOString()
  };

  projectRegistrations.unshift(record);
  if (matchedProj) {
    matchedProj.slotsBooked = (Number(matchedProj.slotsBooked) || 0) + parsedMembersCount;
    matchedProj.volunteersEnrolled = (Number(matchedProj.volunteersEnrolled) || 0) + parsedMembersCount;
  } else if (matchedEvent) {
    matchedEvent.slotsBooked = (Number(matchedEvent.slotsBooked) || 0) + parsedMembersCount;
  }
  saveDataToFile();

  res.status(201).json({
    success: true,
    message: `Registration confirmed for ${resolvedTitle}!`,
    registrationId,
    data: record,
    slotsBooked: targetItem ? targetItem.slotsBooked : undefined
  });
};

const updateProjectRegistrationStatus = (req, res) => {
  const { id } = req.params;
  const { status } = req.body;
  const reg = projectRegistrations.find((r) => r.id === id);
  if (!reg) {
    return res.status(404).json({ success: false, message: "Registration not found" });
  }
  reg.status = status || reg.status;
  saveDataToFile();

  res.json({ success: true, message: `Registration status updated to ${reg.status}`, data: reg });
};

const deleteProjectRegistration = (req, res) => {
  const { id } = req.params;
  const index = projectRegistrations.findIndex((r) => r.id === id);
  if (index !== -1) {
    const removed = projectRegistrations[index];
    const decCount = Math.max(1, Number(removed.membersCount) || 1);
    const matchedProj = projectsList.find((p) => p.id === removed.projectId);
    if (matchedProj) {
      matchedProj.slotsBooked = Math.max(0, (Number(matchedProj.slotsBooked) || 0) - decCount);
      matchedProj.volunteersEnrolled = Math.max(0, (Number(matchedProj.volunteersEnrolled) || 0) - decCount);
    } else {
      const matchedEvent = eventsList.find((ev) => ev.id === (removed.eventId || removed.projectId));
      if (matchedEvent) {
        matchedEvent.slotsBooked = Math.max(0, (Number(matchedEvent.slotsBooked) || 0) - decCount);
      }
    }
    projectRegistrations.splice(index, 1);
    saveDataToFile();
  }
  res.json({ success: true, message: "Registration record deleted." });
};

const makeDonation = (req, res) => {
  const { donorName, email, phone, pan, amount, cause, paymentMethod, transactionId, city, heardFrom } = req.body;

  const donationAmount = Number(amount);
  if (!donationAmount || donationAmount < 50) {
    return res.status(400).json({
      success: false,
      message: "Please enter a valid donation amount (minimum ₹50)."
    });
  }

  const receiptNo = "RCE-REC-" + Date.now().toString().slice(-6) + Math.floor(100 + Math.random() * 900);
  const donationRecord = {
    receiptNo,
    donorName: donorName || "Noble Donor",
    email: email || "donor@community.org",
    phone: phone || "Not provided",
    pan: pan ? pan.toUpperCase() : "N/A",
    city: city || "",
    amount: donationAmount,
    cause: cause || "General Community Welfare",
    paymentMethod: paymentMethod || "UPI",
    transactionId: transactionId ? transactionId.trim() : "",
    heardFrom: heardFrom ? String(heardFrom).trim() : "Not specified",
    taxBenefit: "Official Charitable Contribution Receipt",
    timestamp: new Date().toISOString(),
    status: "Verified & Received"
  };

  donationRecords.unshift(donationRecord);

  // Update raised in related project if matched
  const project = projectsList.find(p => p.category.toLowerCase().includes((cause || "").toLowerCase()));
  if (project) {
    project.raised += donationAmount;
  }

  saveDataToFile();

  res.status(201).json({
    success: true,
    message: "Thank you for your generous contribution! Receipt generated.",
    receipt: donationRecord
  });
};

const submitContact = (req, res) => {
  const { name, email, subject, message } = req.body;

  if (!name || !email || !message) {
    return res.status(400).json({
      success: false,
      message: "Please fill in all required fields (Name, Email, Message)."
    });
  }

  const contactRecord = {
    id: "MSG-" + Date.now().toString().slice(-6),
    name: name.trim(),
    email: email.trim().toLowerCase(),
    subject: subject || "General Inquiry",
    message: message.trim(),
    receivedAt: new Date().toISOString()
  };

  contactMessages.unshift(contactRecord);
  saveDataToFile();

  res.json({
    success: true,
    message: "Thank you for reaching out! Our club volunteer will connect with you within 24 hours.",
    ticketId: contactRecord.id
  });
};

const subscribeNewsletter = (req, res) => {
  const { email } = req.body;
  if (!email || !email.includes("@")) {
    return res.status(400).json({ success: false, message: "Please provide a valid email address." });
  }

  newsletterSubscribers.add(email.trim().toLowerCase());
  saveDataToFile();

  res.json({
    success: true,
    message: "Successfully subscribed to RCE monthly impact dispatch & drive invites!"
  });
};

// ==========================================
// ADMIN DASHBOARD CONTROLLERS
// ==========================================

const getAdminData = (req, res) => {
  res.json({
    success: true,
    data: {
      stats: {
        ...currentStats,
        activeVolunteers: currentStats.activeVolunteers + volunteerApplications.length,
        recentDonationsCount: donationRecords.length,
      },
      adminUsername: adminCredentials.username || "admin",
      volunteerApplications,
      projectRegistrations,
      donationRecords,
      contactMessages,
      newsletterSubscribers: Array.from(newsletterSubscribers),
      projects: ensureMarathonFirst(projectsList),
      events: eventsList,
      stories: storiesList,
      leadershipPillars: leadershipPillarsList,
      activities: activitiesList,
      achievements: achievementsList,
      monthlyEvents: monthlyEventsList,
      gallery: galleryList,
      videos: videosList,
      siteContent: siteContent
    }
  });
};

const updateVolunteerStatus = (req, res) => {
  const { id } = req.params;
  const { status } = req.body;
  const volunteer = volunteerApplications.find(v => v.id === id);
  if (!volunteer) {
    return res.status(404).json({ success: false, message: "Volunteer not found" });
  }
  volunteer.status = status || volunteer.status;
  saveDataToFile();

  res.json({ success: true, message: `Volunteer status updated to ${volunteer.status}`, data: volunteer });
};

const deleteVolunteer = (req, res) => {
  const { id } = req.params;
  const index = volunteerApplications.findIndex(v => v.id === id);
  if (index !== -1) {
    volunteerApplications.splice(index, 1);
    saveDataToFile();
  }
  res.json({ success: true, message: "Volunteer record removed." });
};

const updateInquiryStatus = (req, res) => {
  const { id } = req.params;
  const { status } = req.body;
  const inquiry = contactMessages.find(m => m.id === id);
  if (!inquiry) {
    return res.status(404).json({ success: false, message: "Inquiry not found" });
  }
  inquiry.status = status || inquiry.status;
  saveDataToFile();

  res.json({ success: true, message: `Inquiry status updated to ${inquiry.status}`, data: inquiry });
};

const deleteInquiry = (req, res) => {
  const { id } = req.params;
  const index = contactMessages.findIndex(m => m.id === id);
  if (index !== -1) {
    contactMessages.splice(index, 1);
    saveDataToFile();
  }
  res.json({ success: true, message: "Inquiry record deleted." });
};

const deleteDonation = (req, res) => {
  const { receiptNo } = req.params;
  const index = donationRecords.findIndex(d => d.receiptNo === receiptNo);
  if (index !== -1) {
    donationRecords.splice(index, 1);
    saveDataToFile();
  }
  res.json({ success: true, message: "Donation record deleted." });
};

const adminLogin = (req, res) => {
  const { passcode, username } = req.body;
  const inputPasscode = (passcode || "").trim();
  const inputUsername = (username || "").trim();

  const currentUsername = (adminCredentials.username || "admin").trim().toLowerCase();
  const currentPasscode = (adminCredentials.passcode || "rce@admin").trim();

  const envPasscode = process.env.ADMIN_PASSCODE ? [process.env.ADMIN_PASSCODE.trim()] : [];
  const isDefaultPasscode = currentPasscode === "rce@admin";
  const validPasscodes = isDefaultPasscode
    ? [currentPasscode, ...envPasscode, "rce@admin", "admin123", "2026", "rce2026", "admin"]
    : [currentPasscode, ...envPasscode];

  const usernameMatches =
    !inputUsername ||
    inputUsername.toLowerCase() === currentUsername;

  if (validPasscodes.includes(inputPasscode) && usernameMatches) {
    return res.json({
      success: true,
      message: "Admin authenticated successfully",
      token: "rce-admin-token-" + Date.now(),
      adminUser: adminCredentials.username || "admin"
    });
  }
  return res.status(401).json({
    success: false,
    message: "Invalid Admin Username or Passcode. Please check your credentials."
  });
};

const updateAdminCredentials = (req, res) => {
  const { currentPasscode, newUsername, newPasscode } = req.body;

  if (!currentPasscode || !newUsername || !newPasscode) {
    return res.status(400).json({
      success: false,
      message: "Current password, new username, and new password are all required."
    });
  }

  const existingPass = (adminCredentials.passcode || "rce@admin").trim();
  const envPass = process.env.ADMIN_PASSCODE ? process.env.ADMIN_PASSCODE.trim() : "";
  const isDefault = existingPass === "rce@admin";
  const validCurrent = isDefault
    ? Array.from(new Set([existingPass, envPass, "rce@admin", "admin123", "2026", "rce2026"].filter(Boolean)))
    : Array.from(new Set([existingPass, envPass].filter(Boolean)));

  if (!validCurrent.includes(currentPasscode.trim())) {
    return res.status(401).json({
      success: false,
      message: "Current password is incorrect. Please verify and try again."
    });
  }

  const cleanUser = newUsername.trim();
  const cleanPass = newPasscode.trim();

  if (cleanUser.length < 3) {
    return res.status(400).json({
      success: false,
      message: "Username must be at least 3 characters."
    });
  }

  if (cleanPass.length < 4) {
    return res.status(400).json({
      success: false,
      message: "Password must be at least 4 characters."
    });
  }

  adminCredentials = {
    username: cleanUser,
    passcode: cleanPass
  };

  saveDataToFile();

  res.json({
    success: true,
    message: "Admin username and password updated successfully! Please use these credentials next time you sign in.",
    data: {
      username: cleanUser
    }
  });
};

const getBootstrapData = (req, res) => {
  res.json({
    success: true,
    data: {
      siteContent,
      stats: {
        ...currentStats,
        activeVolunteers: currentStats.activeVolunteers + volunteerApplications.length,
        recentDonationsCount: donationRecords.length,
      },
      projects: ensureMarathonFirst(projectsList),
      events: eventsList,
      stories: storiesList,
      pillars: leadershipPillarsList,
      activities: activitiesList,
      achievements: achievementsList,
      monthlyEvents: monthlyEventsList,
      gallery: galleryList,
      videos: videosList,
    },
  });
};

module.exports = {
  getBootstrapData,
  getSiteContent,
  updateSiteContent,
  getGallery,
  createGalleryItem,
  updateGalleryItem,
  deleteGalleryItem,
  getVideos,
  createVideo,
  updateVideo,
  deleteVideo,
  getStats,
  getProjects,
  getEvents,
  getStories,
  createStory,
  updateStory,
  deleteStory,
  getPillars,
  createPillar,
  updatePillar,
  deletePillar,
  getActivities,
  createActivity,
  updateActivity,
  deleteActivity,
  getAchievements,
  createAchievement,
  updateAchievement,
  deleteAchievement,
  getMonthlyEvents,
  createMonthlyEvent,
  updateMonthlyEvent,
  deleteMonthlyEvent,
  joinClub,
  registerForProject,
  updateProjectRegistrationStatus,
  deleteProjectRegistration,
  makeDonation,
  submitContact,
  subscribeNewsletter,
  getAdminData,
  createEvent,
  updateEvent,
  deleteEvent,
  createProject,
  updateProject,
  deleteProject,
  updateStats,
  updateVolunteerStatus,
  deleteVolunteer,
  updateInquiryStatus,
  deleteInquiry,
  deleteDonation,
  adminLogin,
  updateAdminCredentials,
  syncWithDatabase
};
