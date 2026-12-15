// API service connecting to backend on port 5024 (or relative path in production)

// In both dev & prod, use relative URL ("") so all requests go through the same port via Vite proxy or Express static
const API_BASE = import.meta.env.VITE_API_BASE_URL || import.meta.env.VITE_API_URL || '';

export interface ClubStats {
  livesImpacted: number;
  activeVolunteers: number;
  projectsCompleted: number;
  treesPlanted: number;
  mealsServed: number;
  medicalCamps: number;
  citiesCovered: number;
  satisfactionRate: number;
  recentDonationsCount?: number;
}

export type ProjectActionType = 'donate' | 'register';

export interface ProjectItem {
  id: string;
  title: string;
  category: string;
  tagline: string;
  description: string;
  actionType?: ProjectActionType;
  goal: number;
  raised: number;
  volunteersEnrolled: number;
  beneficiaries: string;
  badge: string;
  featured: boolean;
  formUrl?: string;
  registrationEnabled?: boolean;
  allowGroupCount?: boolean;
  slotsTotal?: number;
  slotsBooked?: number;
  formFields?: EventFormField[];
  image: string;
  highlights: string[];
}

export const getProjectActionType = (project?: Partial<ProjectItem> | null): ProjectActionType => {
  if (project?.actionType === 'register' || project?.actionType === 'donate') {
    return project.actionType;
  }
  return project?.formUrl && project.formUrl.trim() ? 'register' : 'donate';
};


export const isMarathonProject = (p: Partial<ProjectItem> | null | undefined): boolean => {
  if (!p) return false;
  return (
    p.id === 'proj-white-marathon-2026' ||
    /marathon/i.test(p.title || '') ||
    /marathon/i.test(p.category || '')
  );
};

export const sortProjectsMarathonFirst = (list: ProjectItem[] = []): ProjectItem[] => {
  if (!Array.isArray(list)) return [];
  const marathons = list.filter(isMarathonProject);
  const others = list.filter((p) => !isMarathonProject(p));
  return [...marathons, ...others];
};

export type EventFormFieldType = 'text' | 'number' | 'tel' | 'email' | 'select' | 'textarea' | 'checkbox';

export interface EventFormField {
  id: string;
  key: string;
  label: string;
  type: EventFormFieldType;
  required?: boolean;
  placeholder?: string;
  options?: string[];
}

export interface ClubEvent {
  id: string;
  title: string;
  date: string;
  time?: string;
  location: string;
  category: string;
  status: string;
  studentsImpacted?: string;
  beneficiaries?: string;
  image?: string;
  images?: string[];
  description: string;
  highlights?: string[];
  leader?: string;
  chiefGuest?: string;
  slotsTotal?: number;
  slotsBooked?: number;
  formUrl?: string;
  registrationUrl?: string;
  registrationEnabled?: boolean;
  allowGroupCount?: boolean;
  formFields?: EventFormField[];
  youtubeUrl?: string;
  youtubeId?: string;
}

export const getEventImages = (event: Partial<ClubEvent> | null | undefined): string[] => {
  if (!event) return [];
  if (event.image && typeof event.image === 'string' && event.image.trim()) {
    return [event.image.trim()];
  }
  if (Array.isArray(event.images) && event.images.length > 0) {
    const valid = event.images.filter((img) => Boolean(img && typeof img === 'string' && img.trim()));
    if (valid.length > 0) return [valid[0].trim()];
  }
  return [];
};

export type StoryCategory = 'member' | 'guest';

export interface LeadershipPillar {
  id: string;
  name: string;
  position: string;
  wing?: string;
  photo: string;
  shortWork: string;
  location?: string;
  since?: string;
  featured?: boolean;
}


export interface StoryItem {
  id: string;
  category?: StoryCategory;
  name: string;
  role: string;
  location: string;
  quote: string;
  avatar: string;
  impactTag: string;
}

export const getStoryCategory = (story?: Partial<StoryItem> | null): StoryCategory => {
  if (story?.category === 'member' || story?.category === 'guest') {
    return story.category;
  }
  const combined = `${story?.role || ''} ${story?.impactTag || ''}`.toLowerCase();
  if (
    combined.includes('volunteer') ||
    combined.includes('member') ||
    combined.includes('coordinator') ||
    combined.includes('mentor')
  ) {
    return 'member';
  }
  return 'guest';
};

export const getSafeImageUrl = (
  url?: string,
  fallback = 'https://images.unsplash.com/photo-1497633762265-9d179a990aa6?auto=format&fit=crop&w=800&q=80'
): string => {
  if (!url || typeof url !== 'string') return fallback;
  const trimmed = url.trim();
  if (!trimmed) return fallback;
  if (
    trimmed.startsWith('file:') ||
    trimmed.startsWith('C:') ||
    trimmed.startsWith('c:') ||
    trimmed.includes(':\\') ||
    trimmed.includes('Users\\') ||
    trimmed.includes('Users/')
  ) {
    return fallback;
  }
  // Automatically resolve local backend upload paths to the backend URL
  if (trimmed.startsWith("/api/uploads") || trimmed.startsWith("/uploads")) {
    if (API_BASE && API_BASE.startsWith("http")) {
      const base = API_BASE.replace(/\/+$/, "");
      const pathPart = trimmed.startsWith("/") ? trimmed : "/" + trimmed;
      return base + pathPart;
    }
  }
  // In local Vite dev mode, load Cloudinary images via same-origin Vite proxy
  // so Edge Tracking Prevention does not log third-party storage warnings.
  if (import.meta.env.DEV) {
    if (trimmed.startsWith("https://res.cloudinary.com/")) {
      return "/cdn-cloudinary/" + trimmed.slice("https://res.cloudinary.com/".length);
    }
    if (trimmed.startsWith("http://res.cloudinary.com/")) {
      return "/cdn-cloudinary/" + trimmed.slice("http://res.cloudinary.com/".length);
    }
  }
  return trimmed;
};

export interface GalleryItem {
  id: string;
  title: string;
  category: string;
  image: string;
  location: string;
  year: string;
}

export interface VideoItem {
  id: string;
  title: string;
  youtubeUrl: string;
  youtubeId: string;
  category?: string;
  description?: string;
  duration?: string;
  location?: string;
  featured?: boolean;
  createdAt?: string;
}

export const extractYouTubeId = (url = ''): string => {
  if (!url) return '';
  const clean = url.trim();
  const match = clean.match(/(?:youtu\.be\/|youtube\.com\/(?:embed\/|v\/|watch\?v=|shorts\/|watch\?.+&v=))([\w-]{11})/);
  if (match && match[1]) return match[1];
  if (/^[\w-]{11}$/.test(clean)) return clean;
  return clean;
};

export const getYouTubeThumbnail = (videoId: string): string => {
  if (!videoId) return '';
  return `https://img.youtube.com/vi/${videoId}/hqdefault.jpg`;
};

export const getYouTubeEmbedUrl = (videoId: string, autoplay = false): string => {
  if (!videoId) return '';
  return `https://www.youtube-nocookie.com/embed/${videoId}?autoplay=${autoplay ? 1 : 0}&rel=0&modestbranding=1`;
};



export interface PillarItem {
  id: string;
  title: string;
  description: string;
}

export interface BrandContent {
  name: string;
  subtitle: string;
  mission: string;
  trustReg: string;
  taxExemption80G: string;
  reg12A: string;
  pan: string;
}

export interface HeroContent {
  tag: string;
  titlePrefix: string;
  titleGradient: string;
  titleSuffix: string;
  description: string;
  primaryCta: string;
  secondaryCta: string;
  tertiaryCta: string;
  trustBadge1: string;
  trustBadge2: string;
  trustBadge3: string;
  imageUrl: string;
  vipGuestPhotos?: string[];
  badgeTagline: string;
  statTreesLabel?: string;
  statLivesLabel?: string;
}

export interface AboutContent {
  tag: string;
  title: string;
  titleGradient: string;
  subtitle: string;
  storyHeading: string;
  storyParagraph1: string;
  storyParagraph2: string;
  checklist1: string;
  checklist2: string;
  checklist3: string;
  yearsExperience: string;
  yearsExperienceLabel?: string;
  drivesExperience: string;
  imageUrl: string;
  pillarsTitle?: string;
  pillars: PillarItem[];
}

export interface ContactContent {
  tag?: string;
  title?: string;
  titleGradient?: string;
  subtitle?: string;
  officeAddress: string;
  phone: string;
  email: string;
  hours: string;
  emergencyHotline: string;
}

export interface SiteContent {
  brand: BrandContent;
  hero: HeroContent;
  about: AboutContent;
  contact: ContactContent;
}

export interface JoinPayload {
  fullName: string;
  email: string;
  phone: string;
  roleType: string;
  department?: string;
  collegeId?: string;
  yearOfStudy?: string;
  bloodGroup?: string;
  emergencyContact?: string;
  city: string;
  occupation: string;
  skills: string;
  availability: string;
  preferredDomain?: string;
  heardFrom?: string;
  message?: string;
  status?: string;
}

export interface VolunteerApplicationRecord extends JoinPayload {
  id: string;
  status: string;
  joinedAt: string;
}

export interface DonatePayload {
  donorName: string;
  email: string;
  phone: string;
  pan?: string;
  city?: string;
  amount: number;
  cause: string;
  paymentMethod: string;
  transactionId?: string;
  heardFrom?: string;
}

export interface DonationRecord {
  receiptNo: string;
  donorName: string;
  email: string;
  phone: string;
  pan: string;
  city?: string;
  amount: number;
  cause: string;
  paymentMethod: string;
  transactionId?: string;
  heardFrom?: string;
  taxBenefit: string;
  timestamp: string;
  status: string;
}

export interface ContactPayload {
  name: string;
  email: string;
  phone?: string;
  subject: string;
  category?: string;
  priority?: string;
  message: string;
}

export interface ContactMessageRecord extends ContactPayload {
  id: string;
  status: string;
  receivedAt?: string;
  date?: string;
}

export interface AchievementItem {
  id: string;
  title: string;
  category: string;
  year: string;
  awardedBy: string;
  impactStat?: string;
  description: string;
  photo: string;
  featured?: boolean;
}


export type ActivityPeriod = 'Morning' | 'Afternoon' | 'Evening' | 'Weekend';

export interface ActivityItem {
  id: string;
  title: string;
  timeSlot: string;
  period: ActivityPeriod | string;
  schedule: string;
  category: string;
  location: string;
  coordinator: string;
  description: string;
  image?: string;
  status: string;
}


export interface MonthlyEventItem {
  id: string;
  month: string;
  title: string;
  schedule: string;
  category: string;
  location: string;
  chiefGuest?: string;
  leader?: string;
  description: string;
  image: string;
  status?: string;
}


export interface ProjectRegistrationRecord {
  id: string;
  registrationType?: 'project' | 'event' | string;
  projectId: string;
  eventId?: string;
  projectTitle: string;
  fullName: string;
  email: string;
  phone: string;
  ageCategory?: string;
  gender?: string;
  city?: string;
  tshirtSize?: string;
  emergencyContact?: string;
  notes?: string;
  membersCount?: number;
  customResponses?: Record<string, string | boolean>;
  status: string;
  registeredAt: string;
}

export interface AdminData {
  stats: ClubStats;
  adminUsername?: string;
  volunteerApplications: VolunteerApplicationRecord[];
  projectRegistrations?: ProjectRegistrationRecord[];
  donationRecords: DonationRecord[];
  contactMessages: ContactMessageRecord[];
  newsletterSubscribers: string[];
  projects: ProjectItem[];
  events: ClubEvent[];
  stories?: StoryItem[];
  leadershipPillars?: LeadershipPillar[];
  activities?: ActivityItem[];
  achievements?: AchievementItem[];
  monthlyEvents?: MonthlyEventItem[];
  gallery?: GalleryItem[];
  videos?: VideoItem[];
  siteContent?: SiteContent;
}

// Fallback Default Site Content (used when offline)
export const DEFAULT_SITE_CONTENT: SiteContent = {
  brand: {
    name: 'RCE',
    subtitle: 'RIGHT CLUB FOR EDUCATION',
    mission: 'Empowering students, schools, and communities through accessible education, mentorship, and youth-led social initiatives.',
    trustReg: 'TN/CH/2021/84920',
    taxExemption80G: '',
    reg12A: '',
    pan: 'AAATR8492G',
  },
  hero: {
    tag: 'Right Club for Education',
    titlePrefix: 'Empowering Youth Through ',
    titleGradient: 'Education & Service',
    titleSuffix: '',
    description: 'Uniting passionate students, educators, and volunteers to widen access to quality learning, school support, and grassroots impact.',
    primaryCta: 'Join As Volunteer',
    secondaryCta: 'Support A Cause',
    tertiaryCta: 'Active Drives',
    trustBadge1: '100% Transparent Impact',
    trustBadge2: 'Govt. Registered NGO',
    trustBadge3: '100% Volunteer Driven',
    imageUrl: '/hero-banner.jpeg',
    vipGuestPhotos: [],
    badgeTagline: '✨ Right Club for Education',
    statTreesLabel: 'Saplings Planted',
    statLivesLabel: 'Lives Impacted',
  },
  about: {
    tag: 'About RCE',
    title: 'Empowering Youth Through ',
    titleGradient: 'Education & Service',
    subtitle: 'Right Club for Education unites passionate students, teachers, and volunteers to widen learning opportunities across communities.',
    storyHeading: 'From a Campus Initiative to a Statewide Educational Movement',
    storyParagraph1: 'RCE began with dedicated students committed to ensuring every child has textbooks, evening coaching, and a supportive learning environment.',
    storyParagraph2: 'Today, we connect volunteers, educators, and communities across chapters to run coaching hubs, school kit drives, and awareness campaigns.',
    checklist1: '100% of public contributions support direct on-ground drives',
    checklist2: 'Transparent community reporting across every initiative',
    checklist3: 'Active youth & educator volunteers across chapters',
    yearsExperience: '5+',
    yearsExperienceLabel: 'Years of Active Service',
    drivesExperience: '180+ Successful Drives',
    imageUrl: 'https://images.unsplash.com/photo-1593113598332-cd288d649433?auto=format&fit=crop&w=800&q=80',
    pillarsTitle: 'Our 4 Core Pillars of Service',
    pillars: [
      {
        id: 'pillar-1',
        title: 'Vidhya (Education)',
        description: 'Bridging the educational divide by supporting government schools, setting up smart digital labs, and conducting free weekend tutoring.',
      },
      {
        id: 'pillar-2',
        title: 'Prakriti (Environment)',
        description: 'Championing high-density Miyawaki urban forests, lake restoration, rainwater harvesting drives, and single-use plastic eradication.',
      },
      {
        id: 'pillar-3',
        title: 'Arogya (Healthcare)',
        description: 'Zero-cost screening camps for eyes, cardiac health, diabetes, and maintaining an emergency volunteer blood donation grid.',
      },
      {
        id: 'pillar-4',
        title: 'Seva (Relief & Nutrition)',
        description: 'Immediate flood and disaster relief packages, weekend nutritious meal distributions to attendants outside public hospitals.',
      },
    ],
  },
  contact: {
    tag: 'Connect With Us',
    title: 'Have Questions or a ',
    titleGradient: 'Cause to Champion?',
    subtitle: 'Every great initiative begins with a conversation. Let us know how we can collaborate.',
    officeAddress: 'RCE Youth Movement Hub, 42 Community Avenue, Anna Nagar, Chennai, Tamil Nadu - 600040',
    phone: '',
    email: 'contact@rceclub.org / volunteer@rceclub.org',
    hours: 'Monday - Saturday: 9:00 AM - 7:00 PM\nSunday: On-Ground Field Drives',
    emergencyHotline: '',
  },
};

// ==========================================
// PUBLIC API CALLS
// ==========================================

export const fetchSiteContent = async (): Promise<SiteContent> => {
  try {
    const res = await fetch(`${API_BASE}/api/content`);
    if (!res.ok) throw new Error('Failed to fetch site content');
    const json = await res.json();
    return json.data;
  } catch (error) {
    console.warn('Backend unavailable, using default site content:', error);
    return DEFAULT_SITE_CONTENT;
  }
};

export const updateSiteContentApi = async (payload: Partial<SiteContent>) => {
  const res = await fetch(`${API_BASE}/api/content`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.message || 'Failed to update site content');
  return data;
};

export const fetchGallery = async (): Promise<GalleryItem[]> => {
  try {
    const res = await fetch(`${API_BASE}/api/gallery`);
    if (!res.ok) throw new Error('Failed to fetch gallery');
    const json = await res.json();
    return json.data;
  } catch (error) {
    console.warn('Backend unavailable, using mock gallery:', error);
    return [];
  }
};

export const createGalleryItemApi = async (payload: Partial<GalleryItem>) => {
  const res = await fetch(`${API_BASE}/api/gallery`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.message || 'Failed to add gallery photo');
  return data;
};

export const updateGalleryItemApi = async (id: string, payload: Partial<GalleryItem>) => {
  const res = await fetch(`${API_BASE}/api/gallery/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.message || 'Failed to update photo');
  return data;
};

export const deleteGalleryItemApi = async (id: string) => {
  const res = await fetch(`${API_BASE}/api/gallery/${id}`, {
    method: 'DELETE',
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.message || 'Failed to delete photo');
  return data;
};

export const fetchClubStats = async (): Promise<ClubStats> => {
  try {
    const res = await fetch(`${API_BASE}/api/stats`);
    if (!res.ok) throw new Error('Failed to fetch stats');
    const json = await res.json();
    return json.data;
  } catch (error) {
    console.warn('Backend unavailable for stats:', error);
    return {
      livesImpacted: 0,
      activeVolunteers: 0,
      projectsCompleted: 0,
      treesPlanted: 0,
      mealsServed: 0,
      medicalCamps: 0,
      citiesCovered: 0,
      satisfactionRate: 0,
    };
  }
};

export const fetchClubProjects = async (category = 'All'): Promise<ProjectItem[]> => {
  try {
    const url = category === 'All' ? `${API_BASE}/api/projects` : `${API_BASE}/api/projects?category=${encodeURIComponent(category)}`;
    const res = await fetch(url);
    if (!res.ok) throw new Error('Failed to fetch projects');
    const json = await res.json();
    const list: ProjectItem[] = Array.isArray(json.data) ? json.data : [];
    if (category === 'All') {
      return sortProjectsMarathonFirst(list);
    }
    return list;
  } catch (error) {
    console.warn('Backend unavailable for projects:', error);
    return [];
  }
};

export const fetchClubEvents = async (): Promise<ClubEvent[]> => {
  try {
    const res = await fetch(`${API_BASE}/api/events`);
    if (!res.ok) throw new Error('Failed to fetch events');
    const json = await res.json();
    return Array.isArray(json.data) ? json.data : [];
  } catch (error) {
    console.warn('Backend unavailable for events:', error);
    return [];
  }
};

export const fetchClubStories = async (): Promise<StoryItem[]> => {
  try {
    const res = await fetch(`${API_BASE}/api/stories`);
    if (!res.ok) throw new Error('Failed to fetch stories');
    const json = await res.json();
    return json.data;
  } catch (error) {
    console.warn('Backend unavailable, using mock stories:', error);
    return [];
  }
};

export const createClubStoryApi = async (payload: Partial<StoryItem>) => {
  const res = await fetch(`${API_BASE}/api/stories`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.message || 'Failed to create story');
  return data;
};

export const updateClubStoryApi = async (id: string, payload: Partial<StoryItem>) => {
  const res = await fetch(`${API_BASE}/api/stories/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.message || 'Failed to update story');
  return data;
};

export const deleteClubStoryApi = async (id: string) => {
  const res = await fetch(`${API_BASE}/api/stories/${id}`, {
    method: 'DELETE',
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.message || 'Failed to delete story');
  return data;
};

// ==========================================
// LEADERSHIP PILLARS API CALLS
// ==========================================

export const fetchClubPillars = async (): Promise<LeadershipPillar[]> => {
  try {
    const res = await fetch(`${API_BASE}/api/pillars`);
    if (!res.ok) throw new Error('Failed to fetch leadership pillars');
    const json = await res.json();
    return Array.isArray(json.data) ? json.data : [];
  } catch (error) {
    console.warn('Backend unavailable for leadership pillars:', error);
    return [];
  }
};

export const createClubPillarApi = async (payload: Partial<LeadershipPillar>) => {
  const res = await fetch(`${API_BASE}/api/pillars`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.message || 'Failed to add leadership pillar');
  return data;
};

export const updateClubPillarApi = async (id: string, payload: Partial<LeadershipPillar>) => {
  const res = await fetch(`${API_BASE}/api/pillars/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.message || 'Failed to update leadership pillar');
  return data;
};

export const deleteClubPillarApi = async (id: string) => {
  const res = await fetch(`${API_BASE}/api/pillars/${id}`, {
    method: 'DELETE',
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.message || 'Failed to delete leadership pillar');
  return data;
};

// ==========================================
// DAILY ACTIVITY / ROUTINE API CALLS
// ==========================================

export const fetchClubActivities = async (): Promise<ActivityItem[]> => {
  try {
    const res = await fetch(`${API_BASE}/api/activities`);
    if (!res.ok) throw new Error('Failed to fetch daily activities');
    const json = await res.json();
    return Array.isArray(json.data) ? json.data : [];
  } catch (error) {
    console.warn('Backend unavailable for daily activities:', error);
    return [];
  }
};

export const createClubActivityApi = async (payload: Partial<ActivityItem>) => {
  const res = await fetch(`${API_BASE}/api/activities`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.message || 'Failed to add activity routine');
  return data;
};

export const updateClubActivityApi = async (id: string, payload: Partial<ActivityItem>) => {
  const res = await fetch(`${API_BASE}/api/activities/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.message || 'Failed to update activity routine');
  return data;
};

export const deleteClubActivityApi = async (id: string) => {
  const res = await fetch(`${API_BASE}/api/activities/${id}`, {
    method: 'DELETE',
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.message || 'Failed to delete activity routine');
  return data;
};

// ==========================================
// RCE ACHIEVEMENTS & HONORS API CALLS
// ==========================================

export const fetchClubAchievements = async (): Promise<AchievementItem[]> => {
  try {
    const res = await fetch(`${API_BASE}/api/achievements`);
    if (!res.ok) throw new Error('Failed to fetch achievements');
    const json = await res.json();
    return Array.isArray(json.data) ? json.data : [];
  } catch (error) {
    console.warn('Backend unavailable for achievements:', error);
    return [];
  }
};

export const createClubAchievementApi = async (payload: Partial<AchievementItem>) => {
  const res = await fetch(`${API_BASE}/api/achievements`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.message || 'Failed to create achievement');
  return data;
};

export const updateClubAchievementApi = async (id: string, payload: Partial<AchievementItem>) => {
  const res = await fetch(`${API_BASE}/api/achievements/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.message || 'Failed to update achievement');
  return data;
};

export const deleteClubAchievementApi = async (id: string) => {
  const res = await fetch(`${API_BASE}/api/achievements/${id}`, {
    method: 'DELETE',
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.message || 'Failed to delete achievement');
  return data;
};

// ==========================================
// MONTHLY CONSTANT EVENTS CAROUSEL API CALLS
// ==========================================

export const fetchMonthlyEvents = async (): Promise<MonthlyEventItem[]> => {
  try {
    const res = await fetch(`${API_BASE}/api/monthly-events`);
    if (!res.ok) throw new Error('Failed to fetch monthly events');
    const json = await res.json();
    return Array.isArray(json.data) ? json.data : [];
  } catch (error) {
    console.warn('Backend unavailable for monthly events:', error);
    return [];
  }
};

export const createMonthlyEventApi = async (payload: Partial<MonthlyEventItem>) => {
  const res = await fetch(`${API_BASE}/api/monthly-events`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.message || 'Failed to add monthly carousel event');
  return data;
};

export const updateMonthlyEventApi = async (id: string, payload: Partial<MonthlyEventItem>) => {
  const res = await fetch(`${API_BASE}/api/monthly-events/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.message || 'Failed to update monthly carousel event');
  return data;
};

export const deleteMonthlyEventApi = async (id: string) => {
  const res = await fetch(`${API_BASE}/api/monthly-events/${id}`, {
    method: 'DELETE',
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.message || 'Failed to delete monthly carousel event');
  return data;
};

// ==========================================
// YOUTUBE VIDEOS API CALLS
// ==========================================

export const fetchClubVideos = async (): Promise<VideoItem[]> => {
  try {
    const res = await fetch(`${API_BASE}/api/videos`);
    if (!res.ok) throw new Error('Failed to fetch videos');
    const json = await res.json();
    return Array.isArray(json.data) ? json.data : [];
  } catch (error) {
    console.warn('Backend unavailable for videos:', error);
    return [];
  }
};

export const createClubVideoApi = async (payload: Partial<VideoItem>) => {
  let createdVideo: VideoItem | null = null;
  try {
    const res = await fetch(`${API_BASE}/api/videos`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    if (res.ok) {
      const data = await res.json();
      createdVideo = data.data;
    }
  } catch (e) {
    console.warn('Backend offline, saving video to local state:', e);
  }

  const cleanId = payload.youtubeId || extractYouTubeId(payload.youtubeUrl || '');
  if (!createdVideo) {
    createdVideo = {
      id: `vid-${Date.now()}`,
      title: payload.title || 'Community Service Highlight',
      youtubeUrl: payload.youtubeUrl || `https://www.youtube.com/watch?v=${cleanId}`,
      youtubeId: cleanId,
      category: payload.category || 'General',
      description: payload.description || '',
      duration: payload.duration || '04:00',
      location: payload.location || 'Chennai',
      featured: Boolean(payload.featured),
      createdAt: new Date().toISOString(),
    };
  }

  const current = await fetchClubVideos();
  const updated = [createdVideo, ...current.filter((v) => v.id !== createdVideo?.id)];
  localStorage.setItem('rce_club_videos', JSON.stringify(updated));
  return { success: true, data: createdVideo };
};

export const updateClubVideoApi = async (id: string, payload: Partial<VideoItem>) => {
  let updatedVideo: VideoItem | null = null;
  try {
    const res = await fetch(`${API_BASE}/api/videos/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    if (res.ok) {
      const data = await res.json();
      updatedVideo = data.data;
    }
  } catch (e) {
    console.warn('Backend offline, updating video in local state:', e);
  }

  const current = await fetchClubVideos();
  const cleanId = payload.youtubeId || (payload.youtubeUrl ? extractYouTubeId(payload.youtubeUrl) : undefined);
  const updated = current.map((v) => {
    if (v.id === id) {
      const merged = { ...v, ...payload, ...(cleanId ? { youtubeId: cleanId } : {}) };
      if (!updatedVideo) updatedVideo = merged;
      return merged;
    }
    return v;
  });
  localStorage.setItem('rce_club_videos', JSON.stringify(updated));
  return { success: true, data: updatedVideo };
};

export const deleteClubVideoApi = async (id: string) => {
  try {
    const res = await fetch(`${API_BASE}/api/videos/${id}`, {
      method: 'DELETE',
    });
    if (res.ok) {
      // deleted on backend
    }
  } catch (e) {
    console.warn('Backend offline, removing from local state:', e);
  }

  const current = await fetchClubVideos();
  const updated = current.filter((v) => v.id !== id);
  localStorage.setItem('rce_club_videos', JSON.stringify(updated));
  return { success: true };
};

export const submitJoinApplication = async (payload: JoinPayload) => {
  const res = await fetch(`${API_BASE}/api/join`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.message || 'Submission failed');
  return data;
};

export const submitDonation = async (payload: DonatePayload) => {
  const res = await fetch(`${API_BASE}/api/donate`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.message || 'Donation submission failed');
  return data;
};

export const submitContactForm = async (payload: ContactPayload) => {
  const res = await fetch(`${API_BASE}/api/contact`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.message || 'Message failed to send');
  return data;
};

export const submitNewsletter = async (email: string) => {
  const res = await fetch(`${API_BASE}/api/newsletter`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email }),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.message || 'Subscription failed');
  return data;
};

export interface ProjectRegistrationPayload {
  registrationType?: 'project' | 'event';
  projectId: string;
  eventId?: string;
  eventTitle?: string;
  projectTitle: string;
  fullName: string;
  email: string;
  phone: string;
  ageCategory?: string;
  gender?: string;
  city?: string;
  tshirtSize?: string;
  emergencyContact?: string;
  notes?: string;
  membersCount?: number;
  customResponses?: Record<string, string | boolean>;
}

export const submitProjectRegistration = async (payload: ProjectRegistrationPayload) => {
  const res = await fetch(`${API_BASE}/api/registrations`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.message || 'Registration failed');
  return data;
};

export const updateProjectRegistrationStatusApi = async (id: string, status: string) => {
  const res = await fetch(`${API_BASE}/api/admin/registrations/${id}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ status }),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.message || 'Failed to update registration status');
  return data;
};

export const deleteProjectRegistrationApi = async (id: string) => {
  const res = await fetch(`${API_BASE}/api/admin/registrations/${id}`, {
    method: 'DELETE',
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.message || 'Failed to delete registration');
  return data;
};

export const checkBackendHealth = async () => {
  try {
    const res = await fetch(`${API_BASE}/api/health`);
    return res.ok;
  } catch {
    return false;
  }
};

// ==========================================
// FILE / IMAGE UPLOAD API CALL
// ==========================================

export const uploadImageApi = async (file: File): Promise<string> => {
  // 1. Try uploading via FormData (multipart/form-data)
  try {
    const formData = new FormData();
    formData.append('file', file);
    const res = await fetch(`${API_BASE}/api/upload`, {
      method: 'POST',
      body: formData,
    });
    if (res.ok) {
      const data = await res.json();
      const url = data.url || data.data?.url;
      if (url) return url;
    }
  } catch (err) {
    console.warn('FormData upload failed, trying base64 fallback:', err);
  }

  // 2. Fallback: Read as Base64 and send JSON, or return Data URL directly
  return new Promise((resolve) => {
    const reader = new FileReader();
    reader.onload = async () => {
      const base64 = reader.result as string;
      try {
        const res = await fetch(`${API_BASE}/api/upload`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ image: base64, filename: file.name }),
        });
        if (res.ok) {
          const data = await res.json();
          const url = data.url || data.data?.url;
          if (url) return resolve(url);
        }
      } catch (e) {
        console.warn('Backend upload offline, using client-side data URL:', e);
      }
      // Safety fallback: return Base64 data URL
      resolve(base64);
    };
    reader.onerror = () => {
      resolve('');
    };
    reader.readAsDataURL(file);
  });
};

// ==========================================
// ADMIN DASHBOARD API CALLS
// ==========================================

export const fetchAdminData = async (): Promise<AdminData> => {
  const res = await fetch(`${API_BASE}/api/admin/submissions`);
  if (!res.ok) throw new Error('Failed to fetch admin submissions data');
  const json = await res.json();
  return json.data;
};

export const createClubEvent = async (payload: Partial<ClubEvent>) => {
  const res = await fetch(`${API_BASE}/api/events`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.message || 'Failed to create event');
  return data;
};

export const updateClubEvent = async (id: string, payload: Partial<ClubEvent>) => {
  const res = await fetch(`${API_BASE}/api/events/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.message || 'Failed to update event');
  return data;
};

export const deleteClubEvent = async (id: string) => {
  const res = await fetch(`${API_BASE}/api/events/${id}`, {
    method: 'DELETE',
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.message || 'Failed to delete event');
  return data;
};

export const createClubProject = async (payload: Partial<ProjectItem>) => {
  const res = await fetch(`${API_BASE}/api/projects`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.message || 'Failed to create project');
  return data;
};

export const updateClubProject = async (id: string, payload: Partial<ProjectItem>) => {
  const res = await fetch(`${API_BASE}/api/projects/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.message || 'Failed to update project');
  return data;
};

export const deleteClubProject = async (id: string) => {
  const res = await fetch(`${API_BASE}/api/projects/${id}`, {
    method: 'DELETE',
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.message || 'Failed to delete project');
  return data;
};

export const updateClubStats = async (payload: Partial<ClubStats>) => {
  const res = await fetch(`${API_BASE}/api/stats/update`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.message || 'Failed to update stats');
  return data;
};

export const updateVolunteerStatusApi = async (id: string, status: string) => {
  const res = await fetch(`${API_BASE}/api/admin/volunteers/${id}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ status }),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.message || 'Failed to update volunteer status');
  return data;
};

export const deleteVolunteerApi = async (id: string) => {
  const res = await fetch(`${API_BASE}/api/admin/volunteers/${id}`, {
    method: 'DELETE',
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.message || 'Failed to delete volunteer');
  return data;
};

export const updateInquiryStatusApi = async (id: string, status: string) => {
  const res = await fetch(`${API_BASE}/api/admin/inquiries/${id}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ status }),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.message || 'Failed to update inquiry status');
  return data;
};

export const deleteInquiryApi = async (id: string) => {
  const res = await fetch(`${API_BASE}/api/admin/inquiries/${id}`, {
    method: 'DELETE',
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.message || 'Failed to delete inquiry');
  return data;
};

export const deleteDonationApi = async (receiptNo: string) => {
  const res = await fetch(`${API_BASE}/api/admin/donations/${receiptNo}`, {
    method: 'DELETE',
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.message || 'Failed to delete donation');
  return data;
};

export const adminLoginApi = async (passcode: string, username = 'RCE Admin') => {
  const res = await fetch(`${API_BASE}/api/admin/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ passcode, username }),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.message || 'Authentication failed');
  return data;
};


export const updateAdminCredentialsApi = async (payload: { currentPasscode: string; newUsername: string; newPasscode: string; }) => {
  const res = await fetch(`${API_BASE}/api/admin/credentials`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.message || 'Failed to update admin credentials');
  return data;
};

// ==========================================
// SINGLE-REQUEST BOOTSTRAP & LOCAL CACHE
// ==========================================

export interface BootstrapData {
  siteContent: SiteContent;
  stats: ClubStats;
  projects: ProjectItem[];
  events: ClubEvent[];
  stories: StoryItem[];
  pillars: LeadershipPillar[];
  activities: ActivityItem[];
  achievements: AchievementItem[];
  monthlyEvents: MonthlyEventItem[];
  gallery: GalleryItem[];
  videos: VideoItem[];
}

const BOOTSTRAP_CACHE_KEY = 'rce_bootstrap_cache_v1';

export const readCachedBootstrap = (): Partial<BootstrapData> | null => {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return null;
    const raw = window.localStorage.getItem(BOOTSTRAP_CACHE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? parsed : null;
  } catch {
    return null;
  }
};

export const writeCachedBootstrap = (data: BootstrapData): void => {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return;
    window.localStorage.setItem(BOOTSTRAP_CACHE_KEY, JSON.stringify(data));
  } catch {
    // Ignore storage quota or browser privacy errors
  }
};

export const fetchBootstrapData = async (): Promise<{ ok: boolean; data: BootstrapData | null }> => {
  try {
    const res = await fetch(`${API_BASE}/api/bootstrap`);
    if (res.ok) {
      const json = await res.json();
      const payload = json?.data;
      if (payload && typeof payload === 'object') {
        const normalized: BootstrapData = {
          siteContent: payload.siteContent || DEFAULT_SITE_CONTENT,
          stats: payload.stats || {
            livesImpacted: 0,
            activeVolunteers: 0,
            projectsCompleted: 0,
            treesPlanted: 0,
            mealsServed: 0,
            medicalCamps: 0,
            citiesCovered: 0,
            satisfactionRate: 0,
          },
          projects: sortProjectsMarathonFirst(Array.isArray(payload.projects) ? payload.projects : []),
          events: Array.isArray(payload.events) ? payload.events : [],
          stories: Array.isArray(payload.stories) ? payload.stories : [],
          pillars: Array.isArray(payload.pillars) ? payload.pillars : [],
          activities: Array.isArray(payload.activities) ? payload.activities : [],
          achievements: Array.isArray(payload.achievements) ? payload.achievements : [],
          monthlyEvents: Array.isArray(payload.monthlyEvents) ? payload.monthlyEvents : [],
          gallery: Array.isArray(payload.gallery) ? payload.gallery : [],
          videos: Array.isArray(payload.videos) ? payload.videos : [],
        };
        writeCachedBootstrap(normalized);
        return { ok: true, data: normalized };
      }
    }

    // Fallback when running against a backend instance started before /api/bootstrap existed
    if (res.status === 404) {
      const [
        statsData,
        projectsData,
        eventsData,
        storiesData,
        pillarsData,
        activitiesData,
        achievementsData,
        monthlyEventsData,
        galleryData,
        videosData,
        contentData,
      ] = await Promise.all([
        fetchClubStats(),
        fetchClubProjects(),
        fetchClubEvents(),
        fetchClubStories(),
        fetchClubPillars(),
        fetchClubActivities(),
        fetchClubAchievements(),
        fetchMonthlyEvents(),
        fetchGallery(),
        fetchClubVideos(),
        fetchSiteContent(),
      ]);

      const normalized: BootstrapData = {
        siteContent: contentData || DEFAULT_SITE_CONTENT,
        stats: statsData || {
          livesImpacted: 0,
          activeVolunteers: 0,
          projectsCompleted: 0,
          treesPlanted: 0,
          mealsServed: 0,
          medicalCamps: 0,
          citiesCovered: 0,
          satisfactionRate: 0,
        },
        projects: Array.isArray(projectsData) ? projectsData : [],
        events: Array.isArray(eventsData) ? eventsData : [],
        stories: Array.isArray(storiesData) ? storiesData : [],
        pillars: Array.isArray(pillarsData) ? pillarsData : [],
        activities: Array.isArray(activitiesData) ? activitiesData : [],
        achievements: Array.isArray(achievementsData) ? achievementsData : [],
        monthlyEvents: Array.isArray(monthlyEventsData) ? monthlyEventsData : [],
        gallery: Array.isArray(galleryData) ? galleryData : [],
        videos: Array.isArray(videosData) ? videosData : [],
      };
      writeCachedBootstrap(normalized);
      return { ok: true, data: normalized };
    }

    return { ok: false, data: null };
  } catch {
    return { ok: false, data: null };
  }
};
