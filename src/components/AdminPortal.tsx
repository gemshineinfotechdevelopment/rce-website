import React, { useState, useEffect } from 'react';
import {
  Users,
  UserPlus,
  Heart,
  Calendar,
  Layers,
  Mail,
  BarChart3,
  RefreshCw,
  Trash2,
  CheckCircle2,
  XCircle,
  AlertCircle,
  AlertTriangle,
  Search,
  Download,
  Printer,
  ShieldCheck,
  Lock,
  LogOut,
  ArrowLeft,
  Eye,
  Edit3,
  Image as ImageIcon,
  Quote,
  ExternalLink,
  Save,
  RotateCcw,
  Menu,
  X,
  FileSpreadsheet,
  ChevronUp,
  TreePine,
  Award,
  Tv,
  Play,
  Video,
  Settings,
  PanelLeftClose,
  PanelLeftOpen,
  Key,
  EyeOff,
  Crown,
  MapPin,
  FileText,
  Clock,
  Activity as ActivityIcon,
  Repeat,
  ClipboardCheck,
  Trophy
} from 'lucide-react';
import {
  fetchAdminData,
  createClubEvent,
  updateClubEvent,
  deleteClubEvent,
  createClubProject,
  updateClubProject,
  deleteClubProject,
  updateClubStats,
  updateVolunteerStatusApi,
  deleteVolunteerApi,
  updateProjectRegistrationStatusApi,
  deleteProjectRegistrationApi,
  updateInquiryStatusApi,
  deleteInquiryApi,
  deleteDonationApi,
  submitJoinApplication,
  submitDonation,
  adminLoginApi,
  updateAdminCredentialsApi,
  updateSiteContentApi,
  createGalleryItemApi,
  updateGalleryItemApi,
  deleteGalleryItemApi,
  createClubStoryApi,
  updateClubStoryApi,
  deleteClubStoryApi,
  createClubPillarApi,
  updateClubPillarApi,
  deleteClubPillarApi,
  createClubActivityApi,
  updateClubActivityApi,
  deleteClubActivityApi,
  createClubAchievementApi,
  updateClubAchievementApi,
  deleteClubAchievementApi,
  createMonthlyEventApi,
  updateMonthlyEventApi,
  deleteMonthlyEventApi,
  fetchClubVideos,
  createClubVideoApi,
  updateClubVideoApi,
  deleteClubVideoApi,
  extractYouTubeId,
  getYouTubeThumbnail,
  getStoryCategory,
  getSafeImageUrl,
  getProjectActionType,
  sortProjectsMarathonFirst,
  DEFAULT_SITE_CONTENT
} from '../services/api';
import type {
  AdminData,
  VolunteerApplicationRecord,
  ProjectRegistrationRecord,
  DonationRecord,
  ProjectItem,
  ProjectActionType,
  ClubEvent,
  EventFormField,
  StoryItem,
  StoryCategory,
  LeadershipPillar,
  ActivityItem,
  AchievementItem,
  MonthlyEventItem,
  GalleryItem,
  VideoItem,
  PillarItem,
  SiteContent
} from '../services/api';
import { ImageUploadInput } from './ImageUploadInput';
import { EventFormBuilder } from './EventFormBuilder';
import { MultiImageUploadInput } from './MultiImageUploadInput';
import { DonationReceipt } from './DonationReceipt';
import { downloadTableAsPdf } from '../utils/pdfExport';

interface AdminPortalProps {
  onBackToWebsite: () => void;
  onDataUpdated?: () => void;
}

type AdminTab =
  | 'overview'
  | 'volunteers'
  | 'donations'
  | 'events'
  | 'projects'
  | 'inquiries'
  | 'media'
  | 'settings';

export const AdminPortal: React.FC<AdminPortalProps> = ({ onBackToWebsite, onDataUpdated }) => {
  // Authentication State
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(() => {
    return sessionStorage.getItem('rce_admin_session') === 'true';
  });
  const [loginUsername, setLoginUsername] = useState(() => {
    try {
      return localStorage.getItem('rce_admin_saved_username') || 'admin';
    } catch {
      return 'admin';
    }
  });
  const [passcode, setPasscode] = useState('');
  const [showLoginPassword, setShowLoginPassword] = useState(false);
  const [loginError, setLoginError] = useState('');
  const [loginLoading, setLoginLoading] = useState(false);

  // Active Navigation Tab
  const [activeTab, setActiveTab] = useState<AdminTab>('overview');
  const [eventsSubTab, setEventsSubTab] = useState<'events' | 'monthly'>('events');
  const [projectsSubTab, setProjectsSubTab] = useState<'projects' | 'registrations'>('projects');
  const [mediaSubTab, setMediaSubTab] = useState<'videos' | 'gallery' | 'stories' | 'pillars' | 'activity' | 'achievements'>('videos');

  // Mobile sidebar drawer state
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);

  // Desktop sidebar collapse state (persisted)
  const [sidebarCollapsed, setSidebarCollapsed] = useState(() => {
    try {
      return localStorage.getItem('rce_admin_sidebar_collapsed') === 'true';
    } catch {
      return false;
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem('rce_admin_sidebar_collapsed', String(sidebarCollapsed));
    } catch {
      // ignore
    }
  }, [sidebarCollapsed]);

  // Sub-navigation for Settings (Website Content CMS + Live Counters + Security)
  const [cmsSubTab, setCmsSubTab] = useState<'hero' | 'about' | 'pillars' | 'contact' | 'brand' | 'counters' | 'security'>('hero');

  // Admin Credentials Security Settings State
  const [currPassword, setCurrPassword] = useState('');
  const [newAdminUsername, setNewAdminUsername] = useState('admin');
  const [newAdminPassword, setNewAdminPassword] = useState('');
  const [confirmAdminPassword, setConfirmAdminPassword] = useState('');
  const [showSecurityPasswords, setShowSecurityPasswords] = useState(false);
  const [isSavingSecurity, setIsSavingSecurity] = useState(false);
  const [securityNotice, setSecurityNotice] = useState<{ text: string; isError: boolean } | null>(null);

  // Core Data
  const [adminData, setAdminData] = useState<AdminData | null>(null);
  const [loading, setLoading] = useState(false);
  const [actionNotice, setActionNotice] = useState<{ text: string; isError: boolean } | null>(null);
  const [isSavingCms, setIsSavingCms] = useState(false);

  // Section Create Form Toggles
  const [showAddEvent, setShowAddEvent] = useState(false);
  const [showAddProject, setShowAddProject] = useState(false);
  const [showAddGallery, setShowAddGallery] = useState(false);
  const [showAddStory, setShowAddStory] = useState(false);
  const [showAddPillar, setShowAddPillar] = useState(false);
  const [showAddActivity, setShowAddActivity] = useState(false);
  const [showAddAchievement, setShowAddAchievement] = useState(false);
  const [showAddMonthly, setShowAddMonthly] = useState(false);
  const [showAddVideo, setShowAddVideo] = useState(false);
  const [showAddVolunteer, setShowAddVolunteer] = useState(false);
  const [showAddDonation, setShowAddDonation] = useState(false);

  // In-app Confirmation Dialog State (replaces browser window.confirm)
  const [confirmDialog, setConfirmDialog] = useState<{
    title: string;
    message: string;
    confirmLabel?: string;
    isDanger?: boolean;
    onConfirm: () => Promise<void> | void;
  } | null>(null);
  const [isConfirmLoading, setIsConfirmLoading] = useState(false);

  // Add Volunteer Modal Form State
  const [volFullName, setVolFullName] = useState('');
  const [volEmail, setVolEmail] = useState('');
  const [volPhone, setVolPhone] = useState('');
  const [volRoleType, setVolRoleType] = useState('Volunteer');
  const [volOccupation, setVolOccupation] = useState('Student');
  const [volDepartment, setVolDepartment] = useState('');
  const [volCollegeId, setVolCollegeId] = useState('');
  const [volYear, setVolYear] = useState('');
  const [volCity, setVolCity] = useState('');
  const [volBloodGroup, setVolBloodGroup] = useState('O+ Positive');
  const [volDomain, setVolDomain] = useState('Child Education & Vidhya Connect');
  const [volAvailability, setVolAvailability] = useState('Weekends (Saturday/Sunday)');
  const [volSkills, setVolSkills] = useState('');
  const [volStatus, setVolStatus] = useState('Approved');
  const [volMessage, setVolMessage] = useState('');
  const [isSubmittingVolunteer, setIsSubmittingVolunteer] = useState(false);

  // Add Donation Modal Form State
  const [donName, setDonName] = useState('');
  const [donEmail, setDonEmail] = useState('');
  const [donPhone, setDonPhone] = useState('');
  const [donPan, setDonPan] = useState('');
  const [donAmount, setDonAmount] = useState('1000');
  const [donCause, setDonCause] = useState('Child Education & Vidhya Connect');
  const [donPaymentMethod, setDonPaymentMethod] = useState('UPI');
  const [donTxnId, setDonTxnId] = useState('');
  const [isSubmittingDonation, setIsSubmittingDonation] = useState(false);

  // Videos List
  const [videosList, setVideosList] = useState<VideoItem[]>([]);

  // Filter & Search states
  const [volunteerSearch, setVolunteerSearch] = useState('');
  const [volunteerDeptFilter, setVolunteerDeptFilter] = useState('All');
  const [volunteerStatusFilter, setVolunteerStatusFilter] = useState('All');
  const [volunteerStartDate, setVolunteerStartDate] = useState('');
  const [volunteerEndDate, setVolunteerEndDate] = useState('');
  const [registrationSearch, setRegistrationSearch] = useState('');
  const [registrationProjectFilter, setRegistrationProjectFilter] = useState('All');
  const [registrationStartDate, setRegistrationStartDate] = useState('');
  const [registrationEndDate, setRegistrationEndDate] = useState('');
  const [donationSearch, setDonationSearch] = useState('');
  const [donationStartDate, setDonationStartDate] = useState('');
  const [donationEndDate, setDonationEndDate] = useState('');
  const [eventSearch, setEventSearch] = useState('');
  const [eventCategoryFilter, setEventCategoryFilter] = useState('All');

  // Selected Detail Modals
  const [selectedVolunteer, setSelectedVolunteer] = useState<VolunteerApplicationRecord | null>(null);
  const [selectedDonation, setSelectedDonation] = useState<DonationRecord | null>(null);

  // Editing Modals State
  const [editingProject, setEditingProject] = useState<ProjectItem | null>(null);
  const [editingEvent, setEditingEvent] = useState<ClubEvent | null>(null);
  const [editingGallery, setEditingGallery] = useState<GalleryItem | null>(null);
  const [editingStory, setEditingStory] = useState<StoryItem | null>(null);
  const [editingPillar, setEditingPillar] = useState<LeadershipPillar | null>(null);
  const [editingActivity, setEditingActivity] = useState<ActivityItem | null>(null);
  const [editingAchievement, setEditingAchievement] = useState<AchievementItem | null>(null);
  const [editingMonthlyEvent, setEditingMonthlyEvent] = useState<MonthlyEventItem | null>(null);
  const [editingVideo, setEditingVideo] = useState<VideoItem | null>(null);

  // New Video Form State
  const [videoTitle, setVideoTitle] = useState('');
  const [videoUrl, setVideoUrl] = useState('');
  const [videoDesc, setVideoDesc] = useState('');
  const [videoDuration, setVideoDuration] = useState('04:15');
  const [videoLocation, setVideoLocation] = useState('Chennai');
  const [videoFeatured, setVideoFeatured] = useState(false);

  // New Event Form State
  const [eventTitle, setEventTitle] = useState('');
  const [eventDate, setEventDate] = useState('');
  const [eventTime, setEventTime] = useState('10:00 AM - 01:00 PM');
  const [eventLocation, setEventLocation] = useState('');
  const [eventCategory, setEventCategory] = useState('');
  const [eventStudentsImpacted, setEventStudentsImpacted] = useState('1,200+ Students Benefited');
  const [eventImage, setEventImage] = useState('');
  const [eventStatus, setEventStatus] = useState('Conducted');
  const [eventLeader, setEventLeader] = useState('RCE Educational Team');
  const [eventChiefGuest, setEventChiefGuest] = useState('');
  const [eventHighlights, setEventHighlights] = useState('Daily evening tutoring, Spoken English, Free stationery');
  const [eventDesc, setEventDesc] = useState('');
  const [eventFormUrl, setEventFormUrl] = useState('');
  const [eventYoutubeUrl, setEventYoutubeUrl] = useState('');

  // New Project Form State
  const [projTitle, setProjTitle] = useState('');
  const [projCategory, setProjCategory] = useState('Education');
  const [projTagline, setProjTagline] = useState('');
  const [projActionType, setProjActionType] = useState<ProjectActionType>('donate');
  const [projGoal, setProjGoal] = useState('300000');
  const [projRaised, setProjRaised] = useState('0');
  const [projBeneficiaries, setProjBeneficiaries] = useState('1,200+ Students');
  const [projImage, setProjImage] = useState('https://images.unsplash.com/photo-1497633762265-9d179a990aa6?auto=format&fit=crop&w=800&q=80');
  const [projDesc, setProjDesc] = useState('');
  const [projHighlights, setProjHighlights] = useState('Free STEM kits, Weekend coaching, Mentorship');
  const [projRegistrationEnabled, setProjRegistrationEnabled] = useState(true);
  const [projAllowGroupCount, setProjAllowGroupCount] = useState(false);
  const [projSlotsTotal, setProjSlotsTotal] = useState(100);
  const [projFormFields, setProjFormFields] = useState<EventFormField[]>([]);

  // New Gallery Photo State
  const [newGalTitle, setNewGalTitle] = useState('');
  const [newGalCategory, setNewGalCategory] = useState('Environment');
  const [newGalImage, setNewGalImage] = useState('');
  const [newGalLocation, setNewGalLocation] = useState('Chennai');
  const [newGalYear, setNewGalYear] = useState('2026');

  // New Story State
  const [newStoryCategory, setNewStoryCategory] = useState<StoryCategory>('member');
  const [storyFilterType, setStoryFilterType] = useState<'all' | StoryCategory>('all');
  const [newStoryName, setNewStoryName] = useState('');
  const [newStoryRole, setNewStoryRole] = useState('RCE Volunteer / Member');
  const [newStoryLocation, setNewStoryLocation] = useState('Chennai');
  const [newStoryQuote, setNewStoryQuote] = useState('');
  const [newStoryAvatar, setNewStoryAvatar] = useState('https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=200&q=80');
  const [newStoryImpactTag, setNewStoryImpactTag] = useState('RCE Member');

  // Leadership Pillars Create Form State
  const [newPillarName, setNewPillarName] = useState('');
  const [newPillarPosition, setNewPillarPosition] = useState('');
  const [newPillarWing, setNewPillarWing] = useState('Core Executive');
  const [newPillarPhoto, setNewPillarPhoto] = useState('https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=600&q=80');
  const [newPillarShortWork, setNewPillarShortWork] = useState('');
  const [newPillarLocation, setNewPillarLocation] = useState('Chennai');
  const [newPillarSince, setNewPillarSince] = useState(String(new Date().getFullYear()));
  const [newPillarFeatured, setNewPillarFeatured] = useState(true);

  // Daily Activity / Routine Create Form State
  const [newActTitle, setNewActTitle] = useState('');
  const [newActTimeSlot, setNewActTimeSlot] = useState('06:00 AM - 07:30 AM');
  const [newActPeriod, setNewActPeriod] = useState<'Morning' | 'Afternoon' | 'Evening' | 'Weekend'>('Morning');
  const [newActSchedule, setNewActSchedule] = useState('Daily (Mon – Sat)');
  const [newActCategory, setNewActCategory] = useState('Education');
  const [newActLocation, setNewActLocation] = useState('RCE Community Center, Sivakasi');
  const [newActCoordinator, setNewActCoordinator] = useState('RCE Volunteer Team');
  const [newActDescription, setNewActDescription] = useState('');
  const [newActImage, setNewActImage] = useState('https://images.unsplash.com/photo-1497633762265-9d179a990aa6?auto=format&fit=crop&w=800&q=80');
  const [newActStatus, setNewActStatus] = useState('Active Daily');

  // Achievements Create Form State
  const [newAchTitle, setNewAchTitle] = useState('');
  const [newAchCategory, setNewAchCategory] = useState('Education Milestone');
  const [newAchYear, setNewAchYear] = useState(String(new Date().getFullYear()));
  const [newAchAwardedBy, setNewAchAwardedBy] = useState('');
  const [newAchImpactStat, setNewAchImpactStat] = useState('');
  const [newAchDescription, setNewAchDescription] = useState('');
  const [newAchPhoto, setNewAchPhoto] = useState('https://images.unsplash.com/photo-1523240795612-9a054b0db644?auto=format&fit=crop&w=900&q=80');
  const [newAchFeatured, setNewAchFeatured] = useState(true);

  // Monthly Constant Carousel Create Form State
  const [newMonthlyMonth, setNewMonthlyMonth] = useState('January');
  const [newMonthlyTitle, setNewMonthlyTitle] = useState('');
  const [newMonthlySchedule, setNewMonthlySchedule] = useState('2nd Sunday • Constant Monthly');
  const [newMonthlyCategory, setNewMonthlyCategory] = useState('Education');
  const [newMonthlyLocation, setNewMonthlyLocation] = useState('Sivakasi & Rural Hubs');
  const [newMonthlyChiefGuest, setNewMonthlyChiefGuest] = useState('');
  const [newMonthlyLeader, setNewMonthlyLeader] = useState('RCE Leadership Wing');
  const [newMonthlyDescription, setNewMonthlyDescription] = useState('');
  const [newMonthlyImage, setNewMonthlyImage] = useState('https://images.unsplash.com/photo-1524178232363-1fb2b075b655?auto=format&fit=crop&w=900&q=80');
  const [newMonthlyStatus, setNewMonthlyStatus] = useState('Constant Monthly');

  // Counter Ribbon Edit State
  const [counterLives, setCounterLives] = useState('28450');
  const [counterVolunteers, setCounterVolunteers] = useState('1420');
  const [counterProjects, setCounterProjects] = useState('185');
  const [counterTrees, setCounterTrees] = useState('12400');
  const [counterMeals, setCounterMeals] = useState('45200');
  const [counterCamps, setCounterCamps] = useState('68');
  const [counterCities, setCounterCities] = useState('14');
  const [counterSatisfaction, setCounterSatisfaction] = useState('98');

  // CMS Form States
  const [heroTag, setHeroTag] = useState(DEFAULT_SITE_CONTENT.hero.tag);
  const [heroTitlePrefix, setHeroTitlePrefix] = useState(DEFAULT_SITE_CONTENT.hero.titlePrefix);
  const [heroTitleGradient, setHeroTitleGradient] = useState(DEFAULT_SITE_CONTENT.hero.titleGradient);
  const [heroTitleSuffix, setHeroTitleSuffix] = useState(DEFAULT_SITE_CONTENT.hero.titleSuffix);
  const [heroDesc, setHeroDesc] = useState(DEFAULT_SITE_CONTENT.hero.description);
  const [heroPrimaryCta, setHeroPrimaryCta] = useState(DEFAULT_SITE_CONTENT.hero.primaryCta);
  const [heroSecondaryCta, setHeroSecondaryCta] = useState(DEFAULT_SITE_CONTENT.hero.secondaryCta);
  const [heroTertiaryCta, setHeroTertiaryCta] = useState(DEFAULT_SITE_CONTENT.hero.tertiaryCta);
  const [heroImage, setHeroImage] = useState(DEFAULT_SITE_CONTENT.hero.imageUrl);
  const [heroVipPhotos, setHeroVipPhotos] = useState<string[]>(DEFAULT_SITE_CONTENT.hero.vipGuestPhotos || []);
  const [heroTagline, setHeroTagline] = useState(DEFAULT_SITE_CONTENT.hero.badgeTagline);

  // About CMS
  const [aboutTag, setAboutTag] = useState(DEFAULT_SITE_CONTENT.about.tag);
  const [aboutTitle, setAboutTitle] = useState(DEFAULT_SITE_CONTENT.about.title);
  const [aboutTitleGradient, setAboutTitleGradient] = useState(DEFAULT_SITE_CONTENT.about.titleGradient);
  const [aboutSubtitle, setAboutSubtitle] = useState(DEFAULT_SITE_CONTENT.about.subtitle);
  const [aboutStoryHeading, setAboutStoryHeading] = useState(DEFAULT_SITE_CONTENT.about.storyHeading);
  const [aboutStoryPara1, setAboutStoryPara1] = useState(DEFAULT_SITE_CONTENT.about.storyParagraph1);
  const [aboutStoryPara2, setAboutStoryPara2] = useState(DEFAULT_SITE_CONTENT.about.storyParagraph2);
  const [aboutChecklist1, setAboutChecklist1] = useState(DEFAULT_SITE_CONTENT.about.checklist1);
  const [aboutChecklist2, setAboutChecklist2] = useState(DEFAULT_SITE_CONTENT.about.checklist2);
  const [aboutChecklist3, setAboutChecklist3] = useState(DEFAULT_SITE_CONTENT.about.checklist3);
  const [aboutYears, setAboutYears] = useState(DEFAULT_SITE_CONTENT.about.yearsExperience);
  const [aboutDrives, setAboutDrives] = useState(DEFAULT_SITE_CONTENT.about.drivesExperience);
  const [aboutImage, setAboutImage] = useState(DEFAULT_SITE_CONTENT.about.imageUrl);
  const [aboutPillarsTitle, setAboutPillarsTitle] = useState(DEFAULT_SITE_CONTENT.about.pillarsTitle || 'Our 4 Core Pillars of Service');

  // Pillars CMS
  const [pillarsList, setPillarsList] = useState<PillarItem[]>(DEFAULT_SITE_CONTENT.about.pillars);

  // Contact CMS
  const [contactTag, setContactTag] = useState(DEFAULT_SITE_CONTENT.contact.tag || 'Connect With Us');
  const [contactTitle, setContactTitle] = useState(DEFAULT_SITE_CONTENT.contact.title || 'Have Questions or a ');
  const [contactTitleGradient, setContactTitleGradient] = useState(DEFAULT_SITE_CONTENT.contact.titleGradient || 'Cause to Champion?');
  const [contactSubtitle, setContactSubtitle] = useState(DEFAULT_SITE_CONTENT.contact.subtitle || '');
  const [contactAddress, setContactAddress] = useState(DEFAULT_SITE_CONTENT.contact.officeAddress);
  const [contactEmail, setContactEmail] = useState(DEFAULT_SITE_CONTENT.contact.email);
  const [contactHours, setContactHours] = useState(DEFAULT_SITE_CONTENT.contact.hours);

  // Brand CMS
  const [brandName, setBrandName] = useState(DEFAULT_SITE_CONTENT.brand.name);
  const [brandSubtitle, setBrandSubtitle] = useState(DEFAULT_SITE_CONTENT.brand.subtitle);
  const [brandMission, setBrandMission] = useState(DEFAULT_SITE_CONTENT.brand.mission);
  const [brandTrustReg, setBrandTrustReg] = useState(DEFAULT_SITE_CONTENT.brand.trustReg);
  const [brandPAN, setBrandPAN] = useState(DEFAULT_SITE_CONTENT.brand.pan);

  // Load Admin Data on mount if authenticated
  useEffect(() => {
    if (isAuthenticated) {
      loadData();
    }
  }, [isAuthenticated]);

  const loadData = async () => {
    setLoading(true);
    try {
      const data = await fetchAdminData();
      setAdminData(data);

      if (data?.stats) {
        setCounterLives(String(data.stats.livesImpacted ?? '28450'));
        setCounterVolunteers(String(data.stats.activeVolunteers ?? '1420'));
        setCounterProjects(String(data.stats.projectsCompleted ?? '185'));
        setCounterTrees(String(data.stats.treesPlanted ?? '12400'));
        setCounterMeals(String(data.stats.mealsServed ?? '45200'));
        setCounterCamps(String(data.stats.medicalCamps ?? '68'));
        setCounterCities(String(data.stats.citiesCovered ?? '14'));
        setCounterSatisfaction(String(data.stats.satisfactionRate ?? '98'));
      }

      if (data?.siteContent) {
        populateCmsFields(data.siteContent);
      }

      if (data?.adminUsername) {
        setNewAdminUsername(data.adminUsername);
        setLoginUsername(data.adminUsername);
      }

      if (data?.videos && data.videos.length > 0) {
        setVideosList(data.videos);
      } else {
        const vList = await fetchClubVideos();
        setVideosList(vList);
      }
    } catch (err) {
      console.warn('Could not connect to backend:', err);
    } finally {
      setLoading(false);
    }
  };

  const populateCmsFields = (content: SiteContent) => {
    if (content.hero) {
      setHeroTag(content.hero.tag || '');
      setHeroTitlePrefix(content.hero.titlePrefix || '');
      setHeroTitleGradient(content.hero.titleGradient || '');
      setHeroTitleSuffix(content.hero.titleSuffix || '');
      setHeroDesc(content.hero.description || '');
      setHeroPrimaryCta(content.hero.primaryCta || '');
      setHeroSecondaryCta(content.hero.secondaryCta || '');
      setHeroTertiaryCta(content.hero.tertiaryCta || '');
      setHeroImage(content.hero.imageUrl || '');
      setHeroVipPhotos(content.hero.vipGuestPhotos || DEFAULT_SITE_CONTENT.hero.vipGuestPhotos || []);
      setHeroTagline(content.hero.badgeTagline || '');
    }
    if (content.about) {
      setAboutTag(content.about.tag || '');
      setAboutTitle(content.about.title || '');
      setAboutTitleGradient(content.about.titleGradient || '');
      setAboutSubtitle(content.about.subtitle || '');
      setAboutStoryHeading(content.about.storyHeading || '');
      setAboutStoryPara1(content.about.storyParagraph1 || '');
      setAboutStoryPara2(content.about.storyParagraph2 || '');
      setAboutChecklist1(content.about.checklist1 || '');
      setAboutChecklist2(content.about.checklist2 || '');
      setAboutChecklist3(content.about.checklist3 || '');
      setAboutYears(content.about.yearsExperience || '');
      setAboutDrives(content.about.drivesExperience || '');
      setAboutImage(content.about.imageUrl || '');
      setAboutPillarsTitle(content.about.pillarsTitle || 'Our 4 Core Pillars of Service');
      if (content.about.pillars?.length) {
        setPillarsList(content.about.pillars);
      }
    }
    if (content.contact) {
      setContactTag(content.contact.tag || 'Connect With Us');
      setContactTitle(content.contact.title || 'Have Questions or a ');
      setContactTitleGradient(content.contact.titleGradient || 'Cause to Champion?');
      setContactSubtitle(content.contact.subtitle || '');
      setContactAddress(content.contact.officeAddress || '');
      setContactEmail(content.contact.email || '');
      setContactHours(content.contact.hours || '');
    }
    if (content.brand) {
      setBrandName(content.brand.name || '');
      setBrandSubtitle(content.brand.subtitle || '');
      setBrandMission(content.brand.mission || '');
      setBrandTrustReg(content.brand.trustReg || '');
      setBrandPAN(content.brand.pan || '');
    }
  };

  const showNotice = (text: string, isError = false) => {
    setActionNotice({ text, isError });
    setTimeout(() => setActionNotice(null), 2800);
  };

  // Login handler
  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError('');
    setLoginLoading(true);
    try {
      const res = await adminLoginApi(passcode, loginUsername);
      sessionStorage.setItem('rce_admin_session', 'true');
      sessionStorage.setItem('rce_admin_username', res.adminUser || loginUsername);
      localStorage.setItem('rce_admin_saved_username', loginUsername);
      setIsAuthenticated(true);
      showNotice(`Welcome to RCE Club Admin Portal, ${res.adminUser || loginUsername}!`);
    } catch (err: any) {
      setLoginError(err.message || 'Invalid username or passcode. Please check your credentials.');
    } finally {
      setLoginLoading(false);
    }
  };

  const handleUpdateCredentials = async (e: React.FormEvent) => {
    e.preventDefault();
    setSecurityNotice(null);

    if (!currPassword.trim()) {
      setSecurityNotice({ text: 'Please enter your current administrator password.', isError: true });
      return;
    }
    if (!newAdminUsername.trim() || newAdminUsername.trim().length < 3) {
      setSecurityNotice({ text: 'Username must be at least 3 characters long.', isError: true });
      return;
    }
    if (!newAdminPassword || newAdminPassword.length < 4) {
      setSecurityNotice({ text: 'New password must be at least 4 characters long.', isError: true });
      return;
    }
    if (newAdminPassword !== confirmAdminPassword) {
      setSecurityNotice({ text: 'New password and confirmation password do not match.', isError: true });
      return;
    }

    setIsSavingSecurity(true);
    try {
      await updateAdminCredentialsApi({
        currentPasscode: currPassword.trim(),
        newUsername: newAdminUsername.trim(),
        newPasscode: newAdminPassword.trim()
      });
      localStorage.setItem('rce_admin_saved_username', newAdminUsername.trim());
      sessionStorage.setItem('rce_admin_username', newAdminUsername.trim());
      setSecurityNotice({
        text: 'Admin username and password updated successfully! Please use these credentials next time you sign in.',
        isError: false
      });
      showNotice('Admin credentials updated successfully!');
      setCurrPassword('');
      setNewAdminPassword('');
      setConfirmAdminPassword('');
      await loadData();
    } catch (err: any) {
      setSecurityNotice({
        text: err.message || 'Failed to update credentials. Please verify your current password.',
        isError: true
      });
    } finally {
      setIsSavingSecurity(false);
    }
  };

  const handleQuickDemoLogin = () => {
    sessionStorage.setItem('rce_admin_session', 'true');
    setIsAuthenticated(true);
    showNotice('Demo login active. Welcome, Administrator!');
  };

  const handleLogout = () => {
    sessionStorage.removeItem('rce_admin_session');
    setIsAuthenticated(false);
    setPasscode('');
  };

  // Save Website CMS Content
  const handleSaveCmsContent = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setIsSavingCms(true);
    try {
      const payload: SiteContent = {
        brand: {
          name: brandName,
          subtitle: brandSubtitle,
          mission: brandMission,
          trustReg: brandTrustReg,
          taxExemption80G: '',
          reg12A: '',
          pan: brandPAN,
        },
        hero: {
          tag: heroTag,
          titlePrefix: heroTitlePrefix,
          titleGradient: heroTitleGradient,
          titleSuffix: heroTitleSuffix,
          description: heroDesc,
          primaryCta: heroPrimaryCta,
          secondaryCta: heroSecondaryCta,
          tertiaryCta: heroTertiaryCta,
          trustBadge1: DEFAULT_SITE_CONTENT.hero.trustBadge1,
          trustBadge2: DEFAULT_SITE_CONTENT.hero.trustBadge2,
          trustBadge3: DEFAULT_SITE_CONTENT.hero.trustBadge3,
          imageUrl: heroImage,
          vipGuestPhotos: heroVipPhotos,
          badgeTagline: heroTagline,
        },
        about: {
          tag: aboutTag,
          title: aboutTitle,
          titleGradient: aboutTitleGradient,
          subtitle: aboutSubtitle,
          storyHeading: aboutStoryHeading,
          storyParagraph1: aboutStoryPara1,
          storyParagraph2: aboutStoryPara2,
          checklist1: aboutChecklist1,
          checklist2: aboutChecklist2,
          checklist3: aboutChecklist3,
          yearsExperience: aboutYears,
          drivesExperience: aboutDrives,
          imageUrl: aboutImage,
          pillarsTitle: aboutPillarsTitle,
          pillars: pillarsList,
        },
        contact: {
          tag: contactTag,
          title: contactTitle,
          titleGradient: contactTitleGradient,
          subtitle: contactSubtitle,
          officeAddress: contactAddress,
          phone: '',
          email: contactEmail,
          hours: contactHours,
          emergencyHotline: '',
        },
      };

      await updateSiteContentApi(payload);
      showNotice('Website details updated successfully! Live page reflects changes.');
      await loadData();
      if (onDataUpdated) onDataUpdated();
    } catch (err: any) {
      showNotice(err.message || 'Failed to update website content', true);
    } finally {
      setIsSavingCms(false);
    }
  };

  const handleResetCmsToDefaults = () => {
    setConfirmDialog({
      title: 'Reset Website Content',
      message: 'Reset all website content fields to template defaults?',
      confirmLabel: 'Reset Defaults',
      isDanger: true,
      onConfirm: () => {
        populateCmsFields(DEFAULT_SITE_CONTENT);
        showNotice('Loaded default template values. Click "Save Website Details" to apply.');
      },
    });
  };

  const handlePillarChange = (index: number, field: 'title' | 'description', value: string) => {
    const updated = [...pillarsList];
    updated[index] = { ...updated[index], [field]: value };
    setPillarsList(updated);
  };

  // Gallery Handlers
  const handleAddGalleryItem = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newGalTitle.trim() || !newGalImage.trim()) {
      showNotice('Please provide photo title and image URL', true);
      return;
    }
    try {
      await createGalleryItemApi({
        title: newGalTitle,
        category: newGalCategory,
        image: newGalImage,
        location: newGalLocation,
        year: newGalYear,
      });
      showNotice('Photo added to public gallery!');
      setNewGalTitle('');
      setNewGalImage('');
      setShowAddGallery(false);
      await loadData();
      if (onDataUpdated) onDataUpdated();
    } catch (err: any) {
      showNotice(err.message || 'Failed to add photo', true);
    }
  };

  const handleUpdateGalleryItem = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingGallery) return;
    try {
      await updateGalleryItemApi(editingGallery.id, editingGallery);
      showNotice('Photo details updated!');
      setEditingGallery(null);
      await loadData();
      if (onDataUpdated) onDataUpdated();
    } catch (err: any) {
      showNotice(err.message || 'Failed to update photo', true);
    }
  };

  const handleDeleteGalleryItem = (id: string) => {
    setConfirmDialog({
      title: 'Remove Photo',
      message: 'Remove this photo from the public gallery? This action cannot be undone.',
      confirmLabel: 'Delete Photo',
      isDanger: true,
      onConfirm: async () => {
        try {
          await deleteGalleryItemApi(id);
          showNotice('Photo deleted from gallery');
          await loadData();
          if (onDataUpdated) onDataUpdated();
        } catch (err: any) {
          showNotice(err.message || 'Failed to delete photo', true);
        }
      },
    });
  };

  // Stories Handlers
  const handleAddStory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newStoryName.trim() || !newStoryQuote.trim()) {
      showNotice('Please provide person name and quote', true);
      return;
    }
    try {
      await createClubStoryApi({
        category: newStoryCategory,
        name: newStoryName,
        role: newStoryRole,
        location: newStoryLocation,
        quote: newStoryQuote,
        avatar: newStoryAvatar,
        impactTag: newStoryImpactTag,
      });
      showNotice('Testimonial story published to website!');
      setNewStoryName('');
      setNewStoryQuote('');
      setShowAddStory(false);
      await loadData();
      if (onDataUpdated) onDataUpdated();
    } catch (err: any) {
      showNotice(err.message || 'Failed to create story', true);
    }
  };

  const handleUpdateStory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingStory) return;
    try {
      await updateClubStoryApi(editingStory.id, editingStory);
      showNotice('Story updated successfully!');
      setEditingStory(null);
      await loadData();
      if (onDataUpdated) onDataUpdated();
    } catch (err: any) {
      showNotice(err.message || 'Failed to update story', true);
    }
  };

  const handleDeleteStory = (id: string) => {
    setConfirmDialog({
      title: 'Delete Testimonial',
      message: 'Are you sure you want to delete this testimonial story?',
      confirmLabel: 'Delete Story',
      isDanger: true,
      onConfirm: async () => {
        try {
          await deleteClubStoryApi(id);
          showNotice('Story removed from website');
          await loadData();
          if (onDataUpdated) onDataUpdated();
        } catch (err: any) {
          showNotice(err.message || 'Failed to delete story', true);
        }
      },
    });
  };

  // Leadership Pillars Handlers
  const handleAddPillar = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPillarName.trim() || !newPillarPosition.trim() || !newPillarShortWork.trim()) {
      showNotice('Please provide leader name, position, and short work summary', true);
      return;
    }
    try {
      await createClubPillarApi({
        name: newPillarName.trim(),
        position: newPillarPosition.trim(),
        wing: newPillarWing.trim() || 'Core Executive',
        photo: newPillarPhoto.trim(),
        shortWork: newPillarShortWork.trim(),
        location: newPillarLocation.trim() || 'Chennai',
        since: newPillarSince.trim() || String(new Date().getFullYear()),
        featured: newPillarFeatured,
      });
      showNotice('Leadership pillar published to website!');
      setNewPillarName('');
      setNewPillarPosition('');
      setNewPillarShortWork('');
      setShowAddPillar(false);
      await loadData();
      if (onDataUpdated) onDataUpdated();
    } catch (err: any) {
      showNotice(err.message || 'Failed to add leadership pillar', true);
    }
  };

  const handleUpdatePillar = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingPillar) return;
    if (!editingPillar.name.trim() || !editingPillar.position.trim() || !editingPillar.shortWork.trim()) {
      showNotice('Leader name, position, and short work summary are required', true);
      return;
    }
    try {
      await updateClubPillarApi(editingPillar.id, editingPillar);
      showNotice('Leadership pillar updated successfully!');
      setEditingPillar(null);
      await loadData();
      if (onDataUpdated) onDataUpdated();
    } catch (err: any) {
      showNotice(err.message || 'Failed to update leadership pillar', true);
    }
  };

  const handleDeletePillar = (id: string) => {
    setConfirmDialog({
      title: 'Remove Leadership Pillar',
      message: 'Are you sure you want to remove this leader from the RCE Pillars page?',
      confirmLabel: 'Remove Leader',
      isDanger: true,
      onConfirm: async () => {
        try {
          await deleteClubPillarApi(id);
          showNotice('Leadership pillar removed from website');
          await loadData();
          if (onDataUpdated) onDataUpdated();
        } catch (err: any) {
          showNotice(err.message || 'Failed to remove leadership pillar', true);
        }
      },
    });
  };

  // Daily Activity / Routine Handlers
  const handleAddActivity = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newActTitle.trim() || !newActTimeSlot.trim()) {
      showNotice('Please enter an activity title and time slot', true);
      return;
    }
    try {
      await createClubActivityApi({
        title: newActTitle.trim(),
        timeSlot: newActTimeSlot.trim(),
        period: newActPeriod,
        schedule: newActSchedule.trim() || 'Daily',
        category: newActCategory,
        location: newActLocation.trim() || 'RCE Community Hub',
        coordinator: newActCoordinator.trim() || 'RCE Volunteer Team',
        description: newActDescription.trim() || 'Daily RCE community service activity.',
        image: newActImage.trim(),
        status: newActStatus,
      });
      showNotice('Daily routine activity published to website!');
      setNewActTitle('');
      setNewActDescription('');
      setShowAddActivity(false);
      await loadData();
      if (onDataUpdated) onDataUpdated();
    } catch (err: any) {
      showNotice(err.message || 'Failed to add activity routine', true);
    }
  };

  const handleUpdateActivity = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingActivity) return;
    if (!editingActivity.title.trim() || !editingActivity.timeSlot.trim()) {
      showNotice('Activity title and time slot are required', true);
      return;
    }
    try {
      await updateClubActivityApi(editingActivity.id, editingActivity);
      showNotice('Daily activity routine updated!');
      setEditingActivity(null);
      await loadData();
      if (onDataUpdated) onDataUpdated();
    } catch (err: any) {
      showNotice(err.message || 'Failed to update activity routine', true);
    }
  };

  const handleDeleteActivity = (id: string) => {
    setConfirmDialog({
      title: 'Delete Activity Routine',
      message: 'Remove this daily routine from the public Activity schedule?',
      confirmLabel: 'Delete Activity',
      isDanger: true,
      onConfirm: async () => {
        try {
          await deleteClubActivityApi(id);
          showNotice('Activity removed from daily routine');
          await loadData();
          if (onDataUpdated) onDataUpdated();
        } catch (err: any) {
          showNotice(err.message || 'Failed to remove activity', true);
        }
      },
    });
  };

  // Achievements Handlers
  const handleAddAchievement = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newAchTitle.trim() || !newAchDescription.trim()) {
      showNotice('Please provide achievement title and description', true);
      return;
    }
    try {
      await createClubAchievementApi({
        title: newAchTitle.trim(),
        category: newAchCategory.trim() || 'Education Milestone',
        year: newAchYear.trim() || String(new Date().getFullYear()),
        awardedBy: newAchAwardedBy.trim() || 'Right Club for Education',
        impactStat: newAchImpactStat.trim() || 'Community Impact',
        description: newAchDescription.trim(),
        photo: newAchPhoto.trim(),
        featured: newAchFeatured,
      });
      showNotice('Achievement published to website!');
      setNewAchTitle('');
      setNewAchAwardedBy('');
      setNewAchImpactStat('');
      setNewAchDescription('');
      setShowAddAchievement(false);
      await loadData();
      if (onDataUpdated) onDataUpdated();
    } catch (err: any) {
      showNotice(err.message || 'Failed to add achievement', true);
    }
  };

  const handleUpdateAchievement = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingAchievement) return;
    if (!editingAchievement.title.trim() || !editingAchievement.description.trim()) {
      showNotice('Achievement title and description are required', true);
      return;
    }
    try {
      await updateClubAchievementApi(editingAchievement.id, editingAchievement);
      showNotice('Achievement updated successfully!');
      setEditingAchievement(null);
      await loadData();
      if (onDataUpdated) onDataUpdated();
    } catch (err: any) {
      showNotice(err.message || 'Failed to update achievement', true);
    }
  };

  const handleDeleteAchievement = (id: string) => {
    setConfirmDialog({
      title: 'Remove Achievement',
      message: 'Are you sure you want to remove this achievement from the Achievements page?',
      confirmLabel: 'Delete Achievement',
      isDanger: true,
      onConfirm: async () => {
        try {
          await deleteClubAchievementApi(id);
          showNotice('Achievement removed');
          await loadData();
          if (onDataUpdated) onDataUpdated();
        } catch (err: any) {
          showNotice(err.message || 'Failed to remove achievement', true);
        }
      },
    });
  };

  // Monthly Constant Carousel Handlers
  const handleAddMonthlyEvent = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMonthlyMonth.trim() || !newMonthlyTitle.trim()) {
      showNotice('Please select a month and enter event title', true);
      return;
    }
    try {
      await createMonthlyEventApi({
        month: newMonthlyMonth.trim(),
        title: newMonthlyTitle.trim(),
        schedule: newMonthlySchedule.trim() || `Every ${newMonthlyMonth.trim()}`,
        category: newMonthlyCategory.trim() || 'Community Service',
        location: newMonthlyLocation.trim() || 'RCE Chapter Hub',
        chiefGuest: newMonthlyChiefGuest.trim(),
        leader: newMonthlyLeader.trim() || 'RCE Leadership Wing',
        description: newMonthlyDescription.trim() || 'Constant monthly social initiative.',
        image: newMonthlyImage.trim(),
        status: newMonthlyStatus || 'Constant Monthly',
      });
      showNotice(`${newMonthlyMonth} carousel event added to website!`);
      setNewMonthlyTitle('');
      setNewMonthlyChiefGuest('');
      setNewMonthlyDescription('');
      setShowAddMonthly(false);
      await loadData();
      if (onDataUpdated) onDataUpdated();
    } catch (err: any) {
      showNotice(err.message || 'Failed to add monthly event', true);
    }
  };

  const handleUpdateMonthlyEvent = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingMonthlyEvent) return;
    if (!editingMonthlyEvent.month.trim() || !editingMonthlyEvent.title.trim()) {
      showNotice('Month and event title are required', true);
      return;
    }
    try {
      await updateMonthlyEventApi(editingMonthlyEvent.id, editingMonthlyEvent);
      showNotice('Monthly carousel event updated!');
      setEditingMonthlyEvent(null);
      await loadData();
      if (onDataUpdated) onDataUpdated();
    } catch (err: any) {
      showNotice(err.message || 'Failed to update monthly event', true);
    }
  };

  const handleDeleteMonthlyEvent = (id: string) => {
    setConfirmDialog({
      title: 'Delete Monthly Carousel Event',
      message: 'Remove this recurring event from the monthly carousel above YouTube videos?',
      confirmLabel: 'Delete Event',
      isDanger: true,
      onConfirm: async () => {
        try {
          await deleteMonthlyEventApi(id);
          showNotice('Monthly carousel event removed');
          await loadData();
          if (onDataUpdated) onDataUpdated();
        } catch (err: any) {
          showNotice(err.message || 'Failed to remove monthly event', true);
        }
      },
    });
  };

  // YouTube Video Handlers
  const handleAddVideo = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!videoTitle.trim() || !videoUrl.trim()) {
      showNotice('Please provide video title and YouTube link or ID', true);
      return;
    }
    const extractedId = extractYouTubeId(videoUrl.trim());
    if (!extractedId) {
      showNotice('Invalid YouTube link or ID. Please enter a valid URL (e.g. youtu.be/... or watch?v=...)', true);
      return;
    }
    try {
      await createClubVideoApi({
        title: videoTitle.trim(),
        youtubeUrl: videoUrl.trim(),
        youtubeId: extractedId,
        description: videoDesc.trim() || 'RCE social service impact video.',
        duration: videoDuration.trim() || '04:00',
        location: videoLocation.trim() || 'Chennai',
        featured: videoFeatured,
      });
      showNotice('YouTube video successfully added to website showcase!');
      setVideoTitle('');
      setVideoUrl('');
      setVideoDesc('');
      setVideoDuration('04:15');
      setVideoLocation('Chennai');
      setVideoFeatured(false);
      setShowAddVideo(false);
      await loadData();
      if (onDataUpdated) onDataUpdated();
    } catch (err: any) {
      showNotice(err.message || 'Failed to add video', true);
    }
  };

  const handleSaveEditedVideo = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingVideo) return;
    const extractedId = extractYouTubeId(editingVideo.youtubeUrl || editingVideo.youtubeId);
    if (!extractedId) {
      showNotice('Invalid YouTube URL or ID', true);
      return;
    }
    try {
      await updateClubVideoApi(editingVideo.id, {
        ...editingVideo,
        youtubeId: extractedId,
      });
      showNotice(`Video "${editingVideo.title}" updated successfully!`);
      setEditingVideo(null);
      await loadData();
      if (onDataUpdated) onDataUpdated();
    } catch (err: any) {
      showNotice(err.message || 'Failed to update video', true);
    }
  };

  const handleDeleteVideo = (id: string) => {
    setConfirmDialog({
      title: 'Remove Video',
      message: 'Remove this YouTube video from the website showcase?',
      confirmLabel: 'Delete Video',
      isDanger: true,
      onConfirm: async () => {
        try {
          await deleteClubVideoApi(id);
          showNotice('Video removed from showcase');
          await loadData();
          if (onDataUpdated) onDataUpdated();
        } catch (err: any) {
          showNotice(err.message || 'Failed to delete video', true);
        }
      },
    });
  };

  // Projects Handlers
  const handleAddProject = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!projTitle.trim()) {
      showNotice('Please enter a project title', true);
      return;
    }
    try {
      await createClubProject({
        title: projTitle,
        category: projCategory,
        tagline: projTagline || 'Grassroots civic and social empowerment project',
        actionType: projActionType,
        goal: projActionType === 'donate' ? (Number(projGoal) || 100000) : 0,
        raised: projActionType === 'donate' ? (Number(projRaised) || 0) : 0,
        beneficiaries: projBeneficiaries,
        formUrl: '',
        registrationEnabled: projActionType === 'register' ? projRegistrationEnabled : false,
        allowGroupCount: projActionType === 'register' ? projAllowGroupCount : false,
        slotsTotal: projActionType === 'register' ? projSlotsTotal : 0,
        formFields: projActionType === 'register' ? projFormFields : [],
        image: projImage,
        description: projDesc || 'Social welfare project organized by RCE Club.',
        highlights: projHighlights.split(',').map((s) => s.trim()),
      });
      showNotice('Project launched and added to the website!');
      setProjTitle('');
      setProjDesc('');
      setProjActionType('donate');
      setProjRegistrationEnabled(true);
      setProjAllowGroupCount(false);
      setProjSlotsTotal(100);
      setProjFormFields([]);
      setShowAddProject(false);
      await loadData();
      if (onDataUpdated) onDataUpdated();
    } catch (err: any) {
      showNotice(err.message || 'Failed to launch project', true);
    }
  };

  const handleSaveEditedProject = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingProject) return;
    try {
      await updateClubProject(editingProject.id, editingProject);
      showNotice(`Project "${editingProject.title}" updated successfully!`);
      setEditingProject(null);
      await loadData();
      if (onDataUpdated) onDataUpdated();
    } catch (err: any) {
      showNotice(err.message || 'Failed to update project', true);
    }
  };

  const handleDeleteProject = (id: string) => {
    setConfirmDialog({
      title: 'Delete Project',
      message: 'Are you sure you want to delete this project? This action cannot be undone.',
      confirmLabel: 'Delete Project',
      isDanger: true,
      onConfirm: async () => {
        try {
          await deleteClubProject(id);
          showNotice('Project removed from website');
          await loadData();
          if (onDataUpdated) onDataUpdated();
        } catch (err: any) {
          showNotice(err.message || 'Delete failed', true);
        }
      },
    });
  };

  const isEventScheduleOver = (dateStr: string, status?: string) => {
    if (!dateStr && !status) return false;
    const st = (status || '').toLowerCase().trim();
    if (st === 'conducted' || st === 'completed') return true;
    if (st === 'ongoing flagship') return false;
    if (!dateStr) return false;
    try {
      const parts = dateStr.split('-');
      if (parts.length === 3) {
        const year = parseInt(parts[0], 10);
        const month = parseInt(parts[1], 10) - 1;
        const day = parseInt(parts[2], 10);
        const eventEnd = new Date(year, month, day, 23, 59, 59, 999).getTime();
        return eventEnd < Date.now();
      }
      const d = new Date(dateStr).getTime();
      return !isNaN(d) && d < Date.now();
    } catch {
      return false;
    }
  };

  // Events Handlers
  const handleAddEvent = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!eventTitle.trim()) {
      showNotice('Please enter an event title', true);
      return;
    }
    const coverPhoto = eventImage.trim();
    const finalImages = coverPhoto ? [coverPhoto] : [];
    try {
      await createClubEvent({
        title: eventTitle.trim(),
        date: eventDate || new Date().toISOString().slice(0, 10),
        time: eventTime,
        location: eventLocation || 'Sivakasi & Rural Hubs, Tamil Nadu',
        category: eventCategory.trim() || 'Educational Initiative',
        status: eventStatus || 'Conducted',
        studentsImpacted: eventStudentsImpacted || '1,000+ Students Benefited',
        image: coverPhoto,
        images: finalImages,
        highlights: eventHighlights
          ? eventHighlights.split(',').map((s) => s.trim()).filter(Boolean)
          : ['Educational initiative', 'Volunteer led'],
        leader: eventLeader || 'RCE Educational Team',
        chiefGuest: eventChiefGuest,
        description: eventDesc || 'Educational program conducted by Right Club for Education.',
        formUrl: eventFormUrl.trim(),
        youtubeUrl: eventYoutubeUrl.trim(),
      });
      showNotice('Event uploaded and published to the live website!');
      setEventTitle('');
      setEventCategory('');
      setEventDesc('');
      setEventFormUrl('');
      setEventYoutubeUrl('');
      setEventChiefGuest('');
      setEventImage('');
      setShowAddEvent(false);
      await loadData();
      if (onDataUpdated) onDataUpdated();
    } catch (err: any) {
      showNotice(err.message || 'Failed to create event', true);
    }
  };

  const handleSaveEditedEvent = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingEvent) return;
    try {
      await updateClubEvent(editingEvent.id, editingEvent);
      showNotice(`Drive "${editingEvent.title}" updated successfully!`);
      setEditingEvent(null);
      await loadData();
      if (onDataUpdated) onDataUpdated();
    } catch (err: any) {
      showNotice(err.message || 'Failed to update event', true);
    }
  };

  const handleDeleteEvent = (id: string) => {
    setConfirmDialog({
      title: 'Delete Event',
      message: 'Are you sure you want to delete this event/drive? This action cannot be undone.',
      confirmLabel: 'Delete Event',
      isDanger: true,
      onConfirm: async () => {
        try {
          await deleteClubEvent(id);
          showNotice('Drive removed from live site');
          await loadData();
          if (onDataUpdated) onDataUpdated();
        } catch (err: any) {
          showNotice(err.message || 'Delete failed', true);
        }
      },
    });
  };

  // Stats Counters Update
  const handleSaveCounters = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await updateClubStats({
        livesImpacted: Number(counterLives),
        activeVolunteers: Number(counterVolunteers),
        projectsCompleted: Number(counterProjects),
        treesPlanted: Number(counterTrees),
        mealsServed: Number(counterMeals),
        medicalCamps: Number(counterCamps),
        citiesCovered: Number(counterCities),
        satisfactionRate: Number(counterSatisfaction),
      });
      showNotice('Live website counters updated successfully!');
      await loadData();
      if (onDataUpdated) onDataUpdated();
    } catch (err: any) {
      showNotice(err.message || 'Failed to update stats', true);
    }
  };

  // Volunteer Actions
  const handleUpdateVolunteerStatus = async (id: string, status: string) => {
    try {
      await updateVolunteerStatusApi(id, status);
      showNotice(`Volunteer ${id} status updated to ${status}`);
      await loadData();
      if (onDataUpdated) onDataUpdated();
    } catch (err: any) {
      showNotice(err.message || 'Status update failed', true);
    }
  };

  const handleDeleteVolunteer = (id: string) => {
    setConfirmDialog({
      title: 'Delete Volunteer Record',
      message: `Permanently remove volunteer record ${id}? This action cannot be undone.`,
      confirmLabel: 'Delete Volunteer',
      isDanger: true,
      onConfirm: async () => {
        try {
          await deleteVolunteerApi(id);
          showNotice('Volunteer record deleted');
          await loadData();
          if (onDataUpdated) onDataUpdated();
        } catch (err: any) {
          showNotice(err.message || 'Delete failed', true);
        }
      },
    });
  };

  // Event Registrations Actions
  const handleUpdateRegistrationStatus = async (id: string, status: string) => {
    try {
      await updateProjectRegistrationStatusApi(id, status);
      showNotice(`Registration ${id} marked as ${status}`);
      await loadData();
      if (onDataUpdated) onDataUpdated();
    } catch (err: any) {
      showNotice(err.message || 'Failed to update registration status', true);
    }
  };

  const handleDeleteRegistration = (id: string) => {
    setConfirmDialog({
      title: 'Delete Event Registration',
      message: `Permanently delete registration ${id}? This action cannot be undone.`,
      confirmLabel: 'Delete Registration',
      isDanger: true,
      onConfirm: async () => {
        try {
          await deleteProjectRegistrationApi(id);
          showNotice('Registration record deleted');
          await loadData();
          if (onDataUpdated) onDataUpdated();
        } catch (err: any) {
          showNotice(err.message || 'Delete failed', true);
        }
      },
    });
  };

  const handleAddVolunteerSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!volFullName.trim() || !volEmail.trim() || !volPhone.trim()) {
      showNotice('Please enter Full Name, Email, and Contact Number', true);
      return;
    }
    setIsSubmittingVolunteer(true);
    try {
      await submitJoinApplication({
        fullName: volFullName.trim(),
        email: volEmail.trim(),
        phone: volPhone.trim(),
        roleType: volRoleType,
        occupation: volOccupation,
        department: volDepartment.trim() || 'General',
        collegeId: volCollegeId.trim() || 'N/A',
        yearOfStudy: volYear.trim() || 'N/A',
        bloodGroup: volBloodGroup,
        city: volCity.trim() || 'Sivakasi',
        skills: volSkills.trim() || 'Community Outreach',
        availability: volAvailability,
        preferredDomain: volDomain,
        message: volMessage.trim(),
        status: volStatus,
      });
      showNotice('Volunteer added successfully!');
      setVolFullName('');
      setVolEmail('');
      setVolPhone('');
      setVolDepartment('');
      setVolCollegeId('');
      setVolYear('');
      setVolCity('');
      setVolSkills('');
      setVolMessage('');
      setShowAddVolunteer(false);
      await loadData();
      if (onDataUpdated) onDataUpdated();
    } catch (err: any) {
      showNotice(err.message || 'Failed to add volunteer', true);
    } finally {
      setIsSubmittingVolunteer(false);
    }
  };

  // Inquiry Actions
  const handleUpdateInquiryStatus = async (id: string, status: string) => {
    try {
      await updateInquiryStatusApi(id, status);
      showNotice(`Inquiry marked as ${status}`);
      await loadData();
      if (onDataUpdated) onDataUpdated();
    } catch (err: any) {
      showNotice(err.message || 'Update failed', true);
    }
  };

  const handleDeleteInquiry = (id: string) => {
    setConfirmDialog({
      title: 'Delete Inquiry',
      message: 'Are you sure you want to permanently delete this inquiry message?',
      confirmLabel: 'Delete Inquiry',
      isDanger: true,
      onConfirm: async () => {
        try {
          await deleteInquiryApi(id);
          showNotice('Inquiry removed');
          await loadData();
          if (onDataUpdated) onDataUpdated();
        } catch (err: any) {
          showNotice(err.message || 'Delete failed', true);
        }
      },
    });
  };

  // Donation Actions
  const handleDeleteDonation = (receiptNo: string) => {
    setConfirmDialog({
      title: 'Delete Donation Record',
      message: `Void and permanently delete donation record ${receiptNo}?`,
      confirmLabel: 'Delete Record',
      isDanger: true,
      onConfirm: async () => {
        try {
          await deleteDonationApi(receiptNo);
          showNotice('Donation record deleted');
          await loadData();
          if (onDataUpdated) onDataUpdated();
        } catch (err: any) {
          showNotice(err.message || 'Delete failed', true);
        }
      },
    });
  };

  const handleAddDonationSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const numericAmt = Number(donAmount);
    if (!donName.trim() || !donEmail.trim() || !numericAmt || numericAmt < 50) {
      showNotice('Please enter Donor Name, Email, and valid Amount (minimum ₹50)', true);
      return;
    }
    setIsSubmittingDonation(true);
    try {
      await submitDonation({
        donorName: donName.trim(),
        email: donEmail.trim(),
        phone: donPhone.trim() || 'Not provided',
        pan: donPan.trim().toUpperCase(),
        amount: numericAmt,
        cause: donCause || 'Child Education & Vidhya Connect',
        paymentMethod: donPaymentMethod,
        transactionId: donTxnId.trim(),
      });
      showNotice('Donation recorded and receipt generated!');
      setDonName('');
      setDonEmail('');
      setDonPhone('');
      setDonPan('');
      setDonAmount('1000');
      setDonTxnId('');
      setShowAddDonation(false);
      await loadData();
      if (onDataUpdated) onDataUpdated();
    } catch (err: any) {
      showNotice(err.message || 'Failed to add donation', true);
    } finally {
      setIsSubmittingDonation(false);
    }
  };

  // Date Range Filter Helpers
  const getLocalDateKey = (isoStr?: string): string => {
    if (!isoStr) return '';
    const d = new Date(isoStr);
    if (Number.isNaN(d.getTime())) return '';
    const yyyy = d.getFullYear();
    const mm = String(d.getMonth() + 1).padStart(2, '0');
    const dd = String(d.getDate()).padStart(2, '0');
    return `${yyyy}-${mm}-${dd}`;
  };

  const matchesDateRange = (isoStr: string | undefined, startDate: string, endDate: string): boolean => {
    if (!startDate && !endDate) return true;
    const key = getLocalDateKey(isoStr);
    if (!key) return false;
    if (startDate && key < startDate) return false;
    if (endDate && key > endDate) return false;
    return true;
  };

  const formatFilterDateDisplay = (yyyyMmDd: string): string => {
    if (!yyyyMmDd) return '';
    const [y, m, d] = yyyyMmDd.split('-').map(Number);
    if (!y || !m || !d) return yyyyMmDd;
    return new Date(y, m - 1, d).toLocaleDateString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    });
  };

  const getDateRangeDisplayLabel = (startDate: string, endDate: string): string => {
    if (startDate && endDate) {
      return `${formatFilterDateDisplay(startDate)} to ${formatFilterDateDisplay(endDate)}`;
    }
    if (startDate) return `From ${formatFilterDateDisplay(startDate)}`;
    if (endDate) return `Up to ${formatFilterDateDisplay(endDate)}`;
    return 'All Dates';
  };

  const getDateRangeFileTag = (startDate: string, endDate: string): string => {
    if (startDate && endDate) return `${startDate}_to_${endDate}`;
    if (startDate) return `from_${startDate}`;
    if (endDate) return `upto_${endDate}`;
    return new Date().toISOString().slice(0, 10);
  };

  const downloadCsvBlob = (csvString: string, filename: string) => {
    const blob = new Blob(['\uFEFF' + csvString], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', filename);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  // Calculations for KPI Cards
  const totalDonationSum = adminData?.donationRecords?.reduce((acc, curr) => acc + (Number(curr.amount) || 0), 0) || 0;
  const pendingVolunteersCount = adminData?.volunteerApplications?.filter((v) => v.status.toLowerCase().includes('pending')).length || 0;
  const newInquiriesCount = adminData?.contactMessages?.filter((m) => m.status.toLowerCase() === 'new').length || 0;

  // Filtered Volunteers List (includes Join Us submissions & source)
  const filteredVolunteers = (adminData?.volunteerApplications || []).filter((v) => {
    const q = volunteerSearch.toLowerCase();
    const matchSearch =
      v.fullName.toLowerCase().includes(q) ||
      v.email.toLowerCase().includes(q) ||
      v.phone.includes(volunteerSearch) ||
      (v.roleType && v.roleType.toLowerCase().includes(q)) ||
      (v.city && v.city.toLowerCase().includes(q)) ||
      (v.heardFrom && v.heardFrom.toLowerCase().includes(q)) ||
      (v.collegeId && v.collegeId.toLowerCase().includes(q)) ||
      (v.bloodGroup && v.bloodGroup.toLowerCase().includes(q));

    const matchDept = volunteerDeptFilter === 'All' || (v.department && v.department.toLowerCase().includes(volunteerDeptFilter.toLowerCase()));
    const matchStatus = volunteerStatusFilter === 'All' || v.status.toLowerCase().includes(volunteerStatusFilter.toLowerCase());
    const matchDate = matchesDateRange(v.joinedAt, volunteerStartDate, volunteerEndDate);

    return matchSearch && matchDept && matchStatus && matchDate;
  });

  // Filtered Project / Event Registrations (Search + Project + Date Range)
  const filteredRegistrations: ProjectRegistrationRecord[] = (adminData?.projectRegistrations || []).filter((reg) => {
    const q = registrationSearch.toLowerCase();
    const matchSearch =
      !q ||
      reg.fullName.toLowerCase().includes(q) ||
      reg.phone.includes(registrationSearch) ||
      reg.email.toLowerCase().includes(q) ||
      reg.projectTitle.toLowerCase().includes(q) ||
      reg.id.toLowerCase().includes(q) ||
      (reg.city && reg.city.toLowerCase().includes(q));
    const matchProj =
      registrationProjectFilter === 'All' || reg.projectTitle === registrationProjectFilter;
    const matchDate = matchesDateRange(reg.registeredAt, registrationStartDate, registrationEndDate);
    return matchSearch && matchProj && matchDate;
  });

  const exportRegistrationsCSV = () => {
    if (!filteredRegistrations.length) {
      showNotice('No registration records found for the selected date range / filter.', true);
      return;
    }
    const customKeys = Array.from(
      new Set(
        filteredRegistrations.flatMap((r) =>
          r.customResponses ? Object.keys(r.customResponses) : []
        )
      )
    );
    const headers = [
      'Reg ID',
      'Event / Project',
      'Participant Name',
      'Members Count',
      'Phone',
      'Email',
      'Age Category',
      'Gender',
      'City',
      'T-Shirt Size',
      'Emergency Contact',
      ...customKeys,
      'Notes',
      'Status',
      'Registered Date',
    ];
    const rows = filteredRegistrations.map((r) => [
      r.id,
      `"${(r.projectTitle || '').replace(/"/g, '""')}"`,
      `"${(r.fullName || '').replace(/"/g, '""')}"`,
      String(Math.max(1, Number(r.membersCount) || 1)),
      r.phone,
      r.email,
      r.ageCategory || '',
      r.gender || '',
      `"${(r.city || '').replace(/"/g, '""')}"`,
      r.tshirtSize || '',
      r.emergencyContact || '',
      ...customKeys.map((k) => {
        const val = r.customResponses?.[k];
        if (val === undefined || val === null) return '';
        return `"${String(val).replace(/"/g, '""')}"`;
      }),
      `"${(r.notes || '').replace(/"/g, '""')}"`,
      r.status,
      r.registeredAt ? new Date(r.registeredAt).toLocaleDateString('en-IN') : '-'
    ]);
    const csvString = [headers.join(','), ...rows.map((e) => e.join(','))].join('\n');
    const fileTag = getDateRangeFileTag(registrationStartDate, registrationEndDate);
    downloadCsvBlob(csvString, `RCE_Registrations_${fileTag}.csv`);
    showNotice(`Exported ${filteredRegistrations.length} registration(s) to CSV.`);
  };

  const exportRegistrationsPDF = () => {
    const records = filteredRegistrations;
    if (!records.length) {
      showNotice('No registration records found for the selected date range / filter.', true);
      return;
    }
    const totalMembersCount = records.reduce(
      (sum, r) => sum + Math.max(1, Number(r.membersCount) || 1),
      0
    );
    const attendedCount = records
      .filter((r) => r.status === 'Attended')
      .reduce((sum, r) => sum + Math.max(1, Number(r.membersCount) || 1), 0);
    const dateLabel = getDateRangeDisplayLabel(registrationStartDate, registrationEndDate);
    const fileTag = getDateRangeFileTag(registrationStartDate, registrationEndDate);

    downloadTableAsPdf({
      filename: `RCE_Registrations_${fileTag}.pdf`,
      orgTitle: adminData?.siteContent?.brand?.name || 'RCE SOCIAL SERVICE CLUB',
      reportTitle: 'Project & Event Registrations Report',
      subtitle: `Project: ${registrationProjectFilter}${registrationSearch ? ` | Search "${registrationSearch}"` : ''}`,
      dateFilterLabel: dateLabel,
      summaryItems: [
        { label: 'Total Submissions', value: `${records.length}` },
        { label: 'Total Members', value: `${totalMembersCount}` },
        { label: 'Attended Headcount', value: `${attendedCount}` },
        { label: 'Date Range', value: dateLabel },
      ],
      columns: [
        { header: 'Reg ID', width: 78, align: 'left' },
        { header: 'Participant', width: 112, align: 'left' },
        { header: 'Project / Event', width: 122, align: 'left' },
        { header: 'Members', width: 52, align: 'center' },
        { header: 'Contact', width: 90, align: 'left' },
        { header: 'Details & Responses', width: 156, align: 'left' },
        { header: 'Status', width: 72, align: 'center' },
        { header: 'Date', width: 82, align: 'center' },
      ],
      rows: records.map((r) => {
        const customPairs =
          r.customResponses && Object.keys(r.customResponses).length > 0
            ? Object.entries(r.customResponses)
                .map(([k, v]) => `${k.replace(/_/g, ' ')}: ${typeof v === 'boolean' ? (v ? 'Yes' : 'No') : String(v)}`)
                .join(' | ')
            : [
                r.ageCategory,
                r.gender,
                r.city,
                r.tshirtSize && r.tshirtSize !== 'Not Applicable' ? `Tee: ${r.tshirtSize}` : '',
              ]
                .filter(Boolean)
                .join(' • ');

        return [
          r.id,
          `${r.fullName}\n${r.email}`,
          r.projectTitle || '-',
          String(Math.max(1, Number(r.membersCount) || 1)),
          r.phone,
          customPairs || '-',
          r.status,
          r.registeredAt
            ? new Date(r.registeredAt).toLocaleDateString('en-IN', {
                day: '2-digit',
                month: 'short',
                year: 'numeric',
              })
            : '-',
        ];
      }),
      footerTotalRow: [
        'TOTAL',
        `${records.length} Entries`,
        '',
        `${totalMembersCount}`,
        '',
        `Attended: ${attendedCount}`,
        '',
        '',
      ],
    });
    showNotice(`Downloaded PDF with ${records.length} registration record(s).`);
  };

  // Filtered Donations List
  const filteredDonations = (adminData?.donationRecords || []).filter((d) => {
    const q = donationSearch.toLowerCase();
    const matchSearch =
      !q ||
      d.donorName.toLowerCase().includes(q) ||
      d.receiptNo.toLowerCase().includes(q) ||
      d.pan.toLowerCase().includes(q) ||
      d.cause.toLowerCase().includes(q);
    const matchDate = matchesDateRange(d.timestamp, donationStartDate, donationEndDate);
    return matchSearch && matchDate;
  });

  // CSV & PDF Exporters (Date-Filtered)
  const exportVolunteersCSV = (exportAll = false) => {
    const records = exportAll ? (adminData?.volunteerApplications || []) : filteredVolunteers;
    if (!records.length) {
      showNotice('No volunteer records found for the selected date range / filter.', true);
      return;
    }
    const headers = ['ID', 'Full Name', 'Department', 'Student ID', 'Year', 'Blood Group', 'Email', 'Phone', 'Role', 'Skills', 'Availability', 'Domain', 'Heard From', 'Status', 'Joined Date'];
    const rows = records.map((v) => [
      v.id,
      `"${(v.fullName || '').replace(/"/g, '""')}"`,
      `"${(v.department || '').replace(/"/g, '""')}"`,
      v.collegeId || '',
      v.yearOfStudy || '',
      v.bloodGroup || '',
      v.email,
      v.phone,
      v.roleType,
      `"${(v.skills || '').replace(/"/g, '""')}"`,
      `"${(v.availability || '').replace(/"/g, '""')}"`,
      `"${(v.preferredDomain || '').replace(/"/g, '""')}"`,
      `"${(v.heardFrom || 'Not specified').replace(/"/g, '""')}"`,
      v.status,
      v.joinedAt ? new Date(v.joinedAt).toLocaleDateString('en-IN') : '-'
    ]);

    const csvString = [headers.join(','), ...rows.map((e) => e.join(','))].join('\n');
    const fileTag = exportAll ? new Date().toISOString().slice(0, 10) : getDateRangeFileTag(volunteerStartDate, volunteerEndDate);
    downloadCsvBlob(csvString, `RCE_Volunteers_Roster_${fileTag}.csv`);
    showNotice(`Exported ${records.length} volunteer record(s) to CSV.`);
  };

  const exportVolunteersPDF = () => {
    const records = filteredVolunteers;
    if (!records.length) {
      showNotice('No volunteer records found for the selected date range / filter.', true);
      return;
    }
    const approvedCount = records.filter((v) => v.status.toLowerCase().includes('approved')).length;
    const pendingCount = records.filter((v) => v.status.toLowerCase().includes('pending')).length;
    const dateLabel = getDateRangeDisplayLabel(volunteerStartDate, volunteerEndDate);
    const fileTag = getDateRangeFileTag(volunteerStartDate, volunteerEndDate);

    downloadTableAsPdf({
      filename: `RCE_Volunteers_Roster_${fileTag}.pdf`,
      orgTitle: adminData?.siteContent?.brand?.name || 'RCE SOCIAL SERVICE CLUB',
      reportTitle: 'Volunteer & Member Registry Report',
      subtitle: `Filters: Dept (${volunteerDeptFilter}) | Status (${volunteerStatusFilter})${volunteerSearch ? ` | Search "${volunteerSearch}"` : ''}`,
      dateFilterLabel: dateLabel,
      summaryItems: [
        { label: 'Total Records', value: `${records.length} Volunteers` },
        { label: 'Approved Members', value: `${approvedCount}` },
        { label: 'Pending Review', value: `${pendingCount}` },
        { label: 'Date Range', value: dateLabel },
      ],
      columns: [
        { header: 'Ref ID', width: 82, align: 'left' },
        { header: 'Volunteer Name', width: 108, align: 'left' },
        { header: 'Dept / Role', width: 110, align: 'left' },
        { header: 'Blood', width: 50, align: 'center' },
        { header: 'Contact', width: 96, align: 'left' },
        { header: 'Domain', width: 100, align: 'left' },
        { header: 'How Know Us', width: 96, align: 'left' },
        { header: 'Status', width: 74, align: 'center' },
        { header: 'Joined Date', width: 82, align: 'center' },
      ],
      rows: records.map((v) => [
        v.id,
        `${v.fullName}\n${v.email}`,
        `${v.department || v.city || 'General'} (${v.roleType})`,
        v.bloodGroup || 'O+',
        v.phone,
        v.preferredDomain || 'Field Drives',
        v.heardFrom || 'Not specified',
        v.status,
        v.joinedAt
          ? new Date(v.joinedAt).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })
          : '-',
      ]),
      footerTotalRow: ['TOTAL', `${records.length} Volunteers`, `Approved: ${approvedCount}`, '', `Pending: ${pendingCount}`, '', '', '', ''],
    });
    showNotice(`Downloaded PDF with ${records.length} volunteer record(s).`);
  };

  const exportDonationsCSV = () => {
    const records = filteredDonations;
    if (!records.length) {
      showNotice('No donation records found for the selected date range / filter.', true);
      return;
    }
    const headers = ['Receipt No', 'Donor Name', 'Email', 'Phone', 'Amount (INR)', 'PAN', 'City', 'Cause', 'Payment Mode', 'Txn ID', 'How They Found RCE', 'Status', 'Date'];
    const rows = records.map((d) => [
      d.receiptNo,
      `"${(d.donorName || '').replace(/"/g, '""')}"`,
      d.email || '',
      d.phone || '',
      d.amount,
      d.pan || '',
      `"${(d.city || '').replace(/"/g, '""')}"`,
      `"${(d.cause || '').replace(/"/g, '""')}"`,
      d.paymentMethod,
      d.transactionId || '',
      `"${(d.heardFrom || 'Not specified').replace(/"/g, '""')}"`,
      d.status,
      d.timestamp ? new Date(d.timestamp).toLocaleDateString('en-IN') : '-'
    ]);

    const csvString = [headers.join(','), ...rows.map((e) => e.join(','))].join('\n');
    const fileTag = getDateRangeFileTag(donationStartDate, donationEndDate);
    downloadCsvBlob(csvString, `RCE_Donations_Ledger_${fileTag}.csv`);
    showNotice(`Exported ${records.length} donation record(s) to CSV.`);
  };

  const exportDonationsPDF = () => {
    const records = filteredDonations;
    if (!records.length) {
      showNotice('No donation records found for the selected date range / filter.', true);
      return;
    }
    const totalAmount = records.reduce((sum, d) => sum + (Number(d.amount) || 0), 0);
    const dateLabel = getDateRangeDisplayLabel(donationStartDate, donationEndDate);
    const fileTag = getDateRangeFileTag(donationStartDate, donationEndDate);

    downloadTableAsPdf({
      filename: `RCE_Donations_Ledger_${fileTag}.pdf`,
      orgTitle: adminData?.siteContent?.brand?.name || 'RCE SOCIAL SERVICE CLUB',
      reportTitle: 'Donations & Official Receipts Ledger',
      subtitle: donationSearch ? `Search Filter: "${donationSearch}"` : 'Official Donor Receipts & Allocated Causes Statement',
      dateFilterLabel: dateLabel,
      summaryItems: [
        { label: 'Total Receipts', value: `${records.length} Donations` },
        { label: 'Total Amount Raised', value: `INR ${totalAmount.toLocaleString('en-IN')}` },
        { label: 'Date Range', value: dateLabel },
      ],
      columns: [
        { header: 'Receipt No', width: 92, align: 'left' },
        { header: 'Donor Name', width: 114, align: 'left' },
        { header: 'Phone / PAN', width: 96, align: 'left' },
        { header: 'Amount (INR)', width: 80, align: 'right' },
        { header: 'Allocated Cause', width: 152, align: 'left' },
        { header: 'Mode / Txn ID', width: 98, align: 'left' },
        { header: 'Status', width: 72, align: 'center' },
        { header: 'Date', width: 72, align: 'center' },
      ],
      rows: records.map((d) => [
        d.receiptNo,
        `${d.donorName}${d.email ? ` (${d.email})` : ''}`,
        `${d.phone || 'N/A'} | PAN: ${d.pan || 'N/A'}`,
        `INR ${(Number(d.amount) || 0).toLocaleString('en-IN')}`,
        d.cause || 'General Fund',
        `${d.paymentMethod}${d.transactionId ? ` / ${d.transactionId}` : ''}`,
        d.status || 'Verified',
        d.timestamp
          ? new Date(d.timestamp).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })
          : '-',
      ]),
      footerTotalRow: [
        'TOTAL',
        `${records.length} Donors`,
        '',
        `INR ${totalAmount.toLocaleString('en-IN')}`,
        '',
        '',
        '',
        '',
      ],
    });
    showNotice(`Downloaded PDF with ${records.length} donation record(s).`);
  };

  // Filtered Events List
  const filteredEvents = (adminData?.events || []).filter((ev) => {
    const q = eventSearch.toLowerCase().trim();
    const matchSearch =
      !q ||
      ev.title.toLowerCase().includes(q) ||
      (ev.location && ev.location.toLowerCase().includes(q)) ||
      (ev.category && ev.category.toLowerCase().includes(q)) ||
      (ev.leader && ev.leader.toLowerCase().includes(q)) ||
      (ev.chiefGuest && ev.chiefGuest.toLowerCase().includes(q)) ||
      (ev.date && ev.date.includes(q)) ||
      (ev.description && ev.description.toLowerCase().includes(q));

    const matchCategory =
      eventCategoryFilter === 'All' ||
      (ev.category && ev.category.toLowerCase() === eventCategoryFilter.toLowerCase());

    return matchSearch && matchCategory;
  });

  // Counters configuration for clean grid (matches the 3 live counters shown on the public website)
  const counterFields = [
    { label: 'Active Volunteers', val: counterVolunteers, setVal: setCounterVolunteers, icon: <Users size={20} className="text-blue-600" /> },
    { label: 'Educational & Social Drives', val: counterProjects, setVal: setCounterProjects, icon: <Layers size={20} className="text-emerald-600" /> },
    { label: 'Saplings Planted', val: counterTrees, setVal: setCounterTrees, icon: <TreePine size={20} className="text-green-700" /> },
  ];

  // ==============================================================
  // 1. SECURE LOGIN SCREEN
  // ==============================================================
  if (!isAuthenticated) {
    return (
      <div className="admin-login-screen">
        <div className="admin-login-card">
          <div className="admin-login-header">
            <div className="admin-login-brand-lockup">
              <div className="admin-login-logo-wrap">
                <img src="/Rce.logo.png" alt="RCE Logo" className="admin-login-logo-img" />
              </div>
              <div className="admin-login-brand-text">
                <span className="admin-login-brand-title">{brandName || 'RCE'}</span>
                <span className="admin-login-brand-subtitle">ADMIN CONSOLE</span>
              </div>
            </div>
            <p className="admin-login-subtext">Sign in to manage club operations, drives, and content</p>
          </div>

          <form onSubmit={handleLogin} className="admin-login-form">
            <div className="form-group mb-3">
              <label className="input-sublabel">Admin Username</label>
              <div className="admin-input-icon-box">
                <Users size={18} className="text-blue-600" />
                <input
                  type="text"
                  required
                  placeholder="Enter admin username"
                  value={loginUsername}
                  onChange={(e) => setLoginUsername(e.target.value)}
                  className="form-input flex-1"
                />
              </div>
            </div>

            <div className="form-group mb-4">
              <label className="input-sublabel">Security Password</label>
              <div className="admin-input-icon-box">
                <Lock size={18} className="text-blue-600 admin-input-lead-icon" />
                <input
                  type={showLoginPassword ? 'text' : 'password'}
                  required
                  placeholder="Enter administrator password"
                  value={passcode}
                  onChange={(e) => setPasscode(e.target.value)}
                  className="form-input flex-1"
                />
                <button
                  type="button"
                  onClick={() => setShowLoginPassword(!showLoginPassword)}
                  className="admin-password-toggle-btn"
                  title={showLoginPassword ? 'Hide password' : 'Show password'}
                  aria-label={showLoginPassword ? 'Hide password' : 'Show password'}
                >
                  {showLoginPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            {loginError && (
              <div className="status-alert-banner error mb-4">
                <AlertCircle size={16} />
                <span>{loginError}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={loginLoading}
              className="btn-primary w-full btn-large"
            >
              <ShieldCheck size={18} />
              <span>{loginLoading ? 'Verifying...' : 'Sign In to Admin Portal'}</span>
            </button>

            <button
              type="button"
              onClick={handleQuickDemoLogin}
              className="btn-outline w-full text-xs mt-2"
            >
              <span>⚡ One-Click Demo Access</span>
            </button>

            <div className="text-center mt-4">
              <button
                type="button"
                onClick={onBackToWebsite}
                className="text-xs text-blue-700 hover:underline flex items-center justify-center gap-1 mx-auto"
              >
                <ArrowLeft size={13} />
                <span>Return to Public Website</span>
              </button>
            </div>
          </form>
        </div>
      </div>
    );
  }

  // ==============================================================
  // 2. MAIN LOGGED-IN ADMIN CONSOLE
  // ==============================================================
  return (
    <div className={`admin-standalone-wrapper ${sidebarCollapsed ? 'sidebar-collapsed' : ''}`}>
      {/* Floating Toast Notification (Fixed overlay - will never disturb layout) */}
      {actionNotice && (
        <div
          className={`admin-floating-notice ${actionNotice.isError ? 'error' : 'success'}`}
          style={{ position: 'fixed', top: 24, right: 24, zIndex: 99999 }}
        >
          {actionNotice.isError ? <AlertCircle size={18} /> : <CheckCircle2 size={18} />}
          <span className="flex-1 text-sm">{actionNotice.text}</span>
          <button
            type="button"
            onClick={() => setActionNotice(null)}
            className="text-white/80 hover:text-white p-0.5 ml-2 cursor-pointer bg-transparent border-none flex items-center"
            title="Dismiss notice"
          >
            <X size={15} />
          </button>
        </div>
      )}

      {/* Mobile Sidebar Backdrop */}
      {mobileSidebarOpen && (
        <div
          className="admin-sidebar-backdrop"
          onClick={() => setMobileSidebarOpen(false)}
          aria-label="Close navigation"
        />
      )}

      {/* Admin Sidebar */}
      <aside className={`admin-sidebar ${mobileSidebarOpen ? 'mobile-open' : ''} ${sidebarCollapsed ? 'collapsed' : ''}`}>
        {/* Brand */}
        <div className="admin-sidebar-brand">
          <div className="admin-sidebar-brand-group">
            <div
              className="admin-sidebar-logo-wrap"
              onClick={() => {
                if (sidebarCollapsed) setSidebarCollapsed(false);
              }}
              title={sidebarCollapsed ? 'Click to expand sidebar' : undefined}
              role={sidebarCollapsed ? 'button' : undefined}
            >
              <img src="/Rce.logo.png" alt="RCE Logo" className="admin-sidebar-logo-img" />
            </div>
            {!sidebarCollapsed && (
              <div className="admin-sidebar-text">
                <h3>{brandName || 'RCE'}</h3>
                <span className="admin-brand-portal-pill">ADMIN PORTAL</span>
              </div>
            )}
          </div>

          {!sidebarCollapsed && (
            <button
              type="button"
              className="admin-sidebar-collapse-btn"
              onClick={() => setSidebarCollapsed(true)}
              title="Collapse sidebar"
              aria-label="Collapse sidebar"
            >
              <PanelLeftClose size={18} />
            </button>
          )}

          <button
            type="button"
            className="admin-sidebar-close-btn"
            onClick={() => setMobileSidebarOpen(false)}
            aria-label="Close admin menu"
          >
            <X size={20} />
          </button>
        </div>

        {/* Grouped Compact Sidebar Nav */}
        <nav className="admin-sidebar-nav">
          <div className="admin-nav-group-label">MAIN</div>
          <button
            type="button"
            className={`admin-nav-item ${activeTab === 'overview' ? 'active' : ''}`}
            onClick={() => { setActiveTab('overview'); setMobileSidebarOpen(false); }}
            title={sidebarCollapsed ? 'Overview' : undefined}
          >
            <div className="flex items-center gap-3">
              <BarChart3 size={18} />
              <span>Overview</span>
            </div>
          </button>

          <div className="admin-nav-group-label">OPERATIONS</div>
          <button
            type="button"
            className={`admin-nav-item ${activeTab === 'volunteers' ? 'active' : ''}`}
            onClick={() => { setActiveTab('volunteers'); setMobileSidebarOpen(false); }}
            title={sidebarCollapsed ? 'Join Us / Volunteers' : undefined}
          >
            <div className="flex items-center gap-3">
              <Users size={18} />
              <span>Join Us / Volunteers</span>
            </div>
          </button>

          <button
            type="button"
            className={`admin-nav-item ${activeTab === 'donations' ? 'active' : ''}`}
            onClick={() => { setActiveTab('donations'); setMobileSidebarOpen(false); }}
            title={sidebarCollapsed ? 'Donations' : undefined}
          >
            <div className="flex items-center gap-3">
              <Heart size={18} />
              <span>Donations</span>
            </div>
          </button>

          <button
            type="button"
            className={`admin-nav-item ${activeTab === 'events' ? 'active' : ''}`}
            onClick={() => { setActiveTab('events'); setMobileSidebarOpen(false); }}
            title={sidebarCollapsed ? 'Events & Registrations' : undefined}
          >
            <div className="flex items-center gap-3">
              <Calendar size={18} />
              <span>Events</span>
            </div>
          </button>

          <button
            type="button"
            className={`admin-nav-item ${activeTab === 'projects' ? 'active' : ''}`}
            onClick={() => { setActiveTab('projects'); setMobileSidebarOpen(false); }}
            title={sidebarCollapsed ? 'Projects' : undefined}
          >
            <div className="flex items-center gap-3">
              <Layers size={18} />
              <span>Projects</span>
            </div>
          </button>

          <button
            type="button"
            className={`admin-nav-item ${activeTab === 'inquiries' ? 'active' : ''}`}
            onClick={() => { setActiveTab('inquiries'); setMobileSidebarOpen(false); }}
            title={sidebarCollapsed ? 'Inquiries' : undefined}
          >
            <div className="flex items-center gap-3">
              <Mail size={18} />
              <span>Inquiries</span>
            </div>
          </button>

          <div className="admin-nav-group-label">SITE &amp; MEDIA</div>
          <button
            type="button"
            className={`admin-nav-item ${activeTab === 'media' ? 'active' : ''}`}
            onClick={() => { setActiveTab('media'); setMobileSidebarOpen(false); }}
            title={sidebarCollapsed ? 'Media, Pillars & Daily Activity' : undefined}
          >
            <div className="flex items-center gap-3">
              <Tv size={18} />
              <span>Media &amp; Club</span>
            </div>
          </button>

          <button
            type="button"
            className={`admin-nav-item ${activeTab === 'settings' ? 'active' : ''}`}
            onClick={() => { setActiveTab('settings'); setMobileSidebarOpen(false); }}
            title={sidebarCollapsed ? 'Website Settings & Counters' : undefined}
          >
            <div className="flex items-center gap-3">
              <Settings size={18} />
              <span>Settings</span>
            </div>
          </button>
        </nav>

        {/* Sidebar Footer */}
        <div className="admin-sidebar-footer">
          <button
            type="button"
            onClick={() => { setMobileSidebarOpen(false); handleLogout(); }}
            className="admin-logout-btn w-full"
            title={sidebarCollapsed ? 'Log Out' : undefined}
          >
            <LogOut size={16} />
            <span>Log Out</span>
          </button>
        </div>
      </aside>

      {/* Main Viewport */}
      <main className={`admin-main-viewport ${sidebarCollapsed ? 'sidebar-collapsed' : ''}`}>
        {/* Top Header Bar */}
        <header className="admin-topbar">
          <div className="admin-topbar-brand-group">
            <button
              type="button"
              className="admin-mobile-menu-toggle"
              onClick={() => setMobileSidebarOpen(!mobileSidebarOpen)}
              aria-label="Toggle navigation"
            >
              <Menu size={20} />
            </button>
            {sidebarCollapsed && (
              <button
                type="button"
                className="admin-desktop-sidebar-toggle"
                onClick={() => setSidebarCollapsed(false)}
                title="Expand sidebar"
                aria-label="Expand sidebar"
              >
                <PanelLeftOpen size={19} />
              </button>
            )}
            <div className="admin-topbar-title">
              <h2>
                {activeTab === 'overview' && (
                  <>
                    <span className="admin-title-desktop">Executive Performance Overview</span>
                    <span className="admin-title-mobile">Overview</span>
                  </>
                )}
                {activeTab === 'settings' && (
                  <>
                    <span className="admin-title-desktop">Website Settings & Live Counters</span>
                    <span className="admin-title-mobile">Settings</span>
                  </>
                )}
                {activeTab === 'media' && mediaSubTab === 'videos' && (
                  <>
                    <span className="admin-title-desktop">YouTube Videos & Impact Media Showcase</span>
                    <span className="admin-title-mobile">YouTube Videos</span>
                  </>
                )}
                {activeTab === 'media' && mediaSubTab === 'gallery' && (
                  <>
                    <span className="admin-title-desktop">Public Photo Gallery</span>
                    <span className="admin-title-mobile">Photo Gallery</span>
                  </>
                )}
                {activeTab === 'media' && mediaSubTab === 'stories' && (
                  <>
                    <span className="admin-title-desktop">Voices of Change & Stories</span>
                    <span className="admin-title-mobile">Testimonials</span>
                  </>
                )}
                {activeTab === 'media' && mediaSubTab === 'pillars' && (
                  <>
                    <span className="admin-title-desktop">RCE Leadership Pillars</span>
                    <span className="admin-title-mobile">RCE Pillars</span>
                  </>
                )}
                {activeTab === 'media' && mediaSubTab === 'activity' && (
                  <>
                    <span className="admin-title-desktop">Daily Activity &amp; Routine Schedule</span>
                    <span className="admin-title-mobile">Activity</span>
                  </>
                )}
                {activeTab === 'media' && mediaSubTab === 'achievements' && (
                  <>
                    <span className="admin-title-desktop">RCE Achievements &amp; Honors</span>
                    <span className="admin-title-mobile">Achievements</span>
                  </>
                )}
                {activeTab === 'events' && eventsSubTab === 'events' && (
                  <>
                    <span className="admin-title-desktop">Events &amp; Drives</span>
                    <span className="admin-title-mobile">Events</span>
                  </>
                )}
                {activeTab === 'events' && eventsSubTab === 'monthly' && (
                  <>
                    <span className="admin-title-desktop">Monthly Constant Events Carousel</span>
                    <span className="admin-title-mobile">Monthly Events</span>
                  </>
                )}
                {activeTab === 'projects' && projectsSubTab === 'projects' && (
                  <>
                    <span className="admin-title-desktop">Flagship Causes &amp; Projects</span>
                    <span className="admin-title-mobile">Projects</span>
                  </>
                )}
                {activeTab === 'projects' && projectsSubTab === 'registrations' && (
                  <>
                    <span className="admin-title-desktop">Project &amp; Marathon Registrations</span>
                    <span className="admin-title-mobile">Registrations</span>
                  </>
                )}
                {activeTab === 'volunteers' && (
                  <>
                    <span className="admin-title-desktop">Join Us &amp; Volunteer Registry</span>
                    <span className="admin-title-mobile">Join Us</span>
                  </>
                )}
                {activeTab === 'donations' && (
                  <>
                    <span className="admin-title-desktop">Donations & Official Receipts</span>
                    <span className="admin-title-mobile">Donations</span>
                  </>
                )}
                {activeTab === 'inquiries' && (
                  <>
                    <span className="admin-title-desktop">Citizen Messages & Inquiries</span>
                    <span className="admin-title-mobile">Inquiries</span>
                  </>
                )}
              </h2>
            </div>
          </div>

          <div className="admin-topbar-actions">
            <button
              type="button"
              onClick={loadData}
              disabled={loading}
              className="btn-outline btn-admin-top"
              title="Refresh all data"
            >
              <RefreshCw size={15} className={loading ? 'spin-icon' : ''} />
              <span className="admin-btn-text">{loading ? 'Refreshing...' : 'Refresh'}</span>
            </button>

            <button
              type="button"
              onClick={onBackToWebsite}
              className="btn-primary btn-admin-top"
              title="Open public website"
            >
              <ExternalLink size={15} />
              <span className="admin-btn-text">Live Site ↗</span>
            </button>
          </div>
        </header>

        {activeTab === 'events' && (
          <div className="admin-cms-subnav-wrapper admin-subnav-standalone">
            <div className="admin-cms-subnav">
              <button
                type="button"
                className={`cms-subnav-btn ${eventsSubTab === 'events' ? 'active' : ''}`}
                onClick={() => setEventsSubTab('events')}
              >
                <span className="flex items-center gap-2"><Calendar size={15} /> Events</span>
              </button>
              <button
                type="button"
                className={`cms-subnav-btn ${eventsSubTab === 'monthly' ? 'active' : ''}`}
                onClick={() => setEventsSubTab('monthly')}
              >
                <span className="flex items-center gap-2"><Repeat size={15} /> Monthly Carousel</span>
              </button>
            </div>
          </div>
        )}

        {activeTab === 'projects' && (
          <div className="admin-cms-subnav-wrapper admin-subnav-standalone">
            <div className="admin-cms-subnav">
              <button
                type="button"
                className={`cms-subnav-btn ${projectsSubTab === 'projects' ? 'active' : ''}`}
                onClick={() => setProjectsSubTab('projects')}
              >
                <span className="flex items-center gap-2"><Layers size={15} /> Projects</span>
              </button>
              <button
                type="button"
                className={`cms-subnav-btn ${projectsSubTab === 'registrations' ? 'active' : ''}`}
                onClick={() => setProjectsSubTab('registrations')}
              >
                <span className="flex items-center gap-2"><ClipboardCheck size={15} /> Registrations</span>
              </button>
            </div>
          </div>
        )}

        {activeTab === 'media' && (
          <div className="admin-cms-subnav-wrapper admin-subnav-standalone">
            <div className="admin-cms-subnav">
              <button
                type="button"
                className={`cms-subnav-btn ${mediaSubTab === 'videos' ? 'active' : ''}`}
                onClick={() => setMediaSubTab('videos')}
              >
                <span className="flex items-center gap-2"><Tv size={15} /> YouTube Videos</span>
              </button>
              <button
                type="button"
                className={`cms-subnav-btn ${mediaSubTab === 'gallery' ? 'active' : ''}`}
                onClick={() => setMediaSubTab('gallery')}
              >
                <span className="flex items-center gap-2"><ImageIcon size={15} /> Photo Gallery</span>
              </button>
              <button
                type="button"
                className={`cms-subnav-btn ${mediaSubTab === 'stories' ? 'active' : ''}`}
                onClick={() => setMediaSubTab('stories')}
              >
                <span className="flex items-center gap-2"><Quote size={15} /> Testimonials</span>
              </button>
              <button
                type="button"
                className={`cms-subnav-btn ${mediaSubTab === 'pillars' ? 'active' : ''}`}
                onClick={() => setMediaSubTab('pillars')}
              >
                <span className="flex items-center gap-2"><Crown size={15} /> RCE Pillars</span>
              </button>
              <button
                type="button"
                className={`cms-subnav-btn ${mediaSubTab === 'activity' ? 'active' : ''}`}
                onClick={() => setMediaSubTab('activity')}
              >
                <span className="flex items-center gap-2"><ActivityIcon size={15} /> Daily Activity</span>
              </button>
              <button
                type="button"
                className={`cms-subnav-btn ${mediaSubTab === 'achievements' ? 'active' : ''}`}
                onClick={() => setMediaSubTab('achievements')}
              >
                <span className="flex items-center gap-2"><Trophy size={15} /> Achievements</span>
              </button>
            </div>
          </div>
        )}

        {/* ==============================================================
            TAB: OVERVIEW
           ============================================================== */}
        {activeTab === 'overview' && (
          <div className="admin-content-view">
            {/* KPI Cards Grid */}
            <div className="admin-kpi-grid">
              <div className="admin-kpi-card gold-border">
                <div className="kpi-icon-wrap gold">
                  <Users size={22} />
                </div>
                <div className="kpi-info">
                  <span className="kpi-label">Join Us / Volunteers</span>
                  <h3 className="kpi-value">{adminData?.volunteerApplications?.length || 0}</h3>
                  <span className="kpi-subtext text-emerald-600 font-semibold">
                    +{pendingVolunteersCount} Pending Review
                  </span>
                </div>
              </div>

              <div className="admin-kpi-card emerald-border">
                <div className="kpi-icon-wrap green">
                  <Heart size={22} />
                </div>
                <div className="kpi-info">
                  <span className="kpi-label">Donations Raised</span>
                  <h3 className="kpi-value">₹{totalDonationSum.toLocaleString('en-IN')}</h3>
                  <span className="kpi-subtext">Across {adminData?.donationRecords?.length || 0} Donors</span>
                </div>
              </div>

              <div className="admin-kpi-card blue-border">
                <div className="kpi-icon-wrap blue">
                  <Calendar size={22} />
                </div>
                <div className="kpi-info">
                  <span className="kpi-label">Active Drives</span>
                  <h3 className="kpi-value">{adminData?.events?.length || 0}</h3>
                  <span className="kpi-subtext">{adminData?.projects?.length || 0} Flagship Causes</span>
                </div>
              </div>

              <div className="admin-kpi-card purple-border">
                <div className="kpi-icon-wrap purple">
                  <Mail size={22} />
                </div>
                <div className="kpi-info">
                  <span className="kpi-label">Inquiries</span>
                  <h3 className="kpi-value">{adminData?.contactMessages?.length || 0}</h3>
                  <span className="kpi-subtext text-blue-600 font-semibold">
                    {newInquiriesCount} Require Action
                  </span>
                </div>
              </div>
            </div>

            {/* Quick Actions & Recent Activity Feed */}
            <div className="admin-overview-grid">
              {/* Quick Actions */}
              <div className="admin-box">
                <h3 className="admin-box-title">⚡ Quick Management Actions</h3>
                <div className="admin-quick-actions-list">
                  <button
                    type="button"
                    onClick={() => setActiveTab('volunteers')}
                    className="admin-action-tile"
                  >
                    <Users size={20} className="text-blue-600" />
                    <div>
                      <strong>Manage Volunteers</strong>
                      <p>Review new student registrations and assign domains</p>
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => setActiveTab('events')}
                    className="admin-action-tile"
                  >
                    <Calendar size={20} className="text-emerald-700" />
                    <div>
                      <strong>Schedule a Drive</strong>
                      <p>Publish upcoming community, health, or clean-up drives</p>
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => setActiveTab('settings')}
                    className="admin-action-tile"
                  >
                    <Settings size={20} className="text-blue-700" />
                    <div>
                      <strong>Website Settings & Counters</strong>
                      <p>Edit hero texts, about story, contact info, and live counters</p>
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => exportVolunteersCSV(true)}
                    className="admin-action-tile"
                  >
                    <FileSpreadsheet size={20} className="text-emerald-600" />
                    <div>
                      <strong>Export Volunteer CSV</strong>
                      <p>Download full roster for NAAC/College accreditation</p>
                    </div>
                  </button>
                </div>
              </div>

              {/* Recent Activity Feed */}
              <div className="admin-box">
                <h3 className="admin-box-title">🕒 Recent Submissions Feed</h3>
                <div className="admin-activity-stream">
                  {(adminData?.volunteerApplications || []).slice(0, 3).map((v) => (
                    <div key={v.id} className="activity-item">
                      <div className="activity-icon-badge">
                        <Users size={16} />
                      </div>
                      <div className="activity-body">
                        <div className="activity-header">
                          <strong>{v.fullName}</strong>
                          <span className="activity-time">{v.department || v.roleType}</span>
                        </div>
                        <p>
                          {v.roleType} • {v.city || 'TN'}
                          {v.heardFrom ? ` • Source: ${v.heardFrom}` : ''}
                        </p>
                        <span className={`status-chip ${v.status.toLowerCase().includes('approved') ? 'green' : 'amber'}`}>
                          {v.status}
                        </span>
                      </div>
                    </div>
                  ))}

                  {(adminData?.donationRecords || []).slice(0, 2).map((d) => (
                    <div key={d.receiptNo} className="activity-item">
                      <div className="activity-icon-badge green">
                        <Heart size={16} />
                      </div>
                      <div className="activity-body">
                        <div className="activity-header">
                          <strong>{d.donorName}</strong>
                          <span className="activity-time">₹{d.amount.toLocaleString('en-IN')}</span>
                        </div>
                        <p>Contributed to <i>{d.cause}</i> • #{d.receiptNo}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ==============================================================
            TAB: VOLUNTEERS
           ============================================================== */}
        {activeTab === 'volunteers' && (
          <div className="admin-content-view">
            <div className="admin-toolbar">
              <div className="admin-search-wrapper">
                <Search size={18} className="text-slate-400" />
                <input
                  type="text"
                  placeholder="Search by Name, Phone, Role, How Know Us..."
                  value={volunteerSearch}
                  onChange={(e) => setVolunteerSearch(e.target.value)}
                  className="admin-search-input"
                />
              </div>

              <div className="admin-filter-group">
                <select
                  value={volunteerDeptFilter}
                  onChange={(e) => setVolunteerDeptFilter(e.target.value)}
                  className="admin-select"
                >
                  <option value="All">All Departments</option>
                  {Array.from(
                    new Set(
                      (adminData?.volunteerApplications || [])
                        .map((v) => (v.department || '').trim())
                        .filter(Boolean)
                    )
                  ).map((dept) => (
                    <option key={dept} value={dept}>
                      {dept}
                    </option>
                  ))}
                </select>

                <select
                  value={volunteerStatusFilter}
                  onChange={(e) => setVolunteerStatusFilter(e.target.value)}
                  className="admin-select"
                >
                  <option value="All">All Statuses</option>
                  <option value="Approved">Approved</option>
                  <option value="Pending">Pending Review</option>
                  <option value="Rejected">Rejected</option>
                </select>

                <div className="admin-date-range-pill" title="Filter & Export Volunteers by Joined Date">
                  <Calendar size={14} className="text-amber-700 flex-shrink-0" />
                  <input
                    type="date"
                    value={volunteerStartDate}
                    max={volunteerEndDate || undefined}
                    onChange={(e) => setVolunteerStartDate(e.target.value)}
                    className="admin-date-input"
                    aria-label="Volunteers From Date"
                    title="From Date"
                  />
                  <span className="admin-date-sep">to</span>
                  <input
                    type="date"
                    value={volunteerEndDate}
                    min={volunteerStartDate || undefined}
                    onChange={(e) => setVolunteerEndDate(e.target.value)}
                    className="admin-date-input"
                    aria-label="Volunteers To Date"
                    title="To Date"
                  />
                  {(volunteerStartDate || volunteerEndDate) && (
                    <button
                      type="button"
                      onClick={() => { setVolunteerStartDate(''); setVolunteerEndDate(''); }}
                      className="admin-date-clear-btn"
                      title="Clear date filter"
                      aria-label="Clear volunteer date filter"
                    >
                      <X size={13} />
                    </button>
                  )}
                </div>

                <div className="admin-toolbar-btn-group">
                  <button
                    type="button"
                    onClick={() => exportVolunteersCSV(false)}
                    className="btn-outline btn-admin-top"
                    title="Export Filtered Volunteers to CSV"
                  >
                    <Download size={14} />
                    <span>Export CSV</span>
                  </button>

                  <button
                    type="button"
                    onClick={exportVolunteersPDF}
                    className="btn-outline btn-admin-top btn-admin-pdf"
                    title="Download Filtered Volunteers as PDF"
                  >
                    <FileText size={14} />
                    <span>Download PDF</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setShowAddVolunteer(true)}
                    className="btn-primary btn-admin-top"
                    title="Add Volunteer"
                  >
                    <UserPlus size={14} />
                    <span>Add Volunteer</span>
                  </button>
                </div>
              </div>
            </div>

            <div className="admin-card-table-wrap">
              <table className="admin-data-table">
                <thead>
                  <tr>
                    <th>Ref ID</th>
                    <th>Volunteer Name</th>
                    <th>Profile & Dept</th>
                    <th>Blood</th>
                    <th>Contact</th>
                    <th>Domain</th>
                    <th>How Know Us</th>
                    <th>Status</th>
                    <th className="text-center">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredVolunteers.length === 0 ? (
                    <tr>
                      <td colSpan={9} className="text-center py-8 text-slate-500">
                        No volunteer records matching current filter.
                      </td>
                    </tr>
                  ) : (
                    filteredVolunteers.map((vol) => (
                      <tr key={vol.id}>
                        <td className="whitespace-nowrap">
                          <span className="admin-code-badge">{vol.id}</span>
                          {vol.joinedAt && (
                            <span className="text-[10px] text-stone-500 block mt-0.5 whitespace-nowrap">
                              {new Date(vol.joinedAt).toLocaleDateString('en-IN', {
                                day: '2-digit',
                                month: 'short',
                                year: 'numeric'
                              })}
                            </span>
                          )}
                        </td>
                        <td className="whitespace-nowrap">
                          <div className="font-bold text-slate-900 text-xs whitespace-nowrap">{vol.fullName}</div>
                          <div className="text-[11px] text-slate-500 whitespace-nowrap">{vol.email}</div>
                        </td>
                        <td className="whitespace-nowrap">
                          <div className="text-xs font-semibold text-slate-800 whitespace-nowrap">
                            {vol.occupation || 'Student'} <span className="text-slate-400 font-normal">•</span> <span className="text-[11px] text-slate-500">{vol.department || vol.city || 'General'}</span>
                          </div>
                          <span className="text-[10px] text-blue-700 font-medium whitespace-nowrap">{vol.roleType}</span>
                        </td>
                        <td className="text-center whitespace-nowrap">
                          <span className="blood-group-chip">{vol.bloodGroup || 'O+'}</span>
                        </td>
                        <td className="whitespace-nowrap">
                          <div className="text-xs font-semibold text-slate-900 whitespace-nowrap">
                            <span>{vol.phone}</span>
                          </div>
                        </td>
                        <td className="whitespace-nowrap">
                          <span className="text-xs font-bold text-blue-900 whitespace-nowrap" title={vol.skills || vol.preferredDomain}>
                            {vol.preferredDomain || 'Field Drives'}
                          </span>
                        </td>
                        <td className="whitespace-nowrap">
                          <span
                            className="inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-50 text-emerald-800 border border-emerald-200 max-w-[180px] truncate"
                            title={vol.heardFrom || 'Not specified'}
                          >
                            {vol.heardFrom || 'Not specified'}
                          </span>
                        </td>
                        <td className="text-center whitespace-nowrap">
                          <span
                            className={`status-chip ${
                              vol.status.toLowerCase().includes('approved')
                                ? 'green'
                                : vol.status.toLowerCase().includes('pending')
                                ? 'amber'
                                : 'red'
                            }`}
                          >
                            {vol.status}
                          </span>
                        </td>
                        <td className="whitespace-nowrap">
                          <div className="admin-action-row justify-center">
                            <button
                              type="button"
                              onClick={() => setSelectedVolunteer(vol)}
                              className="admin-icon-btn blue"
                              title="View Dossier"
                            >
                              <Eye size={15} />
                            </button>
                            {vol.status !== 'Approved' && (
                              <button
                                type="button"
                                onClick={() => handleUpdateVolunteerStatus(vol.id, 'Approved')}
                                className="admin-icon-btn green"
                                title="Approve"
                              >
                                <CheckCircle2 size={15} />
                              </button>
                            )}
                            {vol.status !== 'Rejected' && (
                              <button
                                type="button"
                                onClick={() => handleUpdateVolunteerStatus(vol.id, 'Rejected')}
                                className="admin-icon-btn amber"
                                title="Reject"
                              >
                                <XCircle size={15} />
                              </button>
                            )}
                            <button
                              type="button"
                              onClick={() => handleDeleteVolunteer(vol.id)}
                              className="admin-icon-btn red"
                              title="Delete Record"
                            >
                              <Trash2 size={15} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* ==============================================================
            TAB: DONATIONS & RECEIPTS
           ============================================================== */}
        {activeTab === 'donations' && (
          <div className="admin-content-view">
            <div className="admin-toolbar">
              <div className="admin-search-wrapper">
                <Search size={18} className="text-slate-400" />
                <input
                  type="text"
                  placeholder="Search by Donor, Receipt No, PAN, Cause..."
                  value={donationSearch}
                  onChange={(e) => setDonationSearch(e.target.value)}
                  className="admin-search-input"
                />
              </div>

              <div className="admin-filter-group">
                <div className="admin-date-range-pill" title="Filter & Export Donations by Date">
                  <Calendar size={14} className="text-amber-700 flex-shrink-0" />
                  <input
                    type="date"
                    value={donationStartDate}
                    max={donationEndDate || undefined}
                    onChange={(e) => setDonationStartDate(e.target.value)}
                    className="admin-date-input"
                    aria-label="Donations From Date"
                    title="From Date"
                  />
                  <span className="admin-date-sep">to</span>
                  <input
                    type="date"
                    value={donationEndDate}
                    min={donationStartDate || undefined}
                    onChange={(e) => setDonationEndDate(e.target.value)}
                    className="admin-date-input"
                    aria-label="Donations To Date"
                    title="To Date"
                  />
                  {(donationStartDate || donationEndDate) && (
                    <button
                      type="button"
                      onClick={() => { setDonationStartDate(''); setDonationEndDate(''); }}
                      className="admin-date-clear-btn"
                      title="Clear date filter"
                      aria-label="Clear donation date filter"
                    >
                      <X size={13} />
                    </button>
                  )}
                </div>

                <div className="admin-toolbar-btn-group">
                  <button
                    type="button"
                    onClick={exportDonationsCSV}
                    className="btn-outline btn-admin-top"
                    title="Export Filtered Donations to CSV"
                  >
                    <Download size={14} />
                    <span>Export CSV</span>
                  </button>

                  <button
                    type="button"
                    onClick={exportDonationsPDF}
                    className="btn-outline btn-admin-top btn-admin-pdf"
                    title="Download Filtered Donations as PDF"
                  >
                    <FileText size={14} />
                    <span>Download PDF</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setShowAddDonation(true)}
                    className="btn-primary btn-admin-top"
                    title="Add Donation"
                  >
                    <Heart size={14} />
                    <span>Add Donation</span>
                  </button>
                </div>
              </div>
            </div>

            <div className="admin-card-table-wrap">
              <table className="admin-data-table">
                <thead>
                  <tr>
                    <th>Receipt No</th>
                    <th>Donor Name</th>
                    <th>Contact Phone</th>
                    <th>Amount</th>
                    <th>PAN Card</th>
                    <th>Allocated Cause</th>
                    <th>Payment Mode</th>
                    <th>Date</th>
                    <th className="text-center">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredDonations.length === 0 ? (
                    <tr>
                      <td colSpan={9} className="text-center py-8 text-slate-500">
                        No donation records found.
                      </td>
                    </tr>
                  ) : (
                    filteredDonations.map((d) => (
                      <tr key={d.receiptNo}>
                        <td className="whitespace-nowrap">
                          <span className="admin-code-badge">{d.receiptNo}</span>
                          <span className="text-[10px] text-emerald-700 font-semibold block whitespace-nowrap">Verified Receipt</span>
                        </td>
                        <td className="whitespace-nowrap">
                          <div className="font-bold text-slate-900 text-xs whitespace-nowrap">{d.donorName}</div>
                          <div className="text-[11px] text-slate-500 flex items-center gap-1 mt-0.5 whitespace-nowrap">
                            <Mail size={11} className="text-blue-600 flex-shrink-0" />
                            <span>{d.email || 'No email'}</span>
                          </div>
                        </td>
                        <td className="whitespace-nowrap">
                          <div className="text-xs font-semibold text-slate-900 whitespace-nowrap">
                            <span>{d.phone || 'N/A'}</span>
                          </div>
                        </td>
                        <td className="whitespace-nowrap">
                          <div className="text-sm font-extrabold text-blue-900 whitespace-nowrap">
                            ₹{d.amount.toLocaleString('en-IN')}
                          </div>
                        </td>
                        <td className="whitespace-nowrap">
                          <span className="admin-pan-chip">{d.pan || 'N/A'}</span>
                        </td>
                        <td className="whitespace-nowrap">
                          <span className="text-xs font-semibold text-slate-800 whitespace-nowrap">{d.cause}</span>
                          {d.heardFrom && d.heardFrom !== 'Not specified' && (
                            <div className="text-[10px] text-emerald-700 font-semibold mt-0.5 whitespace-nowrap">
                              Source: {d.heardFrom}
                            </div>
                          )}
                        </td>
                        <td className="whitespace-nowrap">
                          <div className="text-xs font-semibold text-slate-700 whitespace-nowrap">{d.paymentMethod}</div>
                          <div className="text-[10px] font-mono text-slate-400 whitespace-nowrap">{d.transactionId || 'UPI Verified'}</div>
                        </td>
                        <td className="whitespace-nowrap">
                          <span className="text-xs text-slate-500 whitespace-nowrap">
                            {new Date(d.timestamp).toLocaleDateString('en-IN', {
                              day: '2-digit',
                              month: 'short',
                              year: 'numeric'
                            })}
                          </span>
                        </td>
                        <td className="whitespace-nowrap">
                          <div className="admin-action-row justify-center">
                            <button
                              type="button"
                              onClick={() => setSelectedDonation(d)}
                              className="admin-icon-btn blue"
                              title="Print Donation Receipt"
                            >
                              <Printer size={15} />
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDeleteDonation(d.receiptNo)}
                              className="admin-icon-btn red"
                              title="Void Record"
                            >
                              <Trash2 size={15} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* ==============================================================
            TAB: EVENTS & INITIATIVES
           ============================================================== */}
        {activeTab === 'events' && eventsSubTab === 'events' && (
          <div className="admin-content-view">
            {/* Header + Add Toggle Button */}
            <div className="admin-section-header-bar">
              <div>
                <h3 className="admin-section-title">Events ({adminData?.events?.length || 0})</h3>
                <p className="admin-section-subtitle">Upload and showcase completed education programs, ₹5 Paadasaalai centers, Kalvi Melas, and honors</p>
              </div>
              <button
                type="button"
                onClick={() => setShowAddEvent(!showAddEvent)}
                className="btn-primary btn-admin-header-action"
              >
                {showAddEvent ? <ChevronUp size={15} /> : <Calendar size={15} />}
                <span>{showAddEvent ? 'Close Form' : 'Add Event'}</span>
              </button>
            </div>

            {/* Expandable Add Event Form */}
            {showAddEvent && (
              <div className="admin-box mb-6 border-blue-200 bg-blue-50/40">
                <h4 className="font-bold text-slate-900 mb-4 flex items-center gap-2">
                  <Calendar size={18} className="text-blue-600" />
                  <span>Upload New Event</span>
                </h4>
                <form onSubmit={handleAddEvent}>
                  <div className="form-group mb-3">
                    <label className="input-sublabel">Event / Program Title *</label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. மாநில அளவிலான கல்வி மேளா (State-Level Kalvi Mela 2025)"
                      value={eventTitle}
                      onChange={(e) => setEventTitle(e.target.value)}
                      className="form-input"
                    />
                  </div>

                  <div className="form-row-3 mb-3">
                    <div>
                      <label className="input-sublabel">Program Category</label>
                      <input
                        type="text"
                        required
                        placeholder="Type category (e.g. ₹5 Paadasaalai, Kalvi Mela...)"
                        value={eventCategory}
                        onChange={(e) => setEventCategory(e.target.value)}
                        className="form-input"
                        list="event-category-suggestions"
                      />
                      <datalist id="event-category-suggestions">
                        <option value="₹5 Paadasaalai" />
                        <option value="Kalvi Mela" />
                        <option value="Teachers Award" />
                        <option value="Kit Distribution" />
                        <option value="Education Awareness" />
                        <option value="Career Guidance" />
                        <option value="General Education" />
                      </datalist>
                    </div>
                    <div>
                      <label className="input-sublabel">Conducted Date *</label>
                      <input
                        type="date"
                        required
                        value={eventDate}
                        onChange={(e) => setEventDate(e.target.value)}
                        className="form-input"
                      />
                    </div>
                    <div>
                      <label className="input-sublabel">Timing / Duration</label>
                      <input
                        type="text"
                        placeholder="e.g. 05:30 PM - 07:30 PM Daily or 09:30 AM - 04:30 PM"
                        value={eventTime}
                        onChange={(e) => setEventTime(e.target.value)}
                        className="form-input"
                      />
                    </div>
                  </div>

                  <div className="form-row-3 mb-3">
                    <div>
                      <label className="input-sublabel">Location / School / Venue *</label>
                      <input
                        type="text"
                        required
                        placeholder="e.g. Sivakasi & Surrounding Villages, Tamil Nadu"
                        value={eventLocation}
                        onChange={(e) => setEventLocation(e.target.value)}
                        className="form-input"
                      />
                    </div>
                    <div>
                      <label className="input-sublabel">Students / Beneficiaries Impacted *</label>
                      <input
                        type="text"
                        required
                        placeholder="e.g. 1,200+ Students Learning Daily"
                        value={eventStudentsImpacted}
                        onChange={(e) => setEventStudentsImpacted(e.target.value)}
                        className="form-input"
                      />
                    </div>
                    <div>
                      <label className="input-sublabel">Status</label>
                      <select
                        value={eventStatus}
                        onChange={(e) => setEventStatus(e.target.value)}
                        className="form-input"
                      >
                        <option value="Conducted">Conducted / Completed</option>
                        <option value="Ongoing Flagship">Ongoing Flagship Movement</option>
                        <option value="Annual Program">Annual Flagship Program</option>
                        <option value="Upcoming">Upcoming Program</option>
                      </select>
                    </div>
                  </div>

                  <ImageUploadInput
                    label="Event Photograph"
                    value={eventImage}
                    onChange={setEventImage}
                    helpText="Upload photograph for this event from your device (JPG, PNG, WEBP)"
                    previewHeight="160px"
                  />

                  <div className="form-row-2 mb-3">
                    <div>
                      <label className="input-sublabel">Lead Coordinator / Team</label>
                      <input
                        type="text"
                        placeholder="e.g. RCE Paadasaalai Mentors Wing"
                        value={eventLeader}
                        onChange={(e) => setEventLeader(e.target.value)}
                        className="form-input"
                      />
                    </div>
                    <div>
                      <label className="input-sublabel">Chief Guest / Special Dignitaries</label>
                      <input
                        type="text"
                        placeholder="e.g. District Educational Officer (DEO) & Village Leaders"
                        value={eventChiefGuest}
                        onChange={(e) => setEventChiefGuest(e.target.value)}
                        className="form-input"
                      />
                    </div>
                  </div>

                  <div className="form-row-2 mb-3">
                    <div>
                      <label className="input-sublabel">Key Highlights / Milestones (comma-separated)</label>
                      <input
                        type="text"
                        placeholder="e.g. 15 Schools Reached, Free Notebook Bundles, Spoken English Coaching"
                        value={eventHighlights}
                        onChange={(e) => setEventHighlights(e.target.value)}
                        className="form-input"
                      />
                    </div>
                    <div>
                      <label className="input-sublabel">Registration / Form Link (Optional)</label>
                      <input
                        type="url"
                        placeholder="Paste form link (e.g. https://forms.gle/...)"
                        value={eventFormUrl}
                        onChange={(e) => setEventFormUrl(e.target.value)}
                        className="form-input"
                      />
                      {eventFormUrl && eventFormUrl.trim() && (
                        <span className={`text-[11px] mt-1 block font-semibold ${isEventScheduleOver(eventDate, eventStatus) ? "text-blue-700" : "text-emerald-700"}`}>
                          {isEventScheduleOver(eventDate, eventStatus)
                            ? "⚠️ Schedule முடிந்துவிட்டதால் முகப்புப் பக்கத்தில் 'Form Closed / Disabled' என்று தோன்றும்."
                            : "✅ Schedule முடிவடையாததால் முகப்புப் பக்கத்தில் படிவம் Active-ஆக தோன்றும்."}
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="form-group mb-3">
                    <label className="input-sublabel flex items-center justify-between">
                      <span className="flex items-center gap-1.5 font-semibold text-slate-800">
                        <Video size={14} className="text-red-600" />
                        <span>YouTube Video Coverage Link (Optional / விருப்பப்பட்டால்)</span>
                      </span>
                      {eventYoutubeUrl && extractYouTubeId(eventYoutubeUrl) && (
                        <span className="text-xs text-emerald-700 font-semibold flex items-center gap-1">
                          <CheckCircle2 size={12} /> Video ID: {extractYouTubeId(eventYoutubeUrl)}
                        </span>
                      )}
                    </label>
                    <div className="relative">
                      <input
                        type="url"
                        placeholder="Paste YouTube link (e.g. https://www.youtube.com/watch?v=... or https://youtu.be/...)"
                        value={eventYoutubeUrl}
                        onChange={(e) => setEventYoutubeUrl(e.target.value)}
                        className="form-input pr-10"
                      />
                      {eventYoutubeUrl && (
                        <button
                          type="button"
                          onClick={() => setEventYoutubeUrl('')}
                          className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 text-xs px-1.5 py-0.5 rounded"
                          title="Clear link"
                        >
                          ✕
                        </button>
                      )}
                    </div>
                    {eventYoutubeUrl && extractYouTubeId(eventYoutubeUrl) && (
                      <div className="mt-2 p-2.5 bg-slate-50 border border-slate-200 rounded-xl flex items-center gap-3">
                        <img
                          src={`https://img.youtube.com/vi/${extractYouTubeId(eventYoutubeUrl)}/mqdefault.jpg`}
                          alt="YouTube preview"
                          className="w-28 h-16 object-cover rounded-lg border border-slate-300 flex-shrink-0 shadow-sm"
                        />
                        <div className="text-xs text-slate-600">
                          <strong className="text-slate-900 block font-semibold">✅ YouTube Video Attached to Event</strong>
                          <span>This video player will be embedded directly in the event details modal on the live website.</span>
                        </div>
                      </div>
                    )}
                  </div>

                  <div className="form-group mb-4">
                    <label className="input-sublabel">Event Summary & Educational Impact Description *</label>
                    <textarea
                      rows={3}
                      required
                      placeholder="Describe the initiative, student participation, outcomes, and community response..."
                      value={eventDesc}
                      onChange={(e) => setEventDesc(e.target.value)}
                      className="form-input textarea"
                    ></textarea>
                  </div>

                  <div className="flex justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => setShowAddEvent(false)}
                      className="btn-outline"
                    >
                      Cancel
                    </button>
                    <button type="submit" className="btn-primary">
                      <Save size={16} />
                      <span>Publish Event</span>
                    </button>
                  </div>
                </form>
              </div>
            )}

            {/* Search & Category Filter Toolbar */}
            <div className="admin-toolbar mb-4">
              <div className="admin-search-wrapper">
                <Search size={18} className="text-slate-400" />
                <input
                  type="text"
                  placeholder="Search events by Title, Year/Date, Category, Venue, Guests..."
                  value={eventSearch}
                  onChange={(e) => setEventSearch(e.target.value)}
                  className="admin-search-input"
                />
                {eventSearch && (
                  <button
                    type="button"
                    onClick={() => setEventSearch('')}
                    className="text-slate-400 hover:text-slate-600 mr-2 p-1"
                    title="Clear search"
                  >
                    <X size={15} />
                  </button>
                )}
              </div>

              <div className="admin-filter-group">
                <select
                  value={eventCategoryFilter}
                  onChange={(e) => setEventCategoryFilter(e.target.value)}
                  className="admin-select"
                >
                  <option value="All">All Categories</option>
                  {Array.from(new Set((adminData?.events || []).map((e) => e.category?.trim()).filter(Boolean))).map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>

                <div className="admin-stat-pill">
                  Showing: <strong>{filteredEvents.length}</strong> / {adminData?.events?.length || 0}
                </div>
              </div>
            </div>

            {/* Empty Search Results Notice */}
            {filteredEvents.length === 0 && (
              <div className="text-center py-12 text-slate-500 bg-blue-50/50 rounded-xl border border-blue-200/70 p-6 my-4">
                <Search size={36} className="mx-auto text-blue-600/60 mb-2" />
                <h4 className="font-bold text-slate-900 text-base">No events found matching "{eventSearch}"</h4>
                <p className="text-sm text-slate-600 mt-1">Try another keyword, year, or clear your filters.</p>
                <button
                  type="button"
                  onClick={() => {
                    setEventSearch('');
                    setEventCategoryFilter('All');
                  }}
                  className="btn-outline text-xs mt-3 px-3.5 py-1.5"
                >
                  Reset Search & Filters
                </button>
              </div>
            )}

            {/* Events Cards Grid */}
            <div className="admin-cards-grid">
              {filteredEvents.map((ev) => (
                <div key={ev.id} className="admin-event-card">
                  {ev.image && (
                    <div className="mb-3 rounded-lg overflow-hidden border border-slate-200 h-36 w-full">
                      <img
                        src={getSafeImageUrl(ev.image)}
                        alt={ev.title}
                        className="w-full h-full object-cover"
                        referrerPolicy="no-referrer"
                        onError={(e) => { (e.currentTarget as HTMLImageElement).src = 'https://images.unsplash.com/photo-1497633762265-9d179a990aa6?auto=format&fit=crop&w=800&q=80'; }}
                      />
                    </div>
                  )}

                  <div className="flex items-center justify-between mb-2">
                    <span className="event-cat-chip">{ev.category}</span>
                    <span className={`status-chip ${ev.status === 'Completed' || ev.status === 'Conducted' ? 'green' : 'amber'}`}>
                      {ev.status || 'Conducted'}
                    </span>
                  </div>

                  <h4 className="admin-event-card-title">{ev.title}</h4>

                  <div className="admin-event-meta-grid">
                    <span className="meta-pill">📅 {ev.date}</span>
                    <span className="meta-pill bg-blue-50 text-blue-900 font-semibold" title="Attached event photos">
                      📸 {Array.isArray(ev.images) && ev.images.length > 0 ? ev.images.length : (ev.image ? 1 : 0)} photos
                    </span>
                    <span className="meta-pill">📍 {ev.location}</span>
                    <span className="meta-pill text-blue-900 font-bold bg-blue-50">
                      🎓 {ev.studentsImpacted || ev.beneficiaries || 'Students Benefited'}
                    </span>
                  </div>

                  <p className="admin-event-desc line-clamp-2">{ev.description}</p>

                  {ev.highlights && ev.highlights.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 my-2">
                      {ev.highlights.slice(0, 2).map((hl, i) => (
                        <span key={i} className="text-xs bg-slate-100 text-slate-600 px-2 py-0.5 rounded-full line-clamp-1">
                          ✓ {hl}
                        </span>
                      ))}
                    </div>
                  )}

                                    <div className="admin-card-footer-corners">
                    <button
                      type="button"
                      onClick={() => setEditingEvent(ev)}
                      className="admin-corner-btn edit"
                      title="Edit Event"
                    >
                      <Edit3 size={14} />
                      <span>Edit</span>
                    </button>
                    <span className="text-xs text-slate-500 truncate max-w-[150px]">{ev.leader ? `Lead: ${ev.leader}` : 'RCE Team'}</span>
                    <button
                      type="button"
                      onClick={() => handleDeleteEvent(ev.id)}
                      className="admin-corner-btn delete"
                      title="Delete Event"
                    >
                      <Trash2 size={14} />
                      <span>Delete</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ==============================================================
            TAB: PROJECTS & CAUSES
           ============================================================== */}
        {activeTab === 'projects' && projectsSubTab === 'projects' && (
          <div className="admin-content-view">
            {/* Header + Add Toggle Button */}
            <div className="admin-section-header-bar">
              <div>
                <h3 className="admin-section-title">Flagship Initiatives ({adminData?.projects?.length || 0})</h3>
                <p className="admin-section-subtitle">Long-term social causes and community development projects</p>
              </div>
              <button
                type="button"
                onClick={() => setShowAddProject(!showAddProject)}
                className="btn-primary btn-admin-header-action"
              >
                {showAddProject ? <ChevronUp size={15} /> : <Layers size={15} />}
                <span>{showAddProject ? 'Close Form' : 'Add Project'}</span>
              </button>
            </div>

            {/* Expandable Add Project Form */}
            {showAddProject && (
              <div className="admin-box mb-6 border-blue-200 bg-blue-50/40">
                <h4 className="font-bold text-slate-900 mb-4 flex items-center gap-2">
                  <Layers size={18} className="text-blue-600" />
                  <span>Launch New Flagship Social Project</span>
                </h4>
                <form onSubmit={handleAddProject}>
                  <div className="form-group mb-3">
                    <label className="input-sublabel">Project Title *</label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Vidhya Connect: Rural School Mentorship"
                      value={projTitle}
                      onChange={(e) => setProjTitle(e.target.value)}
                      className="form-input"
                    />
                  </div>

                  <div className="form-group mb-3">
                    <label className="input-sublabel">Live Project Purpose (Choose Mode) *</label>
                    <div className="flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={() => setProjActionType('donate')}
                        className={projActionType === 'donate' ? 'btn-primary text-xs px-4 py-2' : 'btn-outline text-xs px-4 py-2'}
                      >
                        💰 Fundraise / Donate for Event
                      </button>
                      <button
                        type="button"
                        onClick={() => setProjActionType('register')}
                        className={projActionType === 'register' ? 'btn-primary text-xs px-4 py-2' : 'btn-outline text-xs px-4 py-2'}
                      >
                        📋 Event Registration (Link)
                      </button>
                    </div>
                  </div>

                  <div className={projActionType === 'donate' ? 'form-row-3 mb-3' : 'form-row-2 mb-3'}>
                    <div>
                      <label className="input-sublabel">Category</label>
                      <select
                        value={projCategory}
                        onChange={(e) => setProjCategory(e.target.value)}
                        className="form-input"
                      >
                        <option value="Marathon">Marathon</option>
                        <option value="Education">Education</option>
                        <option value="Environment">Environment</option>
                        <option value="Healthcare">Healthcare</option>
                        <option value="Relief">Relief & Hunger</option>
                        <option value="Culture & Youth">Culture & Youth</option>
                      </select>
                    </div>
                    {projActionType === 'donate' ? (
                      <>
                        <div>
                          <label className="input-sublabel">Funding Goal (₹) *</label>
                          <input
                            type="number"
                            placeholder="300000"
                            value={projGoal}
                            onChange={(e) => setProjGoal(e.target.value)}
                            className="form-input"
                          />
                        </div>
                        <div>
                          <label className="input-sublabel">Funds Raised So Far (₹)</label>
                          <input
                            type="number"
                            placeholder="0"
                            value={projRaised}
                            onChange={(e) => setProjRaised(e.target.value)}
                            className="form-input"
                          />
                        </div>
                      </>
                    ) : (
                      <div className="flex items-center gap-2 px-3 py-2.5 rounded-lg bg-emerald-50 border border-emerald-200 text-xs font-semibold text-emerald-800">
                        <ClipboardCheck size={15} className="flex-shrink-0" />
                        <span>Uses built-in RCE Registration Form — participants are saved in Event Registrations tab.</span>
                      </div>
                    )}
                  </div>

                  <div className="form-row-2 mb-3">
                    <div>
                      <label className="input-sublabel">Beneficiaries Tag</label>
                      <input
                        type="text"
                        placeholder="1,200+ Students"
                        value={projBeneficiaries}
                        onChange={(e) => setProjBeneficiaries(e.target.value)}
                        className="form-input"
                      />
                    </div>
                    <div>
                      <label className="input-sublabel">Short Tagline</label>
                      <input
                        type="text"
                        placeholder="Empowering rural children through weekly tutoring & kits"
                        value={projTagline}
                        onChange={(e) => setProjTagline(e.target.value)}
                        className="form-input"
                      />
                    </div>
                  </div>

                  <ImageUploadInput
                    label="Project Banner Image"
                    value={projImage}
                    onChange={setProjImage}
                    helpText="Choose cover photo for this cause (JPG, PNG, WEBP)"
                    previewHeight="160px"
                  />

                  <div className="form-group mb-3">
                    <label className="input-sublabel">Highlights (comma separated)</label>
                    <input
                      type="text"
                      placeholder="STEM kits, Weekend classes, Mentorship"
                      value={projHighlights}
                      onChange={(e) => setProjHighlights(e.target.value)}
                      className="form-input"
                    />
                  </div>

                  <div className="form-group mb-4">
                    <label className="input-sublabel">Full Description</label>
                    <textarea
                      rows={2}
                      placeholder="Detailed mission, community impact, and volunteer role..."
                      value={projDesc}
                      onChange={(e) => setProjDesc(e.target.value)}
                      className="form-input textarea"
                    ></textarea>
                  </div>

                  {projActionType === 'register' && (
                    <EventFormBuilder
                      registrationEnabled={projRegistrationEnabled}
                      onToggleRegistration={setProjRegistrationEnabled}
                      allowGroupCount={projAllowGroupCount}
                      onToggleAllowGroupCount={setProjAllowGroupCount}
                      slotsTotal={projSlotsTotal}
                      onChangeSlotsTotal={setProjSlotsTotal}
                      fields={projFormFields}
                      onChangeFields={setProjFormFields}
                    />
                  )}

                  <div className="flex justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => setShowAddProject(false)}
                      className="btn-outline"
                    >
                      Cancel
                    </button>
                    <button type="submit" className="btn-primary">
                      <Save size={16} />
                      <span>Launch Project</span>
                    </button>
                  </div>
                </form>
              </div>
            )}

            {/* Projects Grid */}
            <div className="admin-cards-grid">
              {sortProjectsMarathonFirst(adminData?.projects || []).map((proj) => {
                const mode = getProjectActionType(proj);
                const percent = Math.min(100, Math.round(((proj.raised || 0) / (proj.goal || 1)) * 100));
                return (
                  <div key={proj.id} className="admin-project-card">
                    <img src={getSafeImageUrl(proj.image, 'https://images.unsplash.com/photo-1488521787991-ed7bbaae773c?auto=format&fit=crop&w=800&q=80')} alt={proj.title} className="admin-project-thumb" referrerPolicy="no-referrer" />
                    <div className="admin-project-body">
                      <div className="flex items-center justify-between gap-2 mb-1">
                        <span className="event-cat-chip">{proj.category}</span>
                        <span
                          className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold ${
                            mode === 'register'
                              ? 'bg-emerald-100 text-emerald-800'
                              : 'bg-blue-50 text-blue-700'
                          }`}
                        >
                          {mode === 'register' ? '📋 Event Registration' : '💰 Donate / Fundraise'}
                        </span>
                      </div>

                      <h4 className="admin-project-title">{proj.title}</h4>
                      <p className="admin-project-tagline">{proj.tagline}</p>

                      {mode === 'donate' ? (
                        <>
                          <div className="admin-project-fund-bar">
                            <div className="fund-bar-fill" style={{ width: `${percent}%` }}></div>
                          </div>

                          <div className="admin-project-stats-row">
                            <span>₹{(proj.raised || 0).toLocaleString('en-IN')} ({percent}%)</span>
                            <span>Goal: ₹{(proj.goal || 0).toLocaleString('en-IN')}</span>
                          </div>
                        </>
                      ) : (
                        <div className="py-2 space-y-1.5">
                          <div className="text-xs text-emerald-700 font-semibold flex flex-wrap items-center gap-2">
                            <span>
                              📋 {Array.isArray(proj.formFields) && proj.formFields.length > 0
                                ? `${proj.formFields.length} Custom Form Fields`
                                : 'Built-in RCE Registration Form Active'}
                            </span>
                            {(proj.slotsTotal || 0) > 0 && (
                              <span className="px-2 py-0.5 rounded-full bg-blue-50 text-blue-800 text-[11px] font-bold">
                                🎟️ {proj.slotsBooked || 0} / {proj.slotsTotal} Slots
                              </span>
                            )}
                          </div>
                          <button
                            type="button"
                            onClick={() => {
                              setRegistrationProjectFilter(proj.title);
                              setProjectsSubTab('registrations');
                            }}
                            className="text-[11px] font-bold text-blue-700 hover:underline"
                          >
                            View Registered Details →
                          </button>
                        </div>
                      )}

                      <div className="admin-card-footer-corners">
                        <button
                          type="button"
                          onClick={() => setEditingProject(proj)}
                          className="admin-corner-btn edit"
                          title="Edit Project"
                        >
                          <Edit3 size={14} />
                          <span>Edit</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteProject(proj.id)}
                          className="admin-corner-btn delete"
                          title="Delete Project"
                        >
                          <Trash2 size={14} />
                          <span>Delete</span>
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* ==============================================================
            TAB: INQUIRIES
           ============================================================== */}
        {activeTab === 'inquiries' && (
          <div className="admin-content-view">
            <div className="admin-card-table-wrap">
              <table className="admin-data-table">
                <thead>
                  <tr>
                    <th>Ref ID</th>
                    <th>Sender Name</th>
                    <th>Contact Phone</th>
                    <th>Subject & Purpose</th>
                    <th>Message Details</th>
                    <th>Priority</th>
                    <th>Status</th>
                    <th className="text-center">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {(adminData?.contactMessages || []).length === 0 ? (
                    <tr>
                      <td colSpan={8} className="text-center py-8 text-slate-500">
                        No citizen messages or inquiries found.
                      </td>
                    </tr>
                  ) : (
                    (adminData?.contactMessages || []).map((msg) => (
                      <tr key={msg.id}>
                        <td className="whitespace-nowrap">
                          <span className="admin-code-badge">{msg.id}</span>
                        </td>
                        <td className="whitespace-nowrap">
                          <div className="font-bold text-slate-900 text-xs whitespace-nowrap">{msg.name}</div>
                          <div className="text-[11px] text-slate-500 flex items-center gap-1 mt-0.5 whitespace-nowrap">
                            <Mail size={11} className="text-blue-600 flex-shrink-0" />
                            <a href={`mailto:${msg.email}`} className="hover:underline hover:text-blue-900">
                              {msg.email}
                            </a>
                          </div>
                        </td>
                        <td className="whitespace-nowrap">
                          <div className="text-xs font-semibold text-slate-900 whitespace-nowrap">
                            <span>{msg.phone || 'No phone'}</span>
                          </div>
                        </td>
                        <td className="whitespace-nowrap">
                          <div className="font-semibold text-slate-800 text-xs whitespace-nowrap">{msg.subject}</div>
                          <span className="text-[10px] text-blue-700 whitespace-nowrap">{msg.category || 'General'}</span>
                        </td>
                        <td className="whitespace-nowrap">
                          <p className="text-xs text-slate-600 truncate max-w-[220px] whitespace-nowrap" title={msg.message}>{msg.message}</p>
                        </td>
                        <td className="whitespace-nowrap">
                          <span className={`priority-chip ${msg.priority?.toLowerCase() === 'high' ? 'high' : 'normal'}`}>
                            {msg.priority || 'Normal'}
                          </span>
                        </td>
                        <td className="whitespace-nowrap">
                          <span className={`status-chip ${msg.status?.toLowerCase() === 'resolved' ? 'green' : msg.status?.toLowerCase() === 'in progress' ? 'blue' : 'amber'}`}>
                            {msg.status || 'New'}
                          </span>
                        </td>
                        <td className="whitespace-nowrap">
                          <div className="admin-action-row justify-center">
                            <a
                              href={`mailto:${msg.email}?subject=Re: ${encodeURIComponent(msg.subject)}`}
                              className="admin-icon-btn blue"
                              title="Email Reply"
                            >
                              <Mail size={15} />
                            </a>
                            {msg.status !== 'Resolved' && (
                              <button
                                type="button"
                                onClick={() => handleUpdateInquiryStatus(msg.id, 'Resolved')}
                                className="admin-icon-btn green"
                                title="Mark Resolved"
                              >
                                <CheckCircle2 size={15} />
                              </button>
                            )}
                            <button
                              type="button"
                              onClick={() => handleDeleteInquiry(msg.id)}
                              className="admin-icon-btn red"
                              title="Delete Message"
                            >
                              <Trash2 size={15} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* ==============================================================
            TAB: EVENT & PROJECT REGISTRATIONS
           ============================================================== */}
        {activeTab === 'projects' && projectsSubTab === 'registrations' && (
          <div className="admin-content-view">
            <div className="admin-toolbar">
              <div className="admin-search-wrapper">
                <Search size={18} className="text-slate-400" />
                <input
                  type="text"
                  placeholder="Search by Name, Phone, Event, Reg ID, City..."
                  value={registrationSearch}
                  onChange={(e) => setRegistrationSearch(e.target.value)}
                  className="admin-search-input"
                />
              </div>

              <div className="admin-filter-group">
                <select
                  value={registrationProjectFilter}
                  onChange={(e) => setRegistrationProjectFilter(e.target.value)}
                  className="admin-select"
                >
                  <option value="All">All Registration Projects</option>
                  {Array.from(
                    new Set([
                      ...(adminData?.projects || [])
                        .filter((p) => getProjectActionType(p) === 'register')
                        .map((p) => p.title),
                      ...(adminData?.projectRegistrations || [])
                        .map((r) => r.projectTitle)
                        .filter(Boolean),
                    ])
                  ).map((title) => (
                    <option key={title} value={title}>{title}</option>
                  ))}
                </select>

                <div className="admin-date-range-pill" title="Filter & Export Registrations by Date">
                  <Calendar size={14} className="text-blue-700 flex-shrink-0" />
                  <input
                    type="date"
                    value={registrationStartDate}
                    max={registrationEndDate || undefined}
                    onChange={(e) => setRegistrationStartDate(e.target.value)}
                    className="admin-date-input"
                    aria-label="Registrations From Date"
                    title="From Date"
                  />
                  <span className="admin-date-sep">to</span>
                  <input
                    type="date"
                    value={registrationEndDate}
                    min={registrationStartDate || undefined}
                    onChange={(e) => setRegistrationEndDate(e.target.value)}
                    className="admin-date-input"
                    aria-label="Registrations To Date"
                    title="To Date"
                  />
                  {(registrationStartDate || registrationEndDate) && (
                    <button
                      type="button"
                      onClick={() => { setRegistrationStartDate(''); setRegistrationEndDate(''); }}
                      className="admin-date-clear-btn"
                      title="Clear date filter"
                      aria-label="Clear registration date filter"
                    >
                      <X size={13} />
                    </button>
                  )}
                </div>

                <div className="admin-toolbar-btn-group">
                  <button
                    type="button"
                    onClick={exportRegistrationsCSV}
                    className="btn-outline btn-admin-top"
                    title="Export Filtered Registrations to CSV"
                  >
                    <Download size={14} />
                    <span>Export CSV</span>
                  </button>

                  <button
                    type="button"
                    onClick={exportRegistrationsPDF}
                    className="btn-outline btn-admin-top btn-admin-pdf"
                    title="Download Filtered Registrations as PDF"
                  >
                    <FileText size={14} />
                    <span>Download PDF</span>
                  </button>
                </div>
              </div>
            </div>

            {/* Auto-Count Summary Bar (Option 3) */}
            {(() => {
              const totalForms = filteredRegistrations.length;
              const totalMembers = filteredRegistrations.reduce(
                (sum, r) => sum + Math.max(1, Number(r.membersCount) || 1),
                0
              );
              const attendedMembers = filteredRegistrations
                .filter((r) => r.status === 'Attended')
                .reduce((sum, r) => sum + Math.max(1, Number(r.membersCount) || 1), 0);

              const selectedTargetObj =
                registrationProjectFilter !== 'All'
                  ? (adminData?.projects || []).find((p) => p.title === registrationProjectFilter) ||
                    (adminData?.events || []).find((ev) => ev.title === registrationProjectFilter)
                  : undefined;

              const selectBreakdowns: { label: string; counts: [string, number][] }[] = [];
              if (selectedTargetObj && Array.isArray(selectedTargetObj.formFields)) {
                selectedTargetObj.formFields
                  .filter((f) => f.type === 'select')
                  .slice(0, 2)
                  .forEach((f) => {
                    const map: Record<string, number> = {};
                    filteredRegistrations.forEach((r) => {
                      const val = r.customResponses?.[f.key] ?? r.customResponses?.[f.label];
                      if (val !== undefined && val !== null && String(val).trim() !== '') {
                        const k = String(val);
                        map[k] = (map[k] || 0) + Math.max(1, Number(r.membersCount) || 1);
                      }
                    });
                    const entries = Object.entries(map).sort((a, b) => b[1] - a[1]);
                    if (entries.length > 0) selectBreakdowns.push({ label: f.label, counts: entries });
                  });
              }

              return (
                <div className="admin-reg-summary-bar">
                  <div className="admin-reg-kpi-row">
                    <div className="admin-reg-kpi-card">
                      <span>Submissions:</span>
                      <strong>{totalForms}</strong>
                    </div>
                    <div className="admin-reg-kpi-card primary">
                      <Users size={15} />
                      <span>Total Members Count:</span>
                      <strong>{totalMembers}</strong>
                    </div>
                    <div className="admin-reg-kpi-card emerald">
                      <span>Attended Headcount:</span>
                      <strong>{attendedMembers}</strong>
                    </div>
                    {selectedTargetObj && (selectedTargetObj.slotsTotal || 0) > 0 && (
                      <div className="admin-reg-kpi-card">
                        <span>Slot Capacity:</span>
                        <strong style={{ color: '#1d4ed8' }}>
                          {selectedTargetObj.slotsBooked || totalMembers} / {selectedTargetObj.slotsTotal}
                        </strong>
                      </div>
                    )}
                  </div>

                  {selectBreakdowns.length > 0 && (
                    <div className="admin-reg-breakdown-row">
                      {selectBreakdowns.map((bd) => (
                        <div key={bd.label} className="admin-reg-breakdown-pill">
                          <span>{bd.label}:</span>
                          {bd.counts.map(([opt, cnt]) => (
                            <span key={opt} className="admin-reg-breakdown-chip">
                              {opt} ({cnt})
                            </span>
                          ))}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              );
            })()}

            <div className="admin-card-table-wrap">
              <table className="admin-data-table">
                <thead>
                  <tr>
                    <th>Reg ID</th>
                    <th>Participant Name</th>
                    <th>Event / Project</th>
                    <th>Age &amp; Gender</th>
                    <th>Contact</th>
                    <th>City / T-Shirt</th>
                    <th>Status</th>
                    <th className="text-center">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredRegistrations.length === 0 ? (
                    <tr>
                      <td colSpan={8} className="text-center py-8 text-slate-500">
                        No live event registrations yet. When visitors click "Register Now" and submit the form, their details appear here.
                      </td>
                    </tr>
                  ) : (
                    filteredRegistrations.map((reg) => (
                      <tr key={reg.id}>
                        <td className="whitespace-nowrap">
                          <span className="admin-code-badge">{reg.id}</span>
                          {reg.registeredAt && (
                            <span className="text-[10px] text-stone-500 block mt-0.5 whitespace-nowrap">
                              {new Date(reg.registeredAt).toLocaleDateString('en-IN', {
                                day: '2-digit',
                                month: 'short',
                                year: 'numeric',
                              })}
                            </span>
                          )}
                        </td>
                        <td className="whitespace-nowrap">
                          <div className="font-bold text-slate-900 text-xs whitespace-nowrap flex items-center gap-1.5">
                            <span>{reg.fullName}</span>
                            {(reg.membersCount || 1) > 1 && (
                              <span className="admin-reg-members-tag">
                                +{reg.membersCount} Members
                              </span>
                            )}
                          </div>
                          <div className="text-[11px] text-slate-500 whitespace-nowrap">{reg.email}</div>
                        </td>
                        <td className="whitespace-nowrap">
                          <div className="text-xs font-bold text-blue-900 whitespace-nowrap">{reg.projectTitle}</div>
                          {reg.customResponses && Object.keys(reg.customResponses).length > 0 && (
                            <div className="admin-reg-custom-list">
                              {Object.entries(reg.customResponses).slice(0, 4).map(([k, v]) => (
                                <span
                                  key={k}
                                  className="admin-reg-custom-chip"
                                  title={`${k}: ${String(v)}`}
                                >
                                  {k.replace(/_/g, ' ')}: <strong>{typeof v === 'boolean' ? (v ? 'Yes' : 'No') : String(v)}</strong>
                                </span>
                              ))}
                            </div>
                          )}
                          {reg.notes && (
                            <div className="text-[11px] text-slate-500 truncate max-w-[180px]" title={reg.notes}>
                              {reg.notes}
                            </div>
                          )}
                        </td>
                        <td className="whitespace-nowrap">
                          <div className="text-xs font-semibold text-slate-800 whitespace-nowrap">{reg.ageCategory || 'General'}</div>
                          <div className="text-[11px] text-slate-500 whitespace-nowrap">{reg.gender || '-'}</div>
                        </td>
                        <td className="whitespace-nowrap">
                          <div className="text-xs font-semibold text-slate-900 whitespace-nowrap">{reg.phone}</div>
                          {reg.emergencyContact && (
                            <div className="text-[10px] text-slate-500 whitespace-nowrap">SOS: {reg.emergencyContact}</div>
                          )}
                        </td>
                        <td className="whitespace-nowrap">
                          <div className="text-xs font-medium text-slate-800 whitespace-nowrap">{reg.city || 'Sivakasi'}</div>
                          {reg.tshirtSize && reg.tshirtSize !== 'Not Applicable' && (
                            <span className="inline-block text-[10px] font-bold px-2 py-0.5 rounded-full bg-blue-50 text-blue-700">
                              Tee: {reg.tshirtSize}
                            </span>
                          )}
                        </td>
                        <td className="text-center whitespace-nowrap">
                          <span
                            className={`status-chip ${
                              reg.status === 'Attended'
                                ? 'green'
                                : reg.status === 'Cancelled'
                                ? 'red'
                                : 'blue'
                            }`}
                          >
                            {reg.status}
                          </span>
                        </td>
                        <td className="whitespace-nowrap">
                          <div className="admin-action-row justify-center">
                            {reg.status !== 'Attended' && (
                              <button
                                type="button"
                                onClick={() => handleUpdateRegistrationStatus(reg.id, 'Attended')}
                                className="admin-icon-btn green"
                                title="Mark Attended / Checked-In"
                              >
                                <CheckCircle2 size={15} />
                              </button>
                            )}
                            <button
                              type="button"
                              onClick={() => handleDeleteRegistration(reg.id)}
                              className="admin-icon-btn red"
                              title="Delete Registration"
                            >
                              <Trash2 size={15} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* ==============================================================
            TAB: SETTINGS (WEBSITE CONTENT CMS & LIVE COUNTERS)
           ============================================================== */}
        {activeTab === 'settings' && (
          <div className="admin-content-view">
            {/* Sub-Nav Pills */}
            <div className="admin-cms-subnav-wrapper">
              <div className="admin-cms-subnav">
                <button
                  type="button"
                  className={`cms-subnav-btn ${cmsSubTab === 'hero' ? 'active' : ''}`}
                  onClick={() => setCmsSubTab('hero')}
                >
                  <span>🏷️ Hero Banner</span>
                </button>
                <button
                  type="button"
                  className={`cms-subnav-btn ${cmsSubTab === 'about' ? 'active' : ''}`}
                  onClick={() => setCmsSubTab('about')}
                >
                  <span>📖 About Story</span>
                </button>
                <button
                  type="button"
                  className={`cms-subnav-btn ${cmsSubTab === 'pillars' ? 'active' : ''}`}
                  onClick={() => setCmsSubTab('pillars')}
                >
                  <span>🏛️ 4 Pillars</span>
                </button>
                <button
                  type="button"
                  className={`cms-subnav-btn ${cmsSubTab === 'contact' ? 'active' : ''}`}
                  onClick={() => setCmsSubTab('contact')}
                >
                  <span>📞 Contact & Office</span>
                </button>
                <button
                  type="button"
                  className={`cms-subnav-btn ${cmsSubTab === 'brand' ? 'active' : ''}`}
                  onClick={() => setCmsSubTab('brand')}
                >
                  <span>🛡️ Brand & Legal</span>
                </button>
                <button
                  type="button"
                  className={`cms-subnav-btn ${cmsSubTab === 'counters' ? 'active' : ''}`}
                  onClick={() => setCmsSubTab('counters')}
                >
                  <span>📊 Live Counters</span>
                </button>
                <button
                  type="button"
                  className={`cms-subnav-btn ${cmsSubTab === 'security' ? 'active' : ''}`}
                  onClick={() => setCmsSubTab('security')}
                >
                  <span>🔐 Admin Credentials</span>
                </button>
              </div>
            </div>

            {cmsSubTab === 'counters' ? (
              <div className="admin-box">
                <div className="admin-section-header-bar mb-4">
                  <div>
                    <h3 className="admin-section-title">Home Page Live Counters</h3>
                    <p className="admin-section-subtitle">Real-time stats displayed on the public landing page ribbon</p>
                  </div>
                </div>

                <form onSubmit={handleSaveCounters}>
                  <div className="admin-counters-grid">
                    {counterFields.map((field, idx) => (
                      <div key={idx} className="admin-counter-tile">
                        <div className="counter-tile-header">
                          {field.icon}
                          <span className="counter-tile-label">{field.label}</span>
                        </div>
                        <input
                          type="number"
                          required
                          value={field.val}
                          onChange={(e) => field.setVal(e.target.value)}
                          className="form-input counter-tile-input"
                        />
                      </div>
                    ))}
                  </div>

                  <div className="admin-form-actions">
                    <button type="submit" className="btn-primary btn-large">
                      <CheckCircle2 size={18} />
                      <span>Update Live Counters On Website</span>
                    </button>
                  </div>
                </form>
              </div>
            ) : cmsSubTab === 'security' ? (
              <div className="admin-box">
                <div className="admin-section-header-bar mb-4">
                  <div>
                    <h3 className="admin-section-title flex items-center gap-2">
                      <ShieldCheck size={20} className="text-blue-600" />
                      <span>Admin Account & Login Security</span>
                    </h3>
                    <p className="admin-section-subtitle">
                      Change the username and password used to access this Admin Portal
                    </p>
                  </div>
                </div>

                {securityNotice && (
                  <div className={`status-alert-banner ${securityNotice.isError ? 'error' : 'success'} mb-4`}>
                    {securityNotice.isError ? <AlertCircle size={18} /> : <CheckCircle2 size={18} />}
                    <span>{securityNotice.text}</span>
                  </div>
                )}

                <div className="admin-security-info-box mb-5">
                  <div className="flex items-center gap-3">
                    <div className="p-2.5 rounded-lg bg-blue-500/10 text-blue-600">
                      <Lock size={20} />
                    </div>
                    <div>
                      <div className="text-sm font-bold text-slate-900">
                        Active Administrator Account
                      </div>
                      <div className="text-xs text-slate-600 mt-0.5">
                        Current Login Username: <span className="font-semibold text-blue-700 bg-blue-100/80 px-2 py-0.5 rounded font-mono">{adminData?.adminUsername || newAdminUsername || 'admin'}</span>
                      </div>
                    </div>
                  </div>
                </div>

                <form onSubmit={handleUpdateCredentials} className="admin-security-form max-w-xl">
                  <div className="form-group mb-4">
                    <label className="input-sublabel">
                      Current Password <span className="text-red-500">*</span>
                    </label>
                    <div className="admin-input-icon-box">
                      <Key size={18} className="text-blue-600" />
                      <input
                        type={showSecurityPasswords ? 'text' : 'password'}
                        required
                        placeholder="Enter current administrator password"
                        value={currPassword}
                        onChange={(e) => setCurrPassword(e.target.value)}
                        className="form-input flex-1"
                      />
                    </div>
                    <span className="text-xs text-slate-500 mt-1 block">Default initial password is <code className="bg-slate-100 px-1.5 py-0.5 rounded text-blue-700 font-mono">rce@admin</code></span>
                  </div>

                  <hr className="my-4 border-blue-200/60" />

                  <div className="form-group mb-4">
                    <label className="input-sublabel">
                      New Admin Username <span className="text-red-500">*</span>
                    </label>
                    <div className="admin-input-icon-box">
                      <Users size={18} className="text-blue-600" />
                      <input
                        type="text"
                        required
                        minLength={3}
                        placeholder="Enter new administrator username"
                        value={newAdminUsername}
                        onChange={(e) => setNewAdminUsername(e.target.value)}
                        className="form-input flex-1"
                      />
                    </div>
                    <span className="text-xs text-slate-500 mt-1 block">Username to sign in with (minimum 3 characters)</span>
                  </div>

                  <div className="form-group mb-4">
                    <label className="input-sublabel">
                      New Password <span className="text-red-500">*</span>
                    </label>
                    <div className="admin-input-icon-box">
                      <Lock size={18} className="text-blue-600" />
                      <input
                        type={showSecurityPasswords ? 'text' : 'password'}
                        required
                        minLength={4}
                        placeholder="Enter new strong password"
                        value={newAdminPassword}
                        onChange={(e) => setNewAdminPassword(e.target.value)}
                        className="form-input flex-1"
                      />
                    </div>
                    <span className="text-xs text-slate-500 mt-1 block">Minimum 4 characters</span>
                  </div>

                  <div className="form-group mb-4">
                    <label className="input-sublabel">
                      Confirm New Password <span className="text-red-500">*</span>
                    </label>
                    <div className="admin-input-icon-box">
                      <Lock size={18} className="text-blue-600" />
                      <input
                        type={showSecurityPasswords ? 'text' : 'password'}
                        required
                        minLength={4}
                        placeholder="Re-enter new password to confirm"
                        value={confirmAdminPassword}
                        onChange={(e) => setConfirmAdminPassword(e.target.value)}
                        className="form-input flex-1"
                      />
                    </div>
                  </div>

                  <div className="flex items-center gap-2 mb-5">
                    <button
                      type="button"
                      onClick={() => setShowSecurityPasswords(!showSecurityPasswords)}
                      className="text-xs text-blue-700 hover:text-blue-900 font-semibold flex items-center gap-1.5 cursor-pointer bg-transparent border-none p-0"
                    >
                      {showSecurityPasswords ? <EyeOff size={15} /> : <Eye size={15} />}
                      <span>{showSecurityPasswords ? 'Hide passwords' : 'Show passwords'}</span>
                    </button>
                  </div>

                  <div className="admin-form-actions">
                    <button
                      type="submit"
                      disabled={isSavingSecurity}
                      className="btn-primary btn-large"
                    >
                      <Save size={18} />
                      <span>{isSavingSecurity ? 'Saving Changes...' : 'Update Admin Credentials'}</span>
                    </button>
                  </div>
                </form>
              </div>
            ) : (
            /* CMS Form Card */
            <div className="admin-cms-card">
              <form onSubmit={handleSaveCmsContent}>
                {/* 1. HERO SUBTAB */}
                {cmsSubTab === 'hero' && (
                  <div>
                    <div className="cms-section-header">
                      <div>
                        <h3>Hero Section Banner</h3>
                        <p>Change main headline, tagline, description, and hero background</p>
                      </div>
                      <div className="flex gap-2">
                        <button
                          type="button"
                          onClick={handleResetCmsToDefaults}
                          className="btn-outline text-xs"
                        >
                          <RotateCcw size={14} /> Reset
                        </button>
                        <button
                          type="submit"
                          disabled={isSavingCms}
                          className="btn-primary text-xs"
                        >
                          <Save size={14} /> {isSavingCms ? 'Saving...' : 'Save Changes'}
                        </button>
                      </div>
                    </div>

                    <div className="form-group mb-3">
                      <label className="input-sublabel">Top Pill Tag Text</label>
                      <input
                        type="text"
                        value={heroTag}
                        onChange={(e) => setHeroTag(e.target.value)}
                        className="form-input"
                        placeholder="A People-Driven Social Movement"
                      />
                    </div>

                    <div className="form-row-3 mb-3">
                      <div>
                        <label className="input-sublabel">Headline Prefix</label>
                        <input
                          type="text"
                          value={heroTitlePrefix}
                          onChange={(e) => setHeroTitlePrefix(e.target.value)}
                          className="form-input"
                        />
                      </div>
                      <div>
                        <label className="input-sublabel">Headline Gradient Text</label>
                        <input
                          type="text"
                          value={heroTitleGradient}
                          onChange={(e) => setHeroTitleGradient(e.target.value)}
                          className="form-input"
                        />
                      </div>
                      <div>
                        <label className="input-sublabel">Headline Suffix</label>
                        <input
                          type="text"
                          value={heroTitleSuffix}
                          onChange={(e) => setHeroTitleSuffix(e.target.value)}
                          className="form-input"
                        />
                      </div>
                    </div>

                    <div className="form-group mb-3">
                      <label className="input-sublabel">Mission Description</label>
                      <textarea
                        rows={3}
                        value={heroDesc}
                        onChange={(e) => setHeroDesc(e.target.value)}
                        className="form-input textarea"
                      ></textarea>
                    </div>

                    <div className="form-row-2 mb-3">
                      <div>
                        <label className="input-sublabel">Primary CTA Button Label</label>
                        <input
                          type="text"
                          value={heroPrimaryCta}
                          onChange={(e) => setHeroPrimaryCta(e.target.value)}
                          className="form-input"
                        />
                      </div>
                      <div>
                        <label className="input-sublabel">Secondary CTA Button Label</label>
                        <input
                          type="text"
                          value={heroSecondaryCta}
                          onChange={(e) => setHeroSecondaryCta(e.target.value)}
                          className="form-input"
                        />
                      </div>
                    </div>

                    <div className="form-row-2 mb-3">
                      <div>
                        <ImageUploadInput
                          label="Hero Banner Image"
                          value={heroImage}
                          onChange={setHeroImage}
                          helpText="Upload banner image for website hero section"
                          previewHeight="120px"
                        />
                      </div>
                      <div>
                        <label className="input-sublabel">Trust Badge Tagline</label>
                        <input
                          type="text"
                          value={heroTagline}
                          onChange={(e) => setHeroTagline(e.target.value)}
                          className="form-input"
                        />
                      </div>
                    </div>

                    <div className="mt-4 pt-4 border-t border-blue-100">
                      <MultiImageUploadInput
                        label="VIP Guest Slideshow Photos (Hero Side-Scroll)"
                        images={heroVipPhotos}
                        onChange={(imgs) => setHeroVipPhotos(imgs)}
                        helpText="Upload multiple photos taken with RCE VIP guests & dignitaries. They glide side-to-side automatically at the start of the homepage."
                      />
                    </div>
                  </div>
                )}

                {/* 2. ABOUT US SUBTAB */}
                {cmsSubTab === 'about' && (
                  <div>
                    <div className="cms-section-header">
                      <div>
                        <h3>About Us & Movement Story</h3>
                        <p>Customize the narrative, checklist, and experience counters</p>
                      </div>
                      <button
                        type="submit"
                        disabled={isSavingCms}
                        className="btn-primary text-xs"
                      >
                        <Save size={14} /> {isSavingCms ? 'Saving...' : 'Save Changes'}
                      </button>
                    </div>

                    <div className="form-row-2 mb-3">
                      <div>
                        <label className="input-sublabel">Section Tag</label>
                        <input
                          type="text"
                          value={aboutTag}
                          onChange={(e) => setAboutTag(e.target.value)}
                          className="form-input"
                        />
                      </div>
                      <div>
                        <label className="input-sublabel">Main Heading</label>
                        <input
                          type="text"
                          value={aboutTitle}
                          onChange={(e) => setAboutTitle(e.target.value)}
                          className="form-input"
                        />
                      </div>
                    </div>

                    <div className="form-group mb-3">
                      <label className="input-sublabel">Section Subtitle</label>
                      <input
                        type="text"
                        value={aboutSubtitle}
                        onChange={(e) => setAboutSubtitle(e.target.value)}
                        className="form-input"
                      />
                    </div>

                    <div className="form-group mb-3">
                      <label className="input-sublabel">Story Heading</label>
                      <input
                        type="text"
                        value={aboutStoryHeading}
                        onChange={(e) => setAboutStoryHeading(e.target.value)}
                        className="form-input"
                      />
                    </div>

                    <div className="form-row-2 mb-3">
                      <div>
                        <label className="input-sublabel">Story Paragraph 1</label>
                        <textarea
                          rows={3}
                          value={aboutStoryPara1}
                          onChange={(e) => setAboutStoryPara1(e.target.value)}
                          className="form-input textarea"
                        ></textarea>
                      </div>
                      <div>
                        <label className="input-sublabel">Story Paragraph 2</label>
                        <textarea
                          rows={3}
                          value={aboutStoryPara2}
                          onChange={(e) => setAboutStoryPara2(e.target.value)}
                          className="form-input textarea"
                        ></textarea>
                      </div>
                    </div>

                    <div className="form-row-3 mb-3">
                      <div>
                        <label className="input-sublabel">Checklist Point 1</label>
                        <input
                          type="text"
                          value={aboutChecklist1}
                          onChange={(e) => setAboutChecklist1(e.target.value)}
                          className="form-input"
                        />
                      </div>
                      <div>
                        <label className="input-sublabel">Checklist Point 2</label>
                        <input
                          type="text"
                          value={aboutChecklist2}
                          onChange={(e) => setAboutChecklist2(e.target.value)}
                          className="form-input"
                        />
                      </div>
                      <div>
                        <label className="input-sublabel">Checklist Point 3</label>
                        <input
                          type="text"
                          value={aboutChecklist3}
                          onChange={(e) => setAboutChecklist3(e.target.value)}
                          className="form-input"
                        />
                      </div>
                    </div>

                    <div className="form-row-3 mb-3">
                      <div>
                        <label className="input-sublabel">Years Active</label>
                        <input
                          type="text"
                          value={aboutYears}
                          onChange={(e) => setAboutYears(e.target.value)}
                          className="form-input"
                        />
                      </div>
                      <div>
                        <label className="input-sublabel">Drives Experience Text</label>
                        <input
                          type="text"
                          value={aboutDrives}
                          onChange={(e) => setAboutDrives(e.target.value)}
                          className="form-input"
                        />
                      </div>
                      <div>
                        <ImageUploadInput
                          label="About Section Photograph"
                          value={aboutImage}
                          onChange={setAboutImage}
                          helpText="Upload photo for the About story section"
                          previewHeight="120px"
                        />
                      </div>
                    </div>
                  </div>
                )}

                {/* 3. PILLARS SUBTAB */}
                {cmsSubTab === 'pillars' && (
                  <div>
                    <div className="cms-section-header">
                      <div>
                        <h3>4 Core Pillars of Service</h3>
                        <p>Adjust titles and descriptions for RCE Club's 4 cornerstone domains</p>
                      </div>
                      <button
                        type="submit"
                        disabled={isSavingCms}
                        className="btn-primary text-xs"
                      >
                        <Save size={14} /> {isSavingCms ? 'Saving...' : 'Save Changes'}
                      </button>
                    </div>

                    <div className="form-group mb-4">
                      <label className="input-sublabel">Section Title</label>
                      <input
                        type="text"
                        value={aboutPillarsTitle}
                        onChange={(e) => setAboutPillarsTitle(e.target.value)}
                        className="form-input"
                      />
                    </div>

                    <div className="admin-pillars-editor-grid">
                      {pillarsList.map((pillar, idx) => (
                        <div key={pillar.id || idx} className="admin-pillar-editor-card">
                          <span className="admin-pillar-badge">Pillar #{idx + 1}</span>
                          <div className="form-group mb-2">
                            <label className="input-sublabel">Title</label>
                            <input
                              type="text"
                              value={pillar.title}
                              onChange={(e) => handlePillarChange(idx, 'title', e.target.value)}
                              className="form-input"
                            />
                          </div>
                          <div className="form-group mb-0">
                            <label className="input-sublabel">Description</label>
                            <textarea
                              rows={2}
                              value={pillar.description}
                              onChange={(e) => handlePillarChange(idx, 'description', e.target.value)}
                              className="form-input textarea"
                            ></textarea>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* 4. CONTACT SUBTAB */}
                {cmsSubTab === 'contact' && (
                  <div>
                    <div className="cms-section-header">
                      <div>
                        <h3>Contact Desk & Office</h3>
                        <p>Edit office location, official email, and operating hours</p>
                      </div>
                      <button
                        type="submit"
                        disabled={isSavingCms}
                        className="btn-primary text-xs"
                      >
                        <Save size={14} /> {isSavingCms ? 'Saving...' : 'Save Changes'}
                      </button>
                    </div>

                    <div className="form-group mb-3">
                      <label className="input-sublabel">Office Address</label>
                      <input
                        type="text"
                        value={contactAddress}
                        onChange={(e) => setContactAddress(e.target.value)}
                        className="form-input"
                      />
                    </div>

                    <div className="form-row-2 mb-3">
                      <div>
                        <label className="input-sublabel">Official Email</label>
                        <input
                          type="text"
                          value={contactEmail}
                          onChange={(e) => setContactEmail(e.target.value)}
                          className="form-input"
                        />
                      </div>
                      <div>
                        <label className="input-sublabel">Operating Hours</label>
                        <input
                          type="text"
                          value={contactHours}
                          onChange={(e) => setContactHours(e.target.value)}
                          className="form-input"
                        />
                      </div>
                    </div>
                  </div>
                )}

                {/* 5. BRAND SUBTAB */}
                {cmsSubTab === 'brand' && (
                  <div>
                    <div className="cms-section-header">
                      <div>
                        <h3>Brand & Legal Charter</h3>
                        <p>Change organization name, motto, mission statement, and trust registrations</p>
                      </div>
                      <button
                        type="submit"
                        disabled={isSavingCms}
                        className="btn-primary text-xs"
                      >
                        <Save size={14} /> {isSavingCms ? 'Saving...' : 'Save Changes'}
                      </button>
                    </div>

                    <div className="form-row-2 mb-3">
                      <div>
                        <label className="input-sublabel">Organization Name</label>
                        <input
                          type="text"
                          value={brandName}
                          onChange={(e) => setBrandName(e.target.value)}
                          className="form-input"
                        />
                      </div>
                      <div>
                        <label className="input-sublabel">Motto / Subtitle</label>
                        <input
                          type="text"
                          value={brandSubtitle}
                          onChange={(e) => setBrandSubtitle(e.target.value)}
                          className="form-input"
                        />
                      </div>
                    </div>

                    <div className="form-group mb-3">
                      <label className="input-sublabel">Footer Mission Statement</label>
                      <textarea
                        rows={2}
                        value={brandMission}
                        onChange={(e) => setBrandMission(e.target.value)}
                        className="form-input textarea"
                      ></textarea>
                    </div>

                    <div className="form-row-2 mb-3">
                      <div>
                        <label className="input-sublabel">Trust Registration No</label>
                        <input
                          type="text"
                          value={brandTrustReg}
                          onChange={(e) => setBrandTrustReg(e.target.value)}
                          className="form-input"
                        />
                      </div>
                      <div>
                        <label className="input-sublabel">Trust PAN</label>
                        <input
                          type="text"
                          value={brandPAN}
                          onChange={(e) => setBrandPAN(e.target.value)}
                          className="form-input"
                        />
                      </div>
                    </div>
                  </div>
                )}

                <div className="admin-form-actions">
                  <button
                    type="submit"
                    disabled={isSavingCms}
                    className="btn-primary btn-large"
                  >
                    <CheckCircle2 size={18} />
                    <span>{isSavingCms ? 'Saving Changes...' : 'Save & Publish All CMS Changes'}</span>
                  </button>
                </div>
              </form>
            </div>
            )}
          </div>
        )}

        {/* ==============================================================
            TAB: YOUTUBE VIDEOS SHOWCASE
           ============================================================== */}
        {activeTab === 'media' && mediaSubTab === 'videos' && (
          <div className="admin-content-view">
            <div className="admin-section-header-bar">
              <div>
                <h3 className="admin-section-title">YouTube Videos Showcase ({videosList.length})</h3>
                <p className="admin-section-subtitle">
                  Manage YouTube impact videos displayed on the home page cinema theater and side playlist
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowAddVideo(!showAddVideo)}
                className="btn-primary btn-admin-header-action"
              >
                {showAddVideo ? <ChevronUp size={15} /> : <Tv size={15} />}
                <span>{showAddVideo ? 'Close Form' : 'Add YouTube Video'}</span>
              </button>
            </div>

            {showAddVideo && (
              <div className="admin-box mb-6 border-red-300 bg-red-50/20">
                <h4 className="font-bold text-red-950 mb-4 flex items-center gap-2">
                  <Tv size={18} className="text-red-600" />
                  <span>Add New YouTube Video to Public Showcase</span>
                </h4>
                <form onSubmit={handleAddVideo}>
                  <div className="form-group mb-3">
                    <label className="input-sublabel">YouTube Video Link or ID *</label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. https://www.youtube.com/watch?v=dQw4w9WgXcQ or https://youtu.be/..."
                      value={videoUrl}
                      onChange={(e) => setVideoUrl(e.target.value)}
                      className="form-input"
                    />
                    <span className="text-xs text-slate-500 mt-1 block">
                      Supports full YouTube URLs, short links (youtu.be), embed URLs, or direct 11-character video IDs.
                    </span>

                    {/* Live Preview Card */}
                    {videoUrl.trim() && (
                      <div className="admin-video-preview-banner">
                        {extractYouTubeId(videoUrl) ? (
                          <>
                            <img
                              src={getYouTubeThumbnail(extractYouTubeId(videoUrl)!)}
                              alt="YouTube Preview"
                              className="admin-video-preview-thumb"
                              onError={(e) => {
                                (e.target as HTMLImageElement).src = 'https://images.unsplash.com/photo-1534447677768-be436bb09401?auto=format&fit=crop&w=400&q=80';
                              }}
                            />
                            <div className="flex-1">
                              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold bg-emerald-100 text-emerald-800 mb-1">
                                <CheckCircle2 size={13} /> Valid YouTube Video (ID: {extractYouTubeId(videoUrl)})
                              </span>
                              <div className="text-xs text-slate-600">
                                This thumbnail and video stream will be featured on the live website cinema screen.
                              </div>
                            </div>
                          </>
                        ) : (
                          <div className="text-xs text-blue-600 flex items-center gap-2">
                            <AlertCircle size={15} />
                            <span>Unable to detect video ID. Please check the YouTube link format.</span>
                          </div>
                        )}
                      </div>
                    )}
                  </div>

                  <div className="form-group mb-3">
                    <label className="input-sublabel">Video Title *</label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Mega Beach Cleanup & Turtle Conservation Drive"
                      value={videoTitle}
                      onChange={(e) => setVideoTitle(e.target.value)}
                      className="form-input"
                    />
                  </div>

                  <div className="form-row-2 mb-3">
                    <div>
                      <label className="input-sublabel">Duration</label>
                      <input
                        type="text"
                        placeholder="04:15"
                        value={videoDuration}
                        onChange={(e) => setVideoDuration(e.target.value)}
                        className="form-input"
                      />
                    </div>

                    <div>
                      <label className="input-sublabel">Location</label>
                      <input
                        type="text"
                        placeholder="Chennai"
                        value={videoLocation}
                        onChange={(e) => setVideoLocation(e.target.value)}
                        className="form-input"
                      />
                    </div>
                  </div>

                  <div className="form-group mb-3">
                    <label className="flex items-center gap-2 cursor-pointer text-sm font-semibold text-slate-800">
                      <input
                        type="checkbox"
                        checked={videoFeatured}
                        onChange={(e) => setVideoFeatured(e.target.checked)}
                        className="rounded text-blue-600 focus:ring-blue-500 w-4 h-4"
                      />
                      <span>Featured Video (Spotlight on Main Cinema Screen)</span>
                    </label>
                  </div>

                  <div className="form-group mb-4">
                    <label className="input-sublabel">Description / Drive Summary</label>
                    <textarea
                      rows={3}
                      placeholder="Brief description of the activity and community impact captured in this video..."
                      value={videoDesc}
                      onChange={(e) => setVideoDesc(e.target.value)}
                      className="form-input textarea"
                    ></textarea>
                  </div>

                  <div className="flex justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => setShowAddVideo(false)}
                      className="btn-outline"
                    >
                      Cancel
                    </button>
                    <button type="submit" className="btn-primary">
                      <Save size={16} />
                      <span>Add to Cinema Showcase</span>
                    </button>
                  </div>
                </form>
              </div>
            )}

            {/* Video Cards Grid */}
            {videosList.length === 0 ? (
              <div className="admin-box text-center py-12">
                <Tv size={42} className="mx-auto text-slate-400 mb-3" />
                <h4 className="font-bold text-slate-700 text-lg">No YouTube Videos Added Yet</h4>
                <p className="text-sm text-slate-500 mb-4">
                  Add YouTube video links above to feature them on the website's theater showcase.
                </p>
                <button
                  type="button"
                  onClick={() => setShowAddVideo(true)}
                  className="btn-primary"
                >
                  <Tv size={16} />
                  <span>Add First YouTube Video</span>
                </button>
              </div>
            ) : (
              <div className="admin-video-grid">
                {videosList.map((v) => (
                  <div key={v.id} className="admin-video-card">
                    <div className="admin-video-thumb-wrap">
                      <img
                        src={getYouTubeThumbnail(v.youtubeId)}
                        alt={v.title}
                        className="admin-video-thumb-img"
                        onError={(e) => {
                          (e.target as HTMLImageElement).src = 'https://images.unsplash.com/photo-1534447677768-be436bb09401?auto=format&fit=crop&w=400&q=80';
                        }}
                      />
                      <div className="admin-video-play-watermark">
                        <div className="admin-play-circle-red">
                          <Play size={18} fill="currentColor" className="ml-0.5" />
                        </div>
                      </div>
                      <span className="admin-video-duration-badge">{v.duration || 'Video'}</span>
                      {v.featured && (
                        <span className="admin-video-featured-badge">
                          ★ Main Stage
                        </span>
                      )}
                    </div>

                    <div className="admin-video-info">
                      <div className="flex items-center justify-between mb-1.5">
                        <span className="text-xs text-slate-600 font-medium">📍 {v.location || 'Chennai'}</span>
                        {v.duration && <span className="text-xs text-slate-500 font-mono">{v.duration}</span>}
                      </div>

                      <h4 className="font-bold text-slate-900 text-sm mb-1 leading-snug line-clamp-2">
                        {v.title}
                      </h4>

                      <p className="text-xs text-slate-600 line-clamp-2 mb-3">
                        {v.description}
                      </p>

                      <div className="admin-card-footer-corners mt-auto">
                        <button
                          type="button"
                          onClick={() => setEditingVideo(v)}
                          className="admin-corner-btn edit"
                          title="Edit Video"
                        >
                          <Edit3 size={14} />
                          <span>Edit</span>
                        </button>
                        <a
                          href={`https://www.youtube.com/watch?v=${v.youtubeId}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-xs text-red-600 hover:text-red-700 font-bold inline-flex items-center gap-1"
                        >
                          <ExternalLink size={13} />
                          <span>Watch</span>
                        </a>
                        <button
                          type="button"
                          onClick={() => handleDeleteVideo(v.id)}
                          className="admin-corner-btn delete"
                          title="Delete Video"
                        >
                          <Trash2 size={14} />
                          <span>Delete</span>
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* ==============================================================
            TAB: PHOTO GALLERY
           ============================================================== */}
        {activeTab === 'media' && mediaSubTab === 'gallery' && (
          <div className="admin-content-view">
            <div className="admin-section-header-bar">
              <div>
                <h3 className="admin-section-title">Photo Gallery ({adminData?.gallery?.length || 0})</h3>
                <p className="admin-section-subtitle">Impact drive photographs showcase on the website</p>
              </div>
              <button
                type="button"
                onClick={() => setShowAddGallery(!showAddGallery)}
                className="btn-primary btn-admin-header-action"
              >
                {showAddGallery ? <ChevronUp size={15} /> : <ImageIcon size={15} />}
                <span>{showAddGallery ? 'Close Form' : 'Add Photo'}</span>
              </button>
            </div>

            {showAddGallery && (
              <div className="admin-box mb-6 border-blue-200 bg-blue-50/40">
                <h4 className="font-bold text-slate-900 mb-4 flex items-center gap-2">
                  <ImageIcon size={18} className="text-blue-600" />
                  <span>Add Photo to Public Impact Gallery</span>
                </h4>
                <form onSubmit={handleAddGalleryItem}>
                  <div className="form-group mb-3">
                    <label className="input-sublabel">Photo Title *</label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Miyawaki Urban Forest Drive"
                      value={newGalTitle}
                      onChange={(e) => setNewGalTitle(e.target.value)}
                      className="form-input"
                    />
                  </div>

                  <div className="form-row-3 mb-3">
                    <div>
                      <label className="input-sublabel">Category</label>
                      <select
                        value={newGalCategory}
                        onChange={(e) => setNewGalCategory(e.target.value)}
                        className="form-input"
                      >
                        <option value="Environment">Environment</option>
                        <option value="Education">Education</option>
                        <option value="Healthcare">Healthcare</option>
                        <option value="Relief">Relief</option>
                        <option value="Youth">Youth</option>
                        <option value="Empowerment">Empowerment</option>
                      </select>
                    </div>
                    <div>
                      <label className="input-sublabel">Year</label>
                      <input
                        type="text"
                        value={newGalYear}
                        onChange={(e) => setNewGalYear(e.target.value)}
                        className="form-input"
                      />
                    </div>
                    <div>
                      <label className="input-sublabel">Location</label>
                      <input
                        type="text"
                        placeholder="Chennai"
                        value={newGalLocation}
                        onChange={(e) => setNewGalLocation(e.target.value)}
                        className="form-input"
                      />
                    </div>
                  </div>

                  <ImageUploadInput
                    label="Gallery Photograph"
                    required
                    value={newGalImage}
                    onChange={setNewGalImage}
                    helpText="Choose image file from your computer (JPG, PNG, WEBP)"
                    previewHeight="180px"
                  />

                  <div className="flex justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => setShowAddGallery(false)}
                      className="btn-outline"
                    >
                      Cancel
                    </button>
                    <button type="submit" className="btn-primary">
                      <Save size={16} />
                      <span>Upload Photo</span>
                    </button>
                  </div>
                </form>
              </div>
            )}

            <div className="admin-gallery-grid">
              {(adminData?.gallery || []).map((item) => (
                <div key={item.id} className="admin-gallery-card">
                  <img src={getSafeImageUrl(item.image, '/hero-banner.jpeg')} alt={item.title} className="admin-gallery-thumb" referrerPolicy="no-referrer" />
                  <div className="admin-gallery-info">
                    <div className="flex items-center justify-between mb-1">
                      <span className="event-cat-chip">{item.category}</span>
                      <span className="text-xs text-slate-500">{item.year}</span>
                    </div>
                    <h4 className="font-bold text-slate-900 text-sm">{item.title}</h4>
                    <span className="text-xs text-slate-500 mb-3">{item.location}</span>

                    <div className="admin-card-footer-corners mt-auto">
                      <button
                        type="button"
                        onClick={() => setEditingGallery(item)}
                        className="admin-corner-btn edit"
                        title="Edit Photo"
                      >
                        <Edit3 size={14} />
                        <span>Edit</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteGalleryItem(item.id)}
                        className="admin-corner-btn delete"
                        title="Delete Photo"
                      >
                        <Trash2 size={14} />
                        <span>Delete</span>
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ==============================================================
            TAB: TESTIMONIAL STORIES
           ============================================================== */}
        {activeTab === 'media' && mediaSubTab === 'stories' && (() => {
          const allStories = adminData?.stories || [];
          const memberStoriesCount = allStories.filter((s) => getStoryCategory(s) === 'member').length;
          const guestStoriesCount = allStories.filter((s) => getStoryCategory(s) === 'guest').length;
          const visibleStories =
            storyFilterType === 'all'
              ? allStories
              : allStories.filter((s) => getStoryCategory(s) === storyFilterType);

          return (
          <div className="admin-content-view">
            <div className="admin-section-header-bar">
              <div>
                <h3 className="admin-section-title">Voices of Change ({allStories.length})</h3>
                <p className="admin-section-subtitle">
                  Separate testimonials for RCE Members ({memberStoriesCount}) and Distinguished Guests ({guestStoriesCount})
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowAddStory(!showAddStory)}
                className="btn-primary btn-admin-header-action"
              >
                {showAddStory ? <ChevronUp size={15} /> : <Quote size={15} />}
                <span>{showAddStory ? 'Close Form' : 'Add Testimonial'}</span>
              </button>
            </div>

            {showAddStory && (
              <div className="admin-box mb-6 border-blue-200 bg-blue-50/40">
                <h4 className="font-bold text-slate-900 mb-4 flex items-center gap-2">
                  <Quote size={18} className="text-blue-600" />
                  <span>Publish Member or Guest Testimonial</span>
                </h4>
                <form onSubmit={handleAddStory}>
                  {/* Testimonial Type Selector */}
                  <div className="form-group mb-4">
                    <label className="input-sublabel">Testimonial Category *</label>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <button
                        type="button"
                        onClick={() => {
                          setNewStoryCategory('member');
                          if (newStoryRole === 'Chief Guest / Principal' || newStoryRole === 'Beneficiary / Parent') {
                            setNewStoryRole('RCE Volunteer / Member');
                          }
                          if (newStoryImpactTag === 'Distinguished Guest' || newStoryImpactTag === 'Education Beneficiary') {
                            setNewStoryImpactTag('RCE Member');
                          }
                        }}
                        className={`flex items-center gap-3 p-3.5 rounded-xl border-2 text-left transition-all ${
                          newStoryCategory === 'member'
                            ? 'border-blue-600 bg-blue-50 text-blue-900 shadow-sm'
                            : 'border-slate-200 bg-white text-slate-700 hover:border-blue-300'
                        }`}
                      >
                        <div className={`w-9 h-9 rounded-lg flex items-center justify-center flex-shrink-0 ${
                          newStoryCategory === 'member' ? 'bg-blue-600 text-white' : 'bg-slate-100 text-slate-600'
                        }`}>
                          <Users size={18} />
                        </div>
                        <div>
                          <div className="font-bold text-sm">RCE Member</div>
                          <div className="text-xs opacity-80">Volunteers, Coordinators & Student Mentors</div>
                        </div>
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          setNewStoryCategory('guest');
                          if (newStoryRole === 'RCE Volunteer / Member' || newStoryRole === 'Beneficiary / Parent') {
                            setNewStoryRole('Chief Guest / Principal');
                          }
                          if (newStoryImpactTag === 'RCE Member' || newStoryImpactTag === 'Education Beneficiary') {
                            setNewStoryImpactTag('Distinguished Guest');
                          }
                        }}
                        className={`flex items-center gap-3 p-3.5 rounded-xl border-2 text-left transition-all ${
                          newStoryCategory === 'guest'
                            ? 'border-sky-600 bg-sky-50 text-sky-950 shadow-sm'
                            : 'border-slate-200 bg-white text-slate-700 hover:border-sky-300'
                        }`}
                      >
                        <div className={`w-9 h-9 rounded-lg flex items-center justify-center flex-shrink-0 ${
                          newStoryCategory === 'guest' ? 'bg-sky-600 text-white' : 'bg-slate-100 text-slate-600'
                        }`}>
                          <Award size={18} />
                        </div>
                        <div>
                          <div className="font-bold text-sm">Distinguished Guest</div>
                          <div className="text-xs opacity-80">Chief Guests, Principals, Educators & Parents</div>
                        </div>
                      </button>
                    </div>
                  </div>

                  <div className="form-group mb-3">
                    <label className="input-sublabel">Full Name *</label>
                    <input
                      type="text"
                      required
                      placeholder={newStoryCategory === 'member' ? 'e.g. Priya Dharshini' : 'e.g. Dr. Rajeshwar Rao'}
                      value={newStoryName}
                      onChange={(e) => setNewStoryName(e.target.value)}
                      className="form-input"
                    />
                  </div>

                  <div className="form-row-3 mb-3">
                    <div>
                      <label className="input-sublabel">Role / Designation</label>
                      <input
                        type="text"
                        placeholder={newStoryCategory === 'member' ? 'Education Coordinator' : 'Chief Guest / School Principal'}
                        value={newStoryRole}
                        onChange={(e) => setNewStoryRole(e.target.value)}
                        className="form-input"
                      />
                    </div>
                    <div>
                      <label className="input-sublabel">Location / Chapter</label>
                      <input
                        type="text"
                        placeholder="Sivakasi / Chennai"
                        value={newStoryLocation}
                        onChange={(e) => setNewStoryLocation(e.target.value)}
                        className="form-input"
                      />
                    </div>
                    <div>
                      <label className="input-sublabel">Badge / Impact Tag</label>
                      <input
                        type="text"
                        placeholder={newStoryCategory === 'member' ? 'RCE Member' : 'Distinguished Guest'}
                        value={newStoryImpactTag}
                        onChange={(e) => setNewStoryImpactTag(e.target.value)}
                        className="form-input"
                      />
                    </div>
                  </div>

                  <ImageUploadInput
                    label={newStoryCategory === 'member' ? 'Member Photo / Avatar' : 'Guest Photo / Avatar'}
                    value={newStoryAvatar}
                    onChange={setNewStoryAvatar}
                    helpText="Upload a photo or avatar from your device"
                    previewHeight="120px"
                  />

                  <div className="form-group mb-4">
                    <label className="input-sublabel">Quote / Testimonial Statement *</label>
                    <textarea
                      rows={3}
                      required
                      placeholder={
                        newStoryCategory === 'member'
                          ? 'Share your experience volunteering and mentoring students with RCE...'
                          : 'Share the guest message or feedback about RCE educational initiatives...'
                      }
                      value={newStoryQuote}
                      onChange={(e) => setNewStoryQuote(e.target.value)}
                      className="form-input textarea"
                    ></textarea>
                  </div>

                  <div className="flex justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => setShowAddStory(false)}
                      className="btn-outline"
                    >
                      Cancel
                    </button>
                    <button type="submit" className="btn-primary">
                      <Save size={16} />
                      <span>Publish {newStoryCategory === 'member' ? 'Member' : 'Guest'} Story</span>
                    </button>
                  </div>
                </form>
              </div>
            )}

            {/* Admin Filter Pills for Member vs Guest */}
            <div className="flex flex-wrap items-center gap-2 mb-5">
              <button
                type="button"
                onClick={() => setStoryFilterType('all')}
                className={`subnav-pill ${storyFilterType === 'all' ? 'active' : ''}`}
              >
                <span>All Testimonials ({allStories.length})</span>
              </button>
              <button
                type="button"
                onClick={() => setStoryFilterType('member')}
                className={`subnav-pill ${storyFilterType === 'member' ? 'active' : ''}`}
              >
                <Users size={14} />
                <span>RCE Members ({memberStoriesCount})</span>
              </button>
              <button
                type="button"
                onClick={() => setStoryFilterType('guest')}
                className={`subnav-pill ${storyFilterType === 'guest' ? 'active' : ''}`}
              >
                <Award size={14} />
                <span>Guests & Dignitaries ({guestStoriesCount})</span>
              </button>
            </div>

            <div className="admin-stories-grid">
              {visibleStories.map((story) => {
                const storyCat = getStoryCategory(story);
                const isMember = storyCat === 'member';
                const fallbackAvatar = 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80';

                return (
                <div key={story.id} className="admin-story-card">
                  <div className="admin-story-body">
                    <div className="flex items-center justify-between gap-2 mb-1">
                      <span
                        className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold uppercase tracking-wide ${
                          isMember
                            ? 'bg-blue-600 text-white'
                            : 'bg-sky-900 text-sky-200'
                        }`}
                      >
                        {isMember ? <Users size={11} /> : <Award size={11} />}
                        <span>{isMember ? 'RCE Member' : 'Guest / Dignitary'}</span>
                      </span>
                      {story.impactTag && (
                        <span className="admin-story-impact-tag">{story.impactTag}</span>
                      )}
                    </div>

                    <div className="admin-story-author-row">
                      <img
                        src={getSafeImageUrl(story.avatar, fallbackAvatar)}
                        alt={story.name}
                        className="admin-story-avatar"
                        onError={(e) => {
                          (e.target as HTMLImageElement).src = fallbackAvatar;
                        }}
                      />
                      <div className="admin-story-author-info">
                        <h4 className="admin-story-name">{story.name}</h4>
                        <div className="admin-story-role">{story.role}</div>
                        {story.location && (
                          <div className="admin-story-location">{story.location}</div>
                        )}
                      </div>
                    </div>

                    <p className="admin-story-quote">"{story.quote}"</p>
                  </div>

                  <div className="admin-card-footer-corners mt-auto">
                    <button
                      type="button"
                      onClick={() => setEditingStory({ ...story, category: storyCat })}
                      className="admin-corner-btn edit"
                      title="Edit Story"
                    >
                      <Edit3 size={14} />
                      <span>Edit</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteStory(story.id)}
                      className="admin-corner-btn delete"
                      title="Delete Story"
                    >
                      <Trash2 size={14} />
                      <span>Delete</span>
                    </button>
                  </div>
                </div>
                );
              })}
            </div>

            {visibleStories.length === 0 && (
              <div className="admin-empty-state mt-4">
                <p>No testimonials in this category yet. Click "Add Testimonial" above to add one.</p>
              </div>
            )}
          </div>
          );
        })()}

        {/* ==============================================================
            TAB: RCE LEADERSHIP PILLARS MANAGER
           ============================================================== */}
        {activeTab === 'media' && mediaSubTab === 'pillars' && (() => {
          const allPillars = adminData?.leadershipPillars || [];
          const fallbackPhoto = 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=600&q=80';

          return (
          <div className="admin-content-view">
            <div className="admin-section-header">
              <div>
                <h2 className="admin-section-title">RCE Leadership Pillars</h2>
                <p className="text-sm text-slate-600 mt-1">
                  Manage members' leadership positions, portrait photos, wings, and short work highlights displayed on the dedicated Pillars page.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowAddPillar(!showAddPillar)}
                className={showAddPillar ? 'btn-outline' : 'btn-primary'}
              >
                {showAddPillar ? <ChevronUp size={15} /> : <Crown size={15} />}
                <span>{showAddPillar ? 'Close Form' : 'Add Leader / Pillar'}</span>
              </button>
            </div>

            {showAddPillar && (
              <div className="admin-form-card mb-6 animate-slideDown">
                <h3 className="admin-card-title mb-3">
                  Add RCE Leadership Pillar
                </h3>
                <form onSubmit={handleAddPillar}>
                  <div className="form-row-2 mb-3">
                    <div>
                      <label className="input-sublabel">Leader Full Name *</label>
                      <input
                        type="text"
                        required
                        placeholder="e.g. Karthikeyan Sundaram"
                        value={newPillarName}
                        onChange={(e) => setNewPillarName(e.target.value)}
                        className="form-input"
                      />
                    </div>
                    <div>
                      <label className="input-sublabel">Leadership Position / Designation *</label>
                      <input
                        type="text"
                        required
                        placeholder="e.g. Founder & President / Education Wing Director"
                        value={newPillarPosition}
                        onChange={(e) => setNewPillarPosition(e.target.value)}
                        className="form-input"
                      />
                    </div>
                  </div>

                  <div className="form-row-3 mb-3">
                    <div>
                      <label className="input-sublabel">Wing / Division</label>
                      <select
                        value={newPillarWing}
                        onChange={(e) => setNewPillarWing(e.target.value)}
                        className="form-input"
                      >
                        <option value="Core Executive">Core Executive</option>
                        <option value="Education Wing">Education Wing</option>
                        <option value="Program Leadership">Program Leadership</option>
                        <option value="Student Leadership">Student Leadership</option>
                      </select>
                    </div>
                    <div>
                      <label className="input-sublabel">Chapter / City</label>
                      <input
                        type="text"
                        placeholder="e.g. Chennai"
                        value={newPillarLocation}
                        onChange={(e) => setNewPillarLocation(e.target.value)}
                        className="form-input"
                      />
                    </div>
                    <div>
                      <label className="input-sublabel">Active Since (Year)</label>
                      <input
                        type="text"
                        placeholder="e.g. 2019"
                        value={newPillarSince}
                        onChange={(e) => setNewPillarSince(e.target.value)}
                        className="form-input"
                      />
                    </div>
                  </div>

                  <ImageUploadInput
                    label="Leader Portrait Photo *"
                    value={newPillarPhoto}
                    onChange={setNewPillarPhoto}
                    helpText="Upload a clear portrait photo of the member (automatically top-aligned for faces)"
                    previewHeight="140px"
                  />

                  <div className="form-group mb-3">
                    <label className="input-sublabel">Short Work / Key Responsibility *</label>
                    <textarea
                      rows={3}
                      required
                      placeholder="Concise 1-2 sentence summary of their leadership impact and ongoing educational work at RCE..."
                      value={newPillarShortWork}
                      onChange={(e) => setNewPillarShortWork(e.target.value)}
                      className="form-input textarea"
                    ></textarea>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <label className="inline-flex items-center gap-2 text-sm font-semibold text-slate-700 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={newPillarFeatured}
                        onChange={(e) => setNewPillarFeatured(e.target.checked)}
                        className="rounded border-blue-300 text-blue-600 focus:ring-blue-500"
                      />
                      <span>Highlight with Core Pillar badge</span>
                    </label>

                    <div className="flex justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => setShowAddPillar(false)}
                        className="btn-outline"
                      >
                        Cancel
                      </button>
                      <button type="submit" className="btn-primary">
                        <Save size={16} />
                        <span>Publish Leader</span>
                      </button>
                    </div>
                  </div>
                </form>
              </div>
            )}

            <div className="admin-stories-grid">
              {allPillars.map((pillar) => (
                <div
                  key={pillar.id}
                  className="bg-white border border-blue-100 rounded-2xl overflow-hidden shadow-sm hover:shadow-md transition-all flex flex-col"
                >
                  <div className="relative h-56 w-full bg-blue-50 overflow-hidden">
                    <img
                      src={getSafeImageUrl(pillar.photo, fallbackPhoto)}
                      alt={pillar.name}
                      className="w-full h-full object-cover"
                      style={{ objectPosition: 'center 20%' }}
                      onError={(e) => {
                        (e.target as HTMLImageElement).src = fallbackPhoto;
                      }}
                    />
                    <div className="absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-slate-900/65 via-slate-900/20 to-transparent" />
                    <div className="absolute top-3 left-3 right-3 flex items-center justify-between gap-2">
                      <span className="inline-flex items-center px-2.5 py-1 rounded-full text-[11px] font-bold bg-white/95 text-blue-900 shadow-sm">
                        {pillar.wing || 'Leadership'}
                      </span>
                      {pillar.featured && (
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold bg-blue-600 text-white shadow-sm">
                          <Crown size={11} />
                          <span>Core Pillar</span>
                        </span>
                      )}
                    </div>
                    <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between gap-2">
                      <span className="inline-flex items-center px-3 py-1 rounded-lg text-xs font-extrabold bg-blue-600 text-white shadow">
                        {pillar.position}
                      </span>
                      {pillar.since && (
                        <span className="inline-flex items-center px-2 py-0.5 rounded-md text-[11px] font-semibold bg-white/90 text-blue-950">
                          Since {pillar.since}
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="p-4 flex-1 flex flex-col gap-2">
                    <h4 className="text-base font-extrabold text-slate-900">{pillar.name}</h4>
                    <p className="text-sm text-slate-600 leading-relaxed flex-1">
                      {pillar.shortWork}
                    </p>
                    {pillar.location && (
                      <div className="flex items-center gap-1.5 text-xs font-semibold text-blue-700 pt-1">
                        <MapPin size={13} />
                        <span>{pillar.location}</span>
                      </div>
                    )}
                  </div>

                  <div className="admin-card-footer-corners mt-auto">
                    <button
                      type="button"
                      onClick={() => setEditingPillar({ ...pillar })}
                      className="admin-corner-btn edit"
                      title="Edit Leader"
                    >
                      <Edit3 size={14} />
                      <span>Edit</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeletePillar(pillar.id)}
                      className="admin-corner-btn delete"
                      title="Remove Leader"
                    >
                      <Trash2 size={14} />
                      <span>Delete</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>

            {allPillars.length === 0 && (
              <div className="admin-empty-state mt-4">
                <p>No leadership pillars published yet. Click "Add Leader / Pillar" above to showcase your team.</p>
              </div>
            )}
          </div>
          );
        })()}

        {/* ==============================================================
            TAB: DAILY ACTIVITY / ROUTINE MANAGER
           ============================================================== */}
        {activeTab === 'media' && mediaSubTab === 'activity' && (() => {
          const allActivities = adminData?.activities || [];
          return (
            <div className="admin-content-view">
              <div className="admin-section-header-bar">
                <div>
                  <h3 className="admin-section-title">📅 Daily Routine &amp; Field Activity</h3>
                  <p className="admin-section-subtitle">
                    Publish daily routine schedules shown under the Activity submenu on the public website
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setShowAddActivity(!showAddActivity)}
                  className="btn-primary btn-admin-header-action"
                >
                  {showAddActivity ? <ChevronUp size={15} /> : <ActivityIcon size={15} />}
                  <span>{showAddActivity ? 'Close Form' : 'Add Daily Routine'}</span>
                </button>
              </div>

              {showAddActivity && (
                <div className="admin-box mb-6 border-blue-200 bg-blue-50/40">
                  <h4 className="font-bold text-slate-900 mb-4 flex items-center gap-2">
                    <Clock size={18} className="text-blue-600" />
                    <span>Add New Daily Routine / Activity</span>
                  </h4>
                  <form onSubmit={handleAddActivity}>
                    <div className="form-row-2 mb-3">
                      <div>
                        <label className="input-sublabel">Activity Title *</label>
                        <input
                          type="text"
                          required
                          placeholder="e.g. ₹5 Paadasaalai Evening Classes"
                          value={newActTitle}
                          onChange={(e) => setNewActTitle(e.target.value)}
                          className="form-input"
                        />
                      </div>
                      <div>
                        <label className="input-sublabel">Time Slot *</label>
                        <input
                          type="text"
                          required
                          placeholder="e.g. 05:30 PM - 07:30 PM"
                          value={newActTimeSlot}
                          onChange={(e) => setNewActTimeSlot(e.target.value)}
                          className="form-input"
                        />
                      </div>
                    </div>

                    <div className="form-row-3 mb-3">
                      <div>
                        <label className="input-sublabel">Routine Period</label>
                        <select
                          value={newActPeriod}
                          onChange={(e) => setNewActPeriod(e.target.value as 'Morning' | 'Afternoon' | 'Evening' | 'Weekend')}
                          className="form-input"
                        >
                          <option value="Morning">Morning</option>
                          <option value="Afternoon">Afternoon</option>
                          <option value="Evening">Evening</option>
                          <option value="Weekend">Weekend</option>
                        </select>
                      </div>
                      <div>
                        <label className="input-sublabel">Schedule / Days</label>
                        <input
                          type="text"
                          placeholder="e.g. Daily (Mon – Sat)"
                          value={newActSchedule}
                          onChange={(e) => setNewActSchedule(e.target.value)}
                          className="form-input"
                        />
                      </div>
                      <div>
                        <label className="input-sublabel">Category</label>
                        <select
                          value={newActCategory}
                          onChange={(e) => setNewActCategory(e.target.value)}
                          className="form-input"
                        >
                          <option value="Education">Education</option>
                          <option value="Environment">Environment</option>
                          <option value="Food Drive">Food Drive</option>
                          <option value="Healthcare">Healthcare</option>
                          <option value="Youth & Sports">Youth &amp; Sports</option>
                        </select>
                      </div>
                    </div>

                    <div className="form-row-3 mb-3">
                      <div>
                        <label className="input-sublabel">Location / Hub</label>
                        <input
                          type="text"
                          placeholder="e.g. Sivakasi Study Centers"
                          value={newActLocation}
                          onChange={(e) => setNewActLocation(e.target.value)}
                          className="form-input"
                        />
                      </div>
                      <div>
                        <label className="input-sublabel">Coordinator / Team</label>
                        <input
                          type="text"
                          placeholder="e.g. RCE Academic Mentors"
                          value={newActCoordinator}
                          onChange={(e) => setNewActCoordinator(e.target.value)}
                          className="form-input"
                        />
                      </div>
                      <div>
                        <label className="input-sublabel">Status</label>
                        <select
                          value={newActStatus}
                          onChange={(e) => setNewActStatus(e.target.value)}
                          className="form-input"
                        >
                          <option value="Active Daily">Active Daily</option>
                          <option value="Weekend Routine">Weekend Routine</option>
                          <option value="Scheduled">Scheduled</option>
                        </select>
                      </div>
                    </div>

                    <ImageUploadInput
                      label="Activity Photo (Optional)"
                      value={newActImage}
                      onChange={setNewActImage}
                      helpText="Upload a representative photo for this daily routine"
                      previewHeight="130px"
                    />

                    <div className="form-group mb-4">
                      <label className="input-sublabel">Routine Description *</label>
                      <textarea
                        rows={2}
                        required
                        placeholder="Describe what happens during this daily activity..."
                        value={newActDescription}
                        onChange={(e) => setNewActDescription(e.target.value)}
                        className="form-input textarea"
                      ></textarea>
                    </div>

                    <div className="flex justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => setShowAddActivity(false)}
                        className="btn-outline"
                      >
                        Cancel
                      </button>
                      <button type="submit" className="btn-primary">
                        <Save size={16} />
                        <span>Publish Daily Routine</span>
                      </button>
                    </div>
                  </form>
                </div>
              )}

              <div className="admin-stories-grid">
                {allActivities.map((act) => (
                  <div
                    key={act.id}
                    className="bg-white border border-blue-100 rounded-2xl overflow-hidden shadow-sm hover:shadow-md transition-all flex flex-col"
                  >
                    {act.image && (
                      <div className="relative h-40 w-full bg-blue-50 overflow-hidden">
                        <img
                          src={getSafeImageUrl(act.image)}
                          alt={act.title}
                          className="w-full h-full object-cover"
                        />
                        <div className="absolute top-3 left-3 right-3 flex items-center justify-between gap-2">
                          <span className="inline-flex items-center px-2.5 py-1 rounded-full text-[11px] font-bold bg-white/95 text-blue-900 shadow-sm">
                            {act.period} • {act.category}
                          </span>
                          <span className="inline-flex items-center px-2.5 py-1 rounded-full text-[11px] font-bold bg-emerald-600 text-white shadow-sm">
                            {act.status || 'Active Daily'}
                          </span>
                        </div>
                      </div>
                    )}
                    <div className="p-4 flex-1 flex flex-col gap-2">
                      <div className="flex items-center justify-between gap-2 text-xs font-bold text-blue-700">
                        <span className="inline-flex items-center gap-1">
                          <Clock size={13} />
                          {act.timeSlot}
                        </span>
                        <span className="text-slate-500 font-semibold">{act.schedule}</span>
                      </div>
                      <h4 className="text-base font-extrabold text-slate-900">{act.title}</h4>
                      <p className="text-sm text-slate-600 leading-relaxed flex-1">{act.description}</p>
                      <div className="text-xs text-slate-500 pt-1">
                        📍 {act.location} • 👥 {act.coordinator}
                      </div>
                    </div>
                    <div className="admin-card-footer-corners mt-auto">
                      <button
                        type="button"
                        onClick={() => setEditingActivity({ ...act })}
                        className="admin-corner-btn edit"
                        title="Edit Daily Routine"
                      >
                        <Edit3 size={14} />
                        <span>Edit</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteActivity(act.id)}
                        className="admin-corner-btn delete"
                        title="Delete Daily Routine"
                      >
                        <Trash2 size={14} />
                        <span>Delete</span>
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              {allActivities.length === 0 && (
                <div className="admin-empty-state mt-4">
                  <p>No daily routines published yet. Click "Add Daily Routine" above to get started.</p>
                </div>
              )}
            </div>
          );
        })()}

        {/* ==============================================================
            TAB: RCE ACHIEVEMENTS & HONORS MANAGER
           ============================================================== */}
        {activeTab === 'media' && mediaSubTab === 'achievements' && (() => {
          const allAchievements = adminData?.achievements || [];
          const fallbackPhoto = 'https://images.unsplash.com/photo-1523240795612-9a054b0db644?auto=format&fit=crop&w=900&q=80';

          return (
            <div className="admin-content-view">
              <div className="admin-section-header">
                <div>
                  <h2 className="admin-section-title">RCE Achievements &amp; Honors</h2>
                  <p className="text-sm text-slate-600 mt-1">
                    Manage state awards, educational milestones, institutional MoUs, and recognitions shown on the Achievements page.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setShowAddAchievement(!showAddAchievement)}
                  className={showAddAchievement ? 'btn-outline' : 'btn-primary'}
                >
                  {showAddAchievement ? <ChevronUp size={15} /> : <Trophy size={15} />}
                  <span>{showAddAchievement ? 'Close Form' : 'Add Achievement'}</span>
                </button>
              </div>

              {showAddAchievement && (
                <div className="admin-form-card mb-6 animate-slideDown">
                  <h3 className="admin-card-title mb-3">Add New Achievement / Honor</h3>
                  <form onSubmit={handleAddAchievement}>
                    <div className="form-row-2 mb-3">
                      <div>
                        <label className="input-sublabel">Achievement Title *</label>
                        <input
                          type="text"
                          required
                          placeholder="e.g. Tamil Nadu Govt. Green Award"
                          value={newAchTitle}
                          onChange={(e) => setNewAchTitle(e.target.value)}
                          className="form-input"
                        />
                      </div>
                      <div>
                        <label className="input-sublabel">Category</label>
                        <select
                          value={newAchCategory}
                          onChange={(e) => setNewAchCategory(e.target.value)}
                          className="form-input"
                        >
                          <option value="Government Honor">Government Honor</option>
                          <option value="Education Milestone">Education Milestone</option>
                          <option value="Community Award">Community Award</option>
                          <option value="Institutional MoU">Institutional MoU</option>
                          <option value="Media Recognition">Media Recognition</option>
                        </select>
                      </div>
                    </div>

                    <div className="form-row-3 mb-3">
                      <div>
                        <label className="input-sublabel">Year</label>
                        <input
                          type="text"
                          placeholder="e.g. 2025"
                          value={newAchYear}
                          onChange={(e) => setNewAchYear(e.target.value)}
                          className="form-input"
                        />
                      </div>
                      <div>
                        <label className="input-sublabel">Awarded / Recognized By</label>
                        <input
                          type="text"
                          placeholder="e.g. Govt. of Tamil Nadu"
                          value={newAchAwardedBy}
                          onChange={(e) => setNewAchAwardedBy(e.target.value)}
                          className="form-input"
                        />
                      </div>
                      <div>
                        <label className="input-sublabel">Impact Highlight</label>
                        <input
                          type="text"
                          placeholder="e.g. 1,200+ Students Benefited"
                          value={newAchImpactStat}
                          onChange={(e) => setNewAchImpactStat(e.target.value)}
                          className="form-input"
                        />
                      </div>
                    </div>

                    <ImageUploadInput
                      label="Award / Milestone Photo *"
                      value={newAchPhoto}
                      onChange={setNewAchPhoto}
                      helpText="Upload a photograph of the award, trophy, certificate, or milestone event"
                      previewHeight="140px"
                    />

                    <div className="form-group mb-3">
                      <label className="input-sublabel">Achievement Details *</label>
                      <textarea
                        rows={3}
                        required
                        placeholder="Describe the recognition, event outcome, and impact achieved..."
                        value={newAchDescription}
                        onChange={(e) => setNewAchDescription(e.target.value)}
                        className="form-input textarea"
                      ></textarea>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <label className="inline-flex items-center gap-2 text-sm font-semibold text-slate-700 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={newAchFeatured}
                          onChange={(e) => setNewAchFeatured(e.target.checked)}
                          className="rounded border-blue-300 text-blue-600 focus:ring-blue-500"
                        />
                        <span>Highlight as Milestone Honor</span>
                      </label>

                      <div className="flex justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => setShowAddAchievement(false)}
                          className="btn-outline"
                        >
                          Cancel
                        </button>
                        <button type="submit" className="btn-primary">
                          <Save size={16} />
                          <span>Publish Achievement</span>
                        </button>
                      </div>
                    </div>
                  </form>
                </div>
              )}

              <div className="admin-stories-grid">
                {allAchievements.map((ach) => (
                  <div
                    key={ach.id}
                    className="bg-white border border-blue-100 rounded-2xl overflow-hidden shadow-sm hover:shadow-md transition-all flex flex-col"
                  >
                    <div className="relative h-48 w-full bg-blue-50 overflow-hidden">
                      <img
                        src={getSafeImageUrl(ach.photo, fallbackPhoto)}
                        alt={ach.title}
                        className="w-full h-full object-cover"
                        style={{ objectPosition: 'center 20%' }}
                        onError={(e) => {
                          (e.target as HTMLImageElement).src = fallbackPhoto;
                        }}
                      />
                      <div className="absolute top-3 left-3 right-3 flex items-center justify-between gap-2">
                        <span className="inline-flex items-center px-2.5 py-1 rounded-full text-[11px] font-bold bg-white/95 text-blue-900 shadow-sm">
                          {ach.category}
                        </span>
                        {ach.featured && (
                          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold bg-blue-600 text-white shadow-sm">
                            <Trophy size={11} />
                            <span>Milestone Honor</span>
                          </span>
                        )}
                      </div>
                      {ach.year && (
                        <span className="absolute bottom-3 left-3 inline-flex items-center px-2.5 py-0.5 rounded-md text-[11px] font-bold bg-slate-900/85 text-white">
                          {ach.year}
                        </span>
                      )}
                    </div>

                    <div className="p-4 flex-1 flex flex-col gap-2">
                      <div className="text-xs font-bold text-blue-700">{ach.awardedBy}</div>
                      <h4 className="text-base font-extrabold text-slate-900">{ach.title}</h4>
                      <p className="text-sm text-slate-600 leading-relaxed flex-1">
                        {ach.description}
                      </p>
                      {ach.impactStat && (
                        <div className="inline-flex items-center self-start px-2.5 py-1 rounded-full text-xs font-bold bg-blue-50 text-blue-800 border border-blue-200">
                          {ach.impactStat}
                        </div>
                      )}
                    </div>

                    <div className="admin-card-footer-corners mt-auto">
                      <button
                        type="button"
                        onClick={() => setEditingAchievement({ ...ach })}
                        className="admin-corner-btn edit"
                        title="Edit Achievement"
                      >
                        <Edit3 size={14} />
                        <span>Edit</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteAchievement(ach.id)}
                        className="admin-corner-btn delete"
                        title="Delete Achievement"
                      >
                        <Trash2 size={14} />
                        <span>Delete</span>
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              {allAchievements.length === 0 && (
                <div className="admin-empty-state mt-4">
                  <p>No achievements published yet. Click "Add Achievement" above to showcase RCE honors.</p>
                </div>
              )}
            </div>
          );
        })()}

        {/* ==============================================================
            TAB: MONTHLY CONSTANT CAROUSEL MANAGER
           ============================================================== */}
        {activeTab === 'events' && eventsSubTab === 'monthly' && (() => {
          const allMonthly = adminData?.monthlyEvents || [];
          const monthNames = [
            'January', 'February', 'March', 'April', 'May', 'June',
            'July', 'August', 'September', 'October', 'November', 'December',
          ];
          return (
            <div className="admin-content-view">
              <div className="admin-section-header-bar">
                <div>
                  <h3 className="admin-section-title">🗓️ Monthly Constant Events Carousel</h3>
                  <p className="admin-section-subtitle">
                    Manage recurring monthly events shown in the carousel directly above YouTube Videos on the home page
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setShowAddMonthly(!showAddMonthly)}
                  className="btn-primary btn-admin-header-action"
                >
                  {showAddMonthly ? <ChevronUp size={15} /> : <Repeat size={15} />}
                  <span>{showAddMonthly ? 'Close Form' : 'Add Monthly Event'}</span>
                </button>
              </div>

              {showAddMonthly && (
                <div className="admin-box mb-6 border-blue-200 bg-blue-50/40">
                  <h4 className="font-bold text-slate-900 mb-4 flex items-center gap-2">
                    <Calendar size={18} className="text-blue-600" />
                    <span>Add Constant Monthly Carousel Event</span>
                  </h4>
                  <form onSubmit={handleAddMonthlyEvent}>
                    <div className="form-row-3 mb-3">
                      <div>
                        <label className="input-sublabel">Month *</label>
                        <select
                          value={newMonthlyMonth}
                          onChange={(e) => {
                            const m = e.target.value;
                            setNewMonthlyMonth(m);
                            setNewMonthlySchedule(`2nd Sunday • Every ${m}`);
                          }}
                          className="form-input"
                        >
                          {monthNames.map((m) => (
                            <option key={m} value={m}>{m}</option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label className="input-sublabel">Event Title *</label>
                        <input
                          type="text"
                          required
                          placeholder="e.g. Arogya Eye Screening Camp"
                          value={newMonthlyTitle}
                          onChange={(e) => setNewMonthlyTitle(e.target.value)}
                          className="form-input"
                        />
                      </div>
                      <div>
                        <label className="input-sublabel">Recurring Schedule</label>
                        <input
                          type="text"
                          placeholder="e.g. 2nd Sunday • Constant Monthly"
                          value={newMonthlySchedule}
                          onChange={(e) => setNewMonthlySchedule(e.target.value)}
                          className="form-input"
                        />
                      </div>
                    </div>

                    <div className="form-row-3 mb-3">
                      <div>
                        <label className="input-sublabel">Category</label>
                        <input
                          type="text"
                          placeholder="e.g. Education, Healthcare, Environment"
                          value={newMonthlyCategory}
                          onChange={(e) => setNewMonthlyCategory(e.target.value)}
                          className="form-input"
                        />
                      </div>
                      <div>
                        <label className="input-sublabel">Location / Hub</label>
                        <input
                          type="text"
                          placeholder="e.g. Sivakasi Community Center"
                          value={newMonthlyLocation}
                          onChange={(e) => setNewMonthlyLocation(e.target.value)}
                          className="form-input"
                        />
                      </div>
                      <div>
                        <label className="input-sublabel">Badge Status</label>
                        <select
                          value={newMonthlyStatus}
                          onChange={(e) => setNewMonthlyStatus(e.target.value)}
                          className="form-input"
                        >
                          <option value="Constant Monthly">Constant Monthly</option>
                          <option value="Annual Signature">Annual Signature</option>
                          <option value="Active Recurring">Active Recurring</option>
                        </select>
                      </div>
                    </div>

                    <div className="form-row-2 mb-3">
                      <div>
                        <label className="input-sublabel">VIP Guest / Chief Dignitary (Optional)</label>
                        <input
                          type="text"
                          placeholder="e.g. Dr. M. Sundaram (District Officer)"
                          value={newMonthlyChiefGuest}
                          onChange={(e) => setNewMonthlyChiefGuest(e.target.value)}
                          className="form-input"
                        />
                      </div>
                      <div>
                        <label className="input-sublabel">Lead Coordinator / Wing</label>
                        <input
                          type="text"
                          placeholder="e.g. Aravindhan K. & Education Wing"
                          value={newMonthlyLeader}
                          onChange={(e) => setNewMonthlyLeader(e.target.value)}
                          className="form-input"
                        />
                      </div>
                    </div>

                    <ImageUploadInput
                      label="Carousel Slide Image"
                      value={newMonthlyImage}
                      onChange={setNewMonthlyImage}
                      helpText="Upload a clear landscape photo for this month's carousel slide"
                      previewHeight="140px"
                    />

                    <div className="form-group mb-4">
                      <label className="input-sublabel">Short Description *</label>
                      <textarea
                        rows={2}
                        required
                        placeholder="Describe this constant monthly event..."
                        value={newMonthlyDescription}
                        onChange={(e) => setNewMonthlyDescription(e.target.value)}
                        className="form-input textarea"
                      ></textarea>
                    </div>

                    <div className="flex justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => setShowAddMonthly(false)}
                        className="btn-outline"
                      >
                        Cancel
                      </button>
                      <button type="submit" className="btn-primary">
                        <Save size={16} />
                        <span>Add to Monthly Carousel</span>
                      </button>
                    </div>
                  </form>
                </div>
              )}

              <div className="admin-monthly-grid">
                {allMonthly.map((item) => (
                  <div
                    key={item.id}
                    className="admin-monthly-card"
                  >
                    {item.image && (
                      <div className="admin-monthly-thumb-wrap">
                        <img
                          src={getSafeImageUrl(item.image)}
                          alt={`${item.month} - ${item.title}`}
                          className="admin-monthly-thumb-img"
                        />
                        <div className="admin-monthly-thumb-badges">
                          <span className="admin-monthly-month-pill">
                            {item.month}
                          </span>
                          <span className="admin-monthly-status-pill">
                            {item.status || 'Constant Monthly'}
                          </span>
                        </div>
                      </div>
                    )}
                    <div className="admin-monthly-body">
                      <div className="admin-monthly-meta-row">
                        <span className="admin-monthly-cat">{item.category}</span>
                        <span className="admin-monthly-sched">{item.schedule}</span>
                      </div>
                      <h4 className="admin-monthly-title">{item.title}</h4>
                      <p className="admin-monthly-desc">{item.description}</p>
                      <div className="admin-monthly-info-list">
                        <div>📍 {item.location}</div>
                        {item.chiefGuest && (
                          <div className="admin-monthly-vip">🏆 VIP Guest: {item.chiefGuest}</div>
                        )}
                      </div>
                    </div>
                    <div className="admin-monthly-footer">
                      <div className="admin-card-footer-corners">
                        <button
                          type="button"
                          onClick={() => setEditingMonthlyEvent({ ...item })}
                          className="admin-corner-btn edit"
                          title="Edit Monthly Event"
                        >
                          <Edit3 size={14} />
                          <span>Edit</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteMonthlyEvent(item.id)}
                          className="admin-corner-btn delete"
                          title="Delete Monthly Event"
                        >
                          <Trash2 size={14} />
                          <span>Delete</span>
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {allMonthly.length === 0 && (
                <div className="admin-empty-state mt-4">
                  <p>No monthly carousel events yet. Click "Add Monthly Event" above to publish recurring monthly drives.</p>
                </div>
              )}
            </div>
          );
        })()}
      </main>

      {/* ==============================================================
          MODAL: EDIT PROJECT
         ============================================================== */}
      {editingProject && (
        <div className="modal-overlay" onClick={() => setEditingProject(null)}>
          <div className="modal-content admin-modal-edit" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <div className="modal-title-group">
                <span className="admin-edit-badge"><Edit3 size={12} /> EDIT PROJECT</span>
                <h2 className="modal-title">{editingProject.title}</h2>
              </div>
              <button
                type="button"
                className="modal-close-btn"
                onClick={() => setEditingProject(null)}
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSaveEditedProject} className="modal-body p-6">
              <div className="form-group mb-3">
                <label className="input-sublabel">Project Title *</label>
                <input
                  type="text"
                  required
                  value={editingProject.title}
                  onChange={(e) => setEditingProject({ ...editingProject, title: e.target.value })}
                  className="form-input"
                />
              </div>

              <div className="form-group mb-3">
                <label className="input-sublabel">Live Project Purpose (Mode)</label>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => setEditingProject({ ...editingProject, actionType: 'donate' })}
                    className={getProjectActionType(editingProject) === 'donate' ? 'btn-primary text-xs px-4 py-2' : 'btn-outline text-xs px-4 py-2'}
                  >
                    💰 Fundraise / Donate
                  </button>
                  <button
                    type="button"
                    onClick={() => setEditingProject({ ...editingProject, actionType: 'register' })}
                    className={getProjectActionType(editingProject) === 'register' ? 'btn-primary text-xs px-4 py-2' : 'btn-outline text-xs px-4 py-2'}
                  >
                    📋 Event Registration
                  </button>
                </div>
              </div>

              <div className="form-row-2 mb-3">
                <div>
                  <label className="input-sublabel">Category</label>
                  <select
                    value={editingProject.category}
                    onChange={(e) => setEditingProject({ ...editingProject, category: e.target.value })}
                    className="form-input"
                  >
                    <option value="Marathon">Marathon</option>
                    <option value="Education">Education</option>
                    <option value="Environment">Environment</option>
                    <option value="Healthcare">Healthcare</option>
                    <option value="Relief">Relief & Hunger</option>
                    <option value="Culture & Youth">Culture & Youth</option>
                  </select>
                </div>
                <div>
                  <label className="input-sublabel">Beneficiaries Tag</label>
                  <input
                    type="text"
                    value={editingProject.beneficiaries || ''}
                    onChange={(e) => setEditingProject({ ...editingProject, beneficiaries: e.target.value })}
                    className="form-input"
                  />
                </div>
              </div>

              {getProjectActionType(editingProject) === 'donate' ? (
                <div className="form-row-2 mb-3">
                  <div>
                    <label className="input-sublabel">Goal (₹)</label>
                    <input
                      type="number"
                      value={editingProject.goal}
                      onChange={(e) => setEditingProject({ ...editingProject, goal: Number(e.target.value) })}
                      className="form-input"
                    />
                  </div>
                  <div>
                    <label className="input-sublabel">Raised (₹)</label>
                    <input
                      type="number"
                      value={editingProject.raised}
                      onChange={(e) => setEditingProject({ ...editingProject, raised: Number(e.target.value) })}
                      className="form-input"
                    />
                  </div>
                </div>
              ) : (
                <div className="mb-3">
                  <div className="flex items-center gap-2 px-3 py-2.5 rounded-lg bg-emerald-50 border border-emerald-200 text-xs font-semibold text-emerald-800 mb-3">
                    <ClipboardCheck size={15} className="flex-shrink-0" />
                    <span>Uses built-in RCE Registration Form — participants appear in Projects → Registrations tab.</span>
                  </div>
                  <EventFormBuilder
                    registrationEnabled={editingProject.registrationEnabled ?? true}
                    onToggleRegistration={(enabled) =>
                      setEditingProject({ ...editingProject, registrationEnabled: enabled })
                    }
                    allowGroupCount={Boolean(editingProject.allowGroupCount)}
                    onToggleAllowGroupCount={(allow) =>
                      setEditingProject({ ...editingProject, allowGroupCount: allow })
                    }
                    slotsTotal={editingProject.slotsTotal ?? 100}
                    onChangeSlotsTotal={(slots) =>
                      setEditingProject({ ...editingProject, slotsTotal: slots })
                    }
                    fields={editingProject.formFields || []}
                    onChangeFields={(fields) =>
                      setEditingProject({ ...editingProject, formFields: fields })
                    }
                  />
                </div>
              )}

              <div className="form-group mb-3">
                <label className="input-sublabel">Tagline</label>
                <input
                  type="text"
                  value={editingProject.tagline}
                  onChange={(e) => setEditingProject({ ...editingProject, tagline: e.target.value })}
                  className="form-input"
                />
              </div>

              <ImageUploadInput
                label="Project Banner Image"
                value={editingProject.image || ''}
                onChange={(url) => setEditingProject({ ...editingProject, image: url })}
                helpText="Upload new banner photo to replace current project image"
                previewHeight="150px"
              />

              <div className="form-group mb-3">
                <label className="input-sublabel">Description</label>
                <textarea
                  rows={3}
                  value={editingProject.description}
                  onChange={(e) => setEditingProject({ ...editingProject, description: e.target.value })}
                  className="form-input textarea"
                ></textarea>
              </div>

              <div className="modal-actions-bar mt-4">
                <button
                  type="button"
                  onClick={() => setEditingProject(null)}
                  className="btn-outline"
                >
                  Cancel
                </button>
                <button type="submit" className="btn-primary">
                  <Save size={16} /> Save Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ==============================================================
          MODAL: EDIT EVENT / INITIATIVE
         ============================================================== */}
      {editingEvent && (
        <div className="modal-overlay" onClick={() => setEditingEvent(null)}>
          <div className="modal-content admin-modal-edit" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <div className="modal-title-group">
                <span className="admin-edit-badge"><Edit3 size={12} /> EDIT EVENT</span>
                <h2 className="modal-title">{editingEvent.title}</h2>
              </div>
              <button
                type="button"
                className="modal-close-btn"
                onClick={() => setEditingEvent(null)}
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSaveEditedEvent} className="modal-body p-6">
              <div className="form-group mb-3">
                <label className="input-sublabel">Event Title *</label>
                <input
                  type="text"
                  required
                  value={editingEvent.title}
                  onChange={(e) => setEditingEvent({ ...editingEvent, title: e.target.value })}
                  className="form-input"
                />
              </div>

              <div className="form-row-2 mb-3">
                <div>
                  <label className="input-sublabel">Category</label>
                  <input
                    type="text"
                    required
                    placeholder="Type category (e.g. ₹5 Paadasaalai, Kalvi Mela...)"
                    value={editingEvent.category || ''}
                    onChange={(e) => setEditingEvent({ ...editingEvent, category: e.target.value })}
                    className="form-input"
                    list="event-category-suggestions"
                  />
                </div>
                <div>
                  <label className="input-sublabel">Status</label>
                  <select
                    value={editingEvent.status || 'Conducted'}
                    onChange={(e) => setEditingEvent({ ...editingEvent, status: e.target.value })}
                    className="form-input"
                  >
                    <option value="Conducted">Conducted / Completed</option>
                    <option value="Ongoing Flagship">Ongoing Flagship Movement</option>
                    <option value="Annual Program">Annual Flagship Program</option>
                    <option value="Upcoming">Upcoming</option>
                  </select>
                </div>
              </div>

              <div className="form-row-2 mb-3">
                <div>
                  <label className="input-sublabel">Date *</label>
                  <input
                    type="date"
                    required
                    value={editingEvent.date}
                    onChange={(e) => setEditingEvent({ ...editingEvent, date: e.target.value })}
                    className="form-input"
                  />
                </div>
                <div>
                  <label className="input-sublabel">Timing / Duration</label>
                  <input
                    type="text"
                    value={editingEvent.time || ''}
                    placeholder="e.g. 05:30 PM - 07:30 PM Daily"
                    onChange={(e) => setEditingEvent({ ...editingEvent, time: e.target.value })}
                    className="form-input"
                  />
                </div>
              </div>

              <div className="form-row-2 mb-3">
                <div>
                  <label className="input-sublabel">Students / Beneficiaries Impacted</label>
                  <input
                    type="text"
                    placeholder="e.g. 1,200+ Students Daily"
                    value={editingEvent.studentsImpacted || editingEvent.beneficiaries || ''}
                    onChange={(e) => setEditingEvent({ ...editingEvent, studentsImpacted: e.target.value })}
                    className="form-input"
                  />
                </div>
                <div>
                  <label className="input-sublabel">Location / School / Venue</label>
                  <input
                    type="text"
                    value={editingEvent.location}
                    onChange={(e) => setEditingEvent({ ...editingEvent, location: e.target.value })}
                    className="form-input"
                  />
                </div>
              </div>

              <ImageUploadInput
                label="Event Photograph"
                value={editingEvent.image || ''}
                onChange={(url) => setEditingEvent({ ...editingEvent, image: url, images: url ? [url] : [] })}
                helpText="Upload new photo to replace current event picture"
                previewHeight="160px"
              />

              <div className="form-row-2 mb-3">
                <div>
                  <label className="input-sublabel">Lead Coordinator / Team</label>
                  <input
                    type="text"
                    value={editingEvent.leader || ''}
                    onChange={(e) => setEditingEvent({ ...editingEvent, leader: e.target.value })}
                    className="form-input"
                  />
                </div>
                <div>
                  <label className="input-sublabel">Chief Guest / Dignitaries</label>
                  <input
                    type="text"
                    placeholder="Special dignitaries who attended"
                    value={editingEvent.chiefGuest || ''}
                    onChange={(e) => setEditingEvent({ ...editingEvent, chiefGuest: e.target.value })}
                    className="form-input"
                  />
                </div>
              </div>

              <div className="form-row-2 mb-3">
                <div>
                  <label className="input-sublabel">Key Highlights (comma-separated)</label>
                  <input
                    type="text"
                    placeholder="e.g. Free STEM kits, 15 Schools Reached, DEO Attended"
                    value={Array.isArray(editingEvent.highlights) ? editingEvent.highlights.join(', ') : (editingEvent.highlights || '')}
                    onChange={(e) => setEditingEvent({ ...editingEvent, highlights: e.target.value.split(',').map(s => s.trim()).filter(Boolean) })}
                    className="form-input"
                  />
                </div>
                <div>
                  <label className="input-sublabel">Registration / Form Link (Optional)</label>
                  <input
                    type="url"
                    placeholder="Paste form link (e.g. https://forms.gle/...)"
                    value={editingEvent.formUrl || ''}
                    onChange={(e) => setEditingEvent({ ...editingEvent, formUrl: e.target.value })}
                    className="form-input"
                  />
                  {editingEvent.formUrl && editingEvent.formUrl.trim() && (
                    <span className={`text-[11px] mt-1 block font-semibold ${isEventScheduleOver(editingEvent.date, editingEvent.status) ? "text-blue-700" : "text-emerald-700"}`}>
                      {isEventScheduleOver(editingEvent.date, editingEvent.status)
                        ? "⚠️ Schedule முடிந்துவிட்டதால் முகப்புப் பக்கத்தில் 'Form Closed / Disabled' என்று தோன்றும்."
                        : "✅ Schedule முடிவடையாததால் முகப்புப் பக்கத்தில் படிவம் Active-ஆக தோன்றும்."}
                    </span>
                  )}
                </div>
              </div>

              <div className="form-group mb-3">
                <label className="input-sublabel flex items-center justify-between">
                  <span className="flex items-center gap-1.5 font-semibold text-slate-800">
                    <Video size={14} className="text-red-600" />
                    <span>YouTube Video Coverage Link (Optional / விருப்பப்பட்டால்)</span>
                  </span>
                  {editingEvent.youtubeUrl && extractYouTubeId(editingEvent.youtubeUrl) && (
                    <span className="text-xs text-emerald-700 font-semibold flex items-center gap-1">
                      <CheckCircle2 size={12} /> Video ID: {extractYouTubeId(editingEvent.youtubeUrl)}
                    </span>
                  )}
                </label>
                <div className="relative">
                  <input
                    type="url"
                    placeholder="Paste YouTube link (e.g. https://www.youtube.com/watch?v=... or https://youtu.be/...)"
                    value={editingEvent.youtubeUrl || ''}
                    onChange={(e) => setEditingEvent({ ...editingEvent, youtubeUrl: e.target.value })}
                    className="form-input pr-10"
                  />
                  {editingEvent.youtubeUrl && (
                    <button
                      type="button"
                      onClick={() => setEditingEvent({ ...editingEvent, youtubeUrl: '' })}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 text-xs px-1.5 py-0.5 rounded"
                      title="Clear link"
                    >
                      ✕
                    </button>
                  )}
                </div>
                {editingEvent.youtubeUrl && extractYouTubeId(editingEvent.youtubeUrl) && (
                  <div className="mt-2 p-2.5 bg-slate-50 border border-slate-200 rounded-xl flex items-center gap-3">
                    <img
                      src={`https://img.youtube.com/vi/${extractYouTubeId(editingEvent.youtubeUrl)}/mqdefault.jpg`}
                      alt="YouTube preview"
                      className="w-28 h-16 object-cover rounded-lg border border-slate-300 flex-shrink-0 shadow-sm"
                    />
                    <div className="text-xs text-slate-600">
                      <strong className="text-slate-900 block font-semibold">✅ YouTube Video Attached to Event</strong>
                      <span>This video player will be embedded directly in the event details modal on the live website.</span>
                    </div>
                  </div>
                )}
              </div>

              <div className="form-group mb-4">
                <label className="input-sublabel">Description & Achievements</label>
                <textarea
                  rows={3}
                  value={editingEvent.description}
                  onChange={(e) => setEditingEvent({ ...editingEvent, description: e.target.value })}
                  className="form-input textarea"
                ></textarea>
              </div>

              <div className="modal-actions-bar mt-4">
                <button
                  type="button"
                  onClick={() => setEditingEvent(null)}
                  className="btn-outline"
                >
                  Cancel
                </button>
                <button type="submit" className="btn-primary">
                  <Save size={16} /> Save Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ==============================================================
          MODAL: EDIT GALLERY PHOTO
         ============================================================== */}
      {editingGallery && (
        <div className="modal-overlay" onClick={() => setEditingGallery(null)}>
          <div className="modal-content admin-modal-edit" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <div className="modal-title-group">
                <span className="admin-edit-badge"><Edit3 size={12} /> EDIT GALLERY PHOTO</span>
                <h2 className="modal-title">{editingGallery.title}</h2>
              </div>
              <button
                type="button"
                className="modal-close-btn"
                onClick={() => setEditingGallery(null)}
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleUpdateGalleryItem} className="modal-body p-6">
              <div className="form-group mb-3">
                <label className="input-sublabel">Photo Title *</label>
                <input
                  type="text"
                  required
                  value={editingGallery.title}
                  onChange={(e) => setEditingGallery({ ...editingGallery, title: e.target.value })}
                  className="form-input"
                />
              </div>

              <div className="form-row-2 mb-3">
                <div>
                  <label className="input-sublabel">Category</label>
                  <select
                    value={editingGallery.category}
                    onChange={(e) => setEditingGallery({ ...editingGallery, category: e.target.value })}
                    className="form-input"
                  >
                    <option value="Environment">Environment</option>
                    <option value="Education">Education</option>
                    <option value="Healthcare">Healthcare</option>
                    <option value="Relief">Relief</option>
                    <option value="Youth">Youth</option>
                    <option value="Empowerment">Empowerment</option>
                  </select>
                </div>
                <div>
                  <label className="input-sublabel">Year</label>
                  <input
                    type="text"
                    value={editingGallery.year}
                    onChange={(e) => setEditingGallery({ ...editingGallery, year: e.target.value })}
                    className="form-input"
                  />
                </div>
              </div>

              <div className="form-group mb-3">
                <label className="input-sublabel">Location</label>
                <input
                  type="text"
                  value={editingGallery.location}
                  onChange={(e) => setEditingGallery({ ...editingGallery, location: e.target.value })}
                  className="form-input"
                />
              </div>

              <ImageUploadInput
                label="Gallery Photograph"
                required
                value={editingGallery.image || ''}
                onChange={(url) => setEditingGallery({ ...editingGallery, image: url })}
                helpText="Upload new photo to replace this gallery picture"
                previewHeight="160px"
              />

              <div className="modal-actions-bar mt-4">
                <button
                  type="button"
                  onClick={() => setEditingGallery(null)}
                  className="btn-outline"
                >
                  Cancel
                </button>
                <button type="submit" className="btn-primary">
                  <Save size={16} /> Save Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ==============================================================
          MODAL: EDIT TESTIMONIAL STORY
         ============================================================== */}
      {editingStory && (
        <div className="modal-overlay" onClick={() => setEditingStory(null)}>
          <div className="modal-content admin-modal-edit" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <div className="modal-title-group">
                <span className="admin-edit-badge"><Edit3 size={12} /> EDIT STORY</span>
                <h2 className="modal-title">{editingStory.name}</h2>
              </div>
              <button
                type="button"
                className="modal-close-btn"
                onClick={() => setEditingStory(null)}
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleUpdateStory} className="modal-body p-6">
              <div className="form-group mb-3">
                <label className="input-sublabel">Testimonial Category *</label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => setEditingStory({ ...editingStory, category: 'member' })}
                    className={`flex items-center gap-2.5 p-3 rounded-xl border-2 text-left transition-all ${
                      getStoryCategory(editingStory) === 'member'
                        ? 'border-blue-600 bg-blue-50 text-blue-900'
                        : 'border-slate-200 bg-white text-slate-700'
                    }`}
                  >
                    <Users size={16} className={getStoryCategory(editingStory) === 'member' ? 'text-blue-600' : 'text-slate-500'} />
                    <div>
                      <div className="font-bold text-xs">RCE Member</div>
                      <div className="text-[11px] opacity-75">Volunteers & Coordinators</div>
                    </div>
                  </button>
                  <button
                    type="button"
                    onClick={() => setEditingStory({ ...editingStory, category: 'guest' })}
                    className={`flex items-center gap-2.5 p-3 rounded-xl border-2 text-left transition-all ${
                      getStoryCategory(editingStory) === 'guest'
                        ? 'border-sky-600 bg-sky-50 text-sky-950'
                        : 'border-slate-200 bg-white text-slate-700'
                    }`}
                  >
                    <Award size={16} className={getStoryCategory(editingStory) === 'guest' ? 'text-sky-600' : 'text-slate-500'} />
                    <div>
                      <div className="font-bold text-xs">Distinguished Guest</div>
                      <div className="text-[11px] opacity-75">Chief Guests & Parents</div>
                    </div>
                  </button>
                </div>
              </div>

              <div className="form-group mb-3">
                <label className="input-sublabel">Full Name *</label>
                <input
                  type="text"
                  required
                  value={editingStory.name}
                  onChange={(e) => setEditingStory({ ...editingStory, name: e.target.value })}
                  className="form-input"
                />
              </div>

              <div className="form-row-2 mb-3">
                <div>
                  <label className="input-sublabel">Role / Association</label>
                  <input
                    type="text"
                    value={editingStory.role}
                    onChange={(e) => setEditingStory({ ...editingStory, role: e.target.value })}
                    className="form-input"
                  />
                </div>
                <div>
                  <label className="input-sublabel">Location</label>
                  <input
                    type="text"
                    value={editingStory.location}
                    onChange={(e) => setEditingStory({ ...editingStory, location: e.target.value })}
                    className="form-input"
                  />
                </div>
              </div>

              <div className="form-group mb-3">
                <label className="input-sublabel">Impact Tag</label>
                <input
                  type="text"
                  value={editingStory.impactTag}
                  onChange={(e) => setEditingStory({ ...editingStory, impactTag: e.target.value })}
                  className="form-input"
                />
              </div>

              <ImageUploadInput
                label="Person / Beneficiary Photo"
                value={editingStory.avatar || ''}
                onChange={(url) => setEditingStory({ ...editingStory, avatar: url })}
                helpText="Upload new photo or avatar for this testimonial"
                previewHeight="120px"
              />

              <div className="form-group mb-4">
                <label className="input-sublabel">Testimonial Quote *</label>
                <textarea
                  rows={3}
                  required
                  value={editingStory.quote}
                  onChange={(e) => setEditingStory({ ...editingStory, quote: e.target.value })}
                  className="form-input textarea"
                ></textarea>
              </div>

              <div className="modal-actions-bar mt-4">
                <button
                  type="button"
                  onClick={() => setEditingStory(null)}
                  className="btn-outline"
                >
                  Cancel
                </button>
                <button type="submit" className="btn-primary">
                  <Save size={16} /> Save Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ==============================================================
          MODAL: EDIT LEADERSHIP PILLAR
         ============================================================== */}
      {editingPillar && (
        <div className="modal-overlay" onClick={() => setEditingPillar(null)}>
          <div className="modal-content admin-modal-edit" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <div className="modal-title-group">
                <span className="admin-edit-badge"><Crown size={12} /> EDIT LEADERSHIP PILLAR</span>
                <h2 className="modal-title">{editingPillar.name}</h2>
              </div>
              <button
                type="button"
                className="modal-close-btn"
                onClick={() => setEditingPillar(null)}
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleUpdatePillar} className="modal-body p-6">
              <div className="form-row-2 mb-3">
                <div>
                  <label className="input-sublabel">Leader Full Name *</label>
                  <input
                    type="text"
                    required
                    value={editingPillar.name}
                    onChange={(e) => setEditingPillar({ ...editingPillar, name: e.target.value })}
                    className="form-input"
                  />
                </div>
                <div>
                  <label className="input-sublabel">Leadership Position / Designation *</label>
                  <input
                    type="text"
                    required
                    value={editingPillar.position}
                    onChange={(e) => setEditingPillar({ ...editingPillar, position: e.target.value })}
                    className="form-input"
                  />
                </div>
              </div>

              <div className="form-row-3 mb-3">
                <div>
                  <label className="input-sublabel">Wing / Division</label>
                  <select
                    value={editingPillar.wing || 'Core Executive'}
                    onChange={(e) => setEditingPillar({ ...editingPillar, wing: e.target.value })}
                    className="form-input"
                  >
                    <option value="Core Executive">Core Executive</option>
                    <option value="Education Wing">Education Wing</option>
                    <option value="Program Leadership">Program Leadership</option>
                    <option value="Student Leadership">Student Leadership</option>
                  </select>
                </div>
                <div>
                  <label className="input-sublabel">Chapter / City</label>
                  <input
                    type="text"
                    value={editingPillar.location || ''}
                    onChange={(e) => setEditingPillar({ ...editingPillar, location: e.target.value })}
                    className="form-input"
                  />
                </div>
                <div>
                  <label className="input-sublabel">Active Since (Year)</label>
                  <input
                    type="text"
                    value={editingPillar.since || ''}
                    onChange={(e) => setEditingPillar({ ...editingPillar, since: e.target.value })}
                    className="form-input"
                  />
                </div>
              </div>

              <ImageUploadInput
                label="Leader Portrait Photo"
                value={editingPillar.photo || ''}
                onChange={(url) => setEditingPillar({ ...editingPillar, photo: url })}
                helpText="Upload a new portrait photo for this leadership member"
                previewHeight="140px"
              />

              <div className="form-group mb-3">
                <label className="input-sublabel">Short Work / Key Responsibility *</label>
                <textarea
                  rows={3}
                  required
                  value={editingPillar.shortWork}
                  onChange={(e) => setEditingPillar({ ...editingPillar, shortWork: e.target.value })}
                  className="form-input textarea"
                ></textarea>
              </div>

              <label className="inline-flex items-center gap-2 text-sm font-semibold text-slate-700 cursor-pointer mb-4">
                <input
                  type="checkbox"
                  checked={Boolean(editingPillar.featured)}
                  onChange={(e) => setEditingPillar({ ...editingPillar, featured: e.target.checked })}
                  className="rounded border-blue-300 text-blue-600 focus:ring-blue-500"
                />
                <span>Highlight with Core Pillar badge</span>
              </label>

              <div className="modal-actions-bar mt-2">
                <button
                  type="button"
                  onClick={() => setEditingPillar(null)}
                  className="btn-outline"
                >
                  Cancel
                </button>
                <button type="submit" className="btn-primary">
                  <Save size={16} /> Save Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ==============================================================
          MODAL: EDIT DAILY ACTIVITY ROUTINE
         ============================================================== */}
      {editingActivity && (
        <div className="modal-overlay" onClick={() => setEditingActivity(null)}>
          <div className="modal-content admin-modal-edit" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <div className="modal-title-group">
                <span className="admin-edit-badge"><Edit3 size={12} /> EDIT DAILY ROUTINE</span>
                <h2 className="modal-title">{editingActivity.title}</h2>
              </div>
              <button
                type="button"
                className="modal-close-btn"
                onClick={() => setEditingActivity(null)}
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleUpdateActivity} className="modal-body p-6">
              <div className="form-row-2 mb-3">
                <div>
                  <label className="input-sublabel">Activity Title *</label>
                  <input
                    type="text"
                    required
                    value={editingActivity.title}
                    onChange={(e) => setEditingActivity({ ...editingActivity, title: e.target.value })}
                    className="form-input"
                  />
                </div>
                <div>
                  <label className="input-sublabel">Time Slot *</label>
                  <input
                    type="text"
                    required
                    value={editingActivity.timeSlot}
                    onChange={(e) => setEditingActivity({ ...editingActivity, timeSlot: e.target.value })}
                    className="form-input"
                  />
                </div>
              </div>

              <div className="form-row-3 mb-3">
                <div>
                  <label className="input-sublabel">Period</label>
                  <select
                    value={editingActivity.period}
                    onChange={(e) => setEditingActivity({ ...editingActivity, period: e.target.value })}
                    className="form-input"
                  >
                    <option value="Morning">Morning</option>
                    <option value="Afternoon">Afternoon</option>
                    <option value="Evening">Evening</option>
                    <option value="Weekend">Weekend</option>
                  </select>
                </div>
                <div>
                  <label className="input-sublabel">Schedule</label>
                  <input
                    type="text"
                    value={editingActivity.schedule}
                    onChange={(e) => setEditingActivity({ ...editingActivity, schedule: e.target.value })}
                    className="form-input"
                  />
                </div>
                <div>
                  <label className="input-sublabel">Category</label>
                  <select
                    value={editingActivity.category}
                    onChange={(e) => setEditingActivity({ ...editingActivity, category: e.target.value })}
                    className="form-input"
                  >
                    <option value="Education">Education</option>
                    <option value="Environment">Environment</option>
                    <option value="Food Drive">Food Drive</option>
                    <option value="Healthcare">Healthcare</option>
                    <option value="Youth & Sports">Youth &amp; Sports</option>
                  </select>
                </div>
              </div>

              <div className="form-row-3 mb-3">
                <div>
                  <label className="input-sublabel">Location</label>
                  <input
                    type="text"
                    value={editingActivity.location}
                    onChange={(e) => setEditingActivity({ ...editingActivity, location: e.target.value })}
                    className="form-input"
                  />
                </div>
                <div>
                  <label className="input-sublabel">Coordinator</label>
                  <input
                    type="text"
                    value={editingActivity.coordinator}
                    onChange={(e) => setEditingActivity({ ...editingActivity, coordinator: e.target.value })}
                    className="form-input"
                  />
                </div>
                <div>
                  <label className="input-sublabel">Status</label>
                  <select
                    value={editingActivity.status}
                    onChange={(e) => setEditingActivity({ ...editingActivity, status: e.target.value })}
                    className="form-input"
                  >
                    <option value="Active Daily">Active Daily</option>
                    <option value="Weekend Routine">Weekend Routine</option>
                    <option value="Scheduled">Scheduled</option>
                  </select>
                </div>
              </div>

              <ImageUploadInput
                label="Activity Photo"
                value={editingActivity.image || ''}
                onChange={(url) => setEditingActivity({ ...editingActivity, image: url })}
                helpText="Upload a representative photo for this daily routine"
                previewHeight="130px"
              />

              <div className="form-group mb-4">
                <label className="input-sublabel">Description *</label>
                <textarea
                  rows={3}
                  required
                  value={editingActivity.description}
                  onChange={(e) => setEditingActivity({ ...editingActivity, description: e.target.value })}
                  className="form-input textarea"
                ></textarea>
              </div>

              <div className="modal-actions-bar mt-2">
                <button
                  type="button"
                  onClick={() => setEditingActivity(null)}
                  className="btn-outline"
                >
                  Cancel
                </button>
                <button type="submit" className="btn-primary">
                  <Save size={16} /> Save Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ==============================================================
          MODAL: EDIT ACHIEVEMENT
         ============================================================== */}
      {editingAchievement && (
        <div className="modal-overlay" onClick={() => setEditingAchievement(null)}>
          <div className="modal-content admin-modal-edit" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <div className="modal-title-group">
                <span className="admin-edit-badge"><Trophy size={12} /> EDIT ACHIEVEMENT</span>
                <h2 className="modal-title">{editingAchievement.title}</h2>
              </div>
              <button
                type="button"
                className="modal-close-btn"
                onClick={() => setEditingAchievement(null)}
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleUpdateAchievement} className="modal-body p-6">
              <div className="form-row-2 mb-3">
                <div>
                  <label className="input-sublabel">Achievement Title *</label>
                  <input
                    type="text"
                    required
                    value={editingAchievement.title}
                    onChange={(e) => setEditingAchievement({ ...editingAchievement, title: e.target.value })}
                    className="form-input"
                  />
                </div>
                <div>
                  <label className="input-sublabel">Category</label>
                  <select
                    value={editingAchievement.category}
                    onChange={(e) => setEditingAchievement({ ...editingAchievement, category: e.target.value })}
                    className="form-input"
                  >
                    <option value="Government Honor">Government Honor</option>
                    <option value="Education Milestone">Education Milestone</option>
                    <option value="Community Award">Community Award</option>
                    <option value="Institutional MoU">Institutional MoU</option>
                    <option value="Media Recognition">Media Recognition</option>
                  </select>
                </div>
              </div>

              <div className="form-row-3 mb-3">
                <div>
                  <label className="input-sublabel">Year</label>
                  <input
                    type="text"
                    value={editingAchievement.year}
                    onChange={(e) => setEditingAchievement({ ...editingAchievement, year: e.target.value })}
                    className="form-input"
                  />
                </div>
                <div>
                  <label className="input-sublabel">Awarded / Recognized By</label>
                  <input
                    type="text"
                    value={editingAchievement.awardedBy}
                    onChange={(e) => setEditingAchievement({ ...editingAchievement, awardedBy: e.target.value })}
                    className="form-input"
                  />
                </div>
                <div>
                  <label className="input-sublabel">Impact Highlight</label>
                  <input
                    type="text"
                    value={editingAchievement.impactStat || ''}
                    onChange={(e) => setEditingAchievement({ ...editingAchievement, impactStat: e.target.value })}
                    className="form-input"
                  />
                </div>
              </div>

              <ImageUploadInput
                label="Award / Milestone Photo"
                value={editingAchievement.photo || ''}
                onChange={(url) => setEditingAchievement({ ...editingAchievement, photo: url })}
                helpText="Upload a new photo for this achievement"
                previewHeight="140px"
              />

              <div className="form-group mb-3">
                <label className="input-sublabel">Achievement Details *</label>
                <textarea
                  rows={3}
                  required
                  value={editingAchievement.description}
                  onChange={(e) => setEditingAchievement({ ...editingAchievement, description: e.target.value })}
                  className="form-input textarea"
                ></textarea>
              </div>

              <label className="inline-flex items-center gap-2 text-sm font-semibold text-slate-700 cursor-pointer mb-4">
                <input
                  type="checkbox"
                  checked={Boolean(editingAchievement.featured)}
                  onChange={(e) => setEditingAchievement({ ...editingAchievement, featured: e.target.checked })}
                  className="rounded border-blue-300 text-blue-600 focus:ring-blue-500"
                />
                <span>Highlight as Milestone Honor</span>
              </label>

              <div className="modal-actions-bar mt-2">
                <button
                  type="button"
                  onClick={() => setEditingAchievement(null)}
                  className="btn-outline"
                >
                  Cancel
                </button>
                <button type="submit" className="btn-primary">
                  <Save size={16} /> Save Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ==============================================================
          MODAL: EDIT MONTHLY CAROUSEL EVENT
         ============================================================== */}
      {editingMonthlyEvent && (
        <div className="modal-overlay" onClick={() => setEditingMonthlyEvent(null)}>
          <div className="modal-content admin-modal-edit" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <div className="modal-title-group">
                <span className="admin-edit-badge"><Edit3 size={12} /> EDIT MONTHLY EVENT</span>
                <h2 className="modal-title">{editingMonthlyEvent.month} — {editingMonthlyEvent.title}</h2>
              </div>
              <button
                type="button"
                className="modal-close-btn"
                onClick={() => setEditingMonthlyEvent(null)}
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleUpdateMonthlyEvent} className="modal-body p-6">
              <div className="form-row-3 mb-3">
                <div>
                  <label className="input-sublabel">Month *</label>
                  <select
                    value={editingMonthlyEvent.month}
                    onChange={(e) => setEditingMonthlyEvent({ ...editingMonthlyEvent, month: e.target.value })}
                    className="form-input"
                  >
                    {[
                      'January', 'February', 'March', 'April', 'May', 'June',
                      'July', 'August', 'September', 'October', 'November', 'December',
                    ].map((m) => (
                      <option key={m} value={m}>{m}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="input-sublabel">Event Title *</label>
                  <input
                    type="text"
                    required
                    value={editingMonthlyEvent.title}
                    onChange={(e) => setEditingMonthlyEvent({ ...editingMonthlyEvent, title: e.target.value })}
                    className="form-input"
                  />
                </div>
                <div>
                  <label className="input-sublabel">Recurring Schedule</label>
                  <input
                    type="text"
                    value={editingMonthlyEvent.schedule}
                    onChange={(e) => setEditingMonthlyEvent({ ...editingMonthlyEvent, schedule: e.target.value })}
                    className="form-input"
                  />
                </div>
              </div>

              <div className="form-row-3 mb-3">
                <div>
                  <label className="input-sublabel">Category</label>
                  <input
                    type="text"
                    value={editingMonthlyEvent.category}
                    onChange={(e) => setEditingMonthlyEvent({ ...editingMonthlyEvent, category: e.target.value })}
                    className="form-input"
                  />
                </div>
                <div>
                  <label className="input-sublabel">Location</label>
                  <input
                    type="text"
                    value={editingMonthlyEvent.location}
                    onChange={(e) => setEditingMonthlyEvent({ ...editingMonthlyEvent, location: e.target.value })}
                    className="form-input"
                  />
                </div>
                <div>
                  <label className="input-sublabel">Badge Status</label>
                  <select
                    value={editingMonthlyEvent.status || 'Constant Monthly'}
                    onChange={(e) => setEditingMonthlyEvent({ ...editingMonthlyEvent, status: e.target.value })}
                    className="form-input"
                  >
                    <option value="Constant Monthly">Constant Monthly</option>
                    <option value="Annual Signature">Annual Signature</option>
                    <option value="Active Recurring">Active Recurring</option>
                  </select>
                </div>
              </div>

              <div className="form-row-2 mb-3">
                <div>
                  <label className="input-sublabel">VIP Guest / Chief Dignitary</label>
                  <input
                    type="text"
                    placeholder="e.g. Dr. M. Sundaram"
                    value={editingMonthlyEvent.chiefGuest || ''}
                    onChange={(e) => setEditingMonthlyEvent({ ...editingMonthlyEvent, chiefGuest: e.target.value })}
                    className="form-input"
                  />
                </div>
                <div>
                  <label className="input-sublabel">Lead Coordinator / Wing</label>
                  <input
                    type="text"
                    placeholder="e.g. RCE Education Wing"
                    value={editingMonthlyEvent.leader || ''}
                    onChange={(e) => setEditingMonthlyEvent({ ...editingMonthlyEvent, leader: e.target.value })}
                    className="form-input"
                  />
                </div>
              </div>

              <ImageUploadInput
                label="Carousel Slide Image"
                value={editingMonthlyEvent.image || ''}
                onChange={(url) => setEditingMonthlyEvent({ ...editingMonthlyEvent, image: url })}
                helpText="Upload a representative photo for this month's carousel slide"
                previewHeight="130px"
              />

              <div className="form-group mb-4">
                <label className="input-sublabel">Description *</label>
                <textarea
                  rows={3}
                  required
                  value={editingMonthlyEvent.description}
                  onChange={(e) => setEditingMonthlyEvent({ ...editingMonthlyEvent, description: e.target.value })}
                  className="form-input textarea"
                ></textarea>
              </div>

              <div className="modal-actions-bar mt-2">
                <button
                  type="button"
                  onClick={() => setEditingMonthlyEvent(null)}
                  className="btn-outline"
                >
                  Cancel
                </button>
                <button type="submit" className="btn-primary">
                  <Save size={16} /> Save Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ==============================================================
          MODAL: EDIT YOUTUBE VIDEO
         ============================================================== */}
      {editingVideo && (
        <div className="modal-overlay" onClick={() => setEditingVideo(null)}>
          <div className="modal-content admin-modal-edit" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <div className="modal-title-group">
                <span className="admin-edit-badge"><Edit3 size={12} /> EDIT YOUTUBE VIDEO</span>
                <h2 className="modal-title">{editingVideo.title}</h2>
              </div>
              <button
                type="button"
                className="modal-close-btn"
                onClick={() => setEditingVideo(null)}
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSaveEditedVideo} className="modal-body p-6">
              <div className="form-group mb-3">
                <label className="input-sublabel">Video Title *</label>
                <input
                  type="text"
                  required
                  value={editingVideo.title}
                  onChange={(e) => setEditingVideo({ ...editingVideo, title: e.target.value })}
                  className="form-input"
                />
              </div>

              <div className="form-group mb-3">
                <label className="input-sublabel">YouTube Video Link or ID *</label>
                <input
                  type="text"
                  required
                  value={editingVideo.youtubeUrl || editingVideo.youtubeId}
                  onChange={(e) => {
                    const val = e.target.value;
                    const extracted = extractYouTubeId(val) || val;
                    setEditingVideo({ ...editingVideo, youtubeUrl: val, youtubeId: extracted });
                  }}
                  className="form-input"
                />

                {/* Live Preview in Edit modal */}
                {editingVideo.youtubeId && (
                  <div className="admin-video-preview-banner mt-2">
                    <img
                      src={getYouTubeThumbnail(editingVideo.youtubeId)}
                      alt="Thumbnail Preview"
                      className="admin-video-preview-thumb"
                      onError={(e) => {
                        (e.target as HTMLImageElement).src = 'https://images.unsplash.com/photo-1534447677768-be436bb09401?auto=format&fit=crop&w=400&q=80';
                      }}
                    />
                    <div className="flex-1">
                      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold bg-emerald-100 text-emerald-800 mb-1">
                        <CheckCircle2 size={13} /> Active YouTube ID: {editingVideo.youtubeId}
                      </span>
                      <div className="text-xs text-slate-600">
                        Live thumbnail retrieved from YouTube CDN.
                      </div>
                    </div>
                  </div>
                )}
              </div>

              <div className="form-row-2 mb-3">
                <div>
                  <label className="input-sublabel">Duration</label>
                  <input
                    type="text"
                    value={editingVideo.duration}
                    onChange={(e) => setEditingVideo({ ...editingVideo, duration: e.target.value })}
                    className="form-input"
                  />
                </div>
                <div>
                  <label className="input-sublabel">Location</label>
                  <input
                    type="text"
                    value={editingVideo.location}
                    onChange={(e) => setEditingVideo({ ...editingVideo, location: e.target.value })}
                    className="form-input"
                  />
                </div>
              </div>

              <div className="form-group mb-3">
                <label className="flex items-center gap-2 cursor-pointer text-sm font-semibold text-slate-800">
                  <input
                    type="checkbox"
                    checked={editingVideo.featured ?? false}
                    onChange={(e) => setEditingVideo({ ...editingVideo, featured: e.target.checked })}
                    className="rounded text-blue-600 focus:ring-blue-500 w-4 h-4"
                  />
                  <span>Featured Video (Spotlight on Main Cinema Screen)</span>
                </label>
              </div>

              <div className="form-group mb-4">
                <label className="input-sublabel">Description</label>
                <textarea
                  rows={3}
                  value={editingVideo.description}
                  onChange={(e) => setEditingVideo({ ...editingVideo, description: e.target.value })}
                  className="form-input textarea"
                ></textarea>
              </div>

              <div className="modal-actions-bar mt-4">
                <button
                  type="button"
                  onClick={() => setEditingVideo(null)}
                  className="btn-outline"
                >
                  Cancel
                </button>
                <button type="submit" className="btn-primary">
                  <Save size={16} /> Save Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ==============================================================
          MODAL: VOLUNTEER FULL PROFILE DOSSIER
         ============================================================== */}
      {selectedVolunteer && (
        <div className="modal-overlay" onClick={() => setSelectedVolunteer(null)}>
          <div className="modal-content modal-volunteer-detail" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <div className="modal-title-group">
                <span className="section-tag gold">VOLUNTEER DOSSIER</span>
                <h2 className="modal-title">{selectedVolunteer.fullName}</h2>
              </div>
              <button
                type="button"
                className="modal-close-btn"
                onClick={() => setSelectedVolunteer(null)}
              >
                ✕
              </button>
            </div>

            <div className="modal-body p-6">
              <div className="volunteer-profile-hero">
                <div className="volunteer-avatar-circle">
                  {selectedVolunteer.fullName.slice(0, 2).toUpperCase()}
                </div>
                <div className="volunteer-meta-lead">
                  <h3>{selectedVolunteer.fullName}</h3>
                  <div className="text-blue-700 font-semibold">{selectedVolunteer.roleType}</div>
                  <div className="text-xs text-slate-500 font-mono">Reg ID: {selectedVolunteer.id}</div>
                </div>
                <div className="volunteer-blood-pill">
                  {selectedVolunteer.bloodGroup || 'Blood: O+'}
                </div>
              </div>

              <div className="volunteer-detail-grid mt-4">
                <div className="detail-item">
                  <span className="detail-label">Occupation / Profile:</span>
                  <span className="detail-val">{selectedVolunteer.occupation || 'Student'}</span>
                </div>
                <div className="detail-item">
                  <span className="detail-label">Organization / College:</span>
                  <span className="detail-val">{selectedVolunteer.department || 'N/A'}</span>
                </div>
                <div className="detail-item">
                  <span className="detail-label">City / Location:</span>
                  <span className="detail-val">{selectedVolunteer.city || 'Chennai'}</span>
                </div>
                <div className="detail-item">
                  <span className="detail-label">Primary Email:</span>
                  <span className="detail-val font-mono">{selectedVolunteer.email}</span>
                </div>
                <div className="detail-item">
                  <span className="detail-label">Mobile Number:</span>
                  <span className="detail-val font-mono">{selectedVolunteer.phone}</span>
                </div>
                <div className="detail-item">
                  <span className="detail-label">Preferred Cause:</span>
                  <span className="detail-val font-semibold text-blue-900">{selectedVolunteer.preferredDomain || 'Field Drives'}</span>
                </div>
                {selectedVolunteer.heardFrom && (
                  <div className="detail-item">
                    <span className="detail-label">How They Know Us:</span>
                    <span className="detail-val font-semibold text-emerald-700">{selectedVolunteer.heardFrom}</span>
                  </div>
                )}
              </div>

              <div className="detail-box-full mt-3">
                <span className="detail-label">Skills & Strengths:</span>
                <p className="detail-paragraph">{selectedVolunteer.skills || 'General Volunteering'}</p>
              </div>

              {selectedVolunteer.message && (
                <div className="detail-box-full mt-3">
                  <span className="detail-label">Statement of Motivation:</span>
                  <p className="detail-paragraph italic">"{selectedVolunteer.message}"</p>
                </div>
              )}

              <div className="modal-actions-bar mt-6">
                {selectedVolunteer.status !== 'Approved' && (
                  <button
                    type="button"
                    onClick={() => {
                      handleUpdateVolunteerStatus(selectedVolunteer.id, 'Approved');
                      setSelectedVolunteer(null);
                    }}
                    className="btn-primary"
                  >
                    Approve Application
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ==============================================================
          MODAL: PRINTABLE DONATION RECEIPT
         ============================================================== */}
      {selectedDonation && (
        <div className="modal-overlay" onClick={() => setSelectedDonation(null)}>
          <div className="modal-content modal-receipt-preview p-0" onClick={(e) => e.stopPropagation()}>
            <DonationReceipt
              receipt={selectedDonation}
              brand={adminData?.siteContent?.brand}
              contact={adminData?.siteContent?.contact}
              onClose={() => setSelectedDonation(null)}
              showCloseBtn={true}
            />
          </div>
        </div>
      )}

      {/* ==============================================================
          MODAL: ADD VOLUNTEER RECORD
         ============================================================== */}
      {showAddVolunteer && (
        <div className="modal-overlay" onClick={() => setShowAddVolunteer(false)}>
          <div className="modal-content admin-modal-edit" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <div className="modal-title-group">
                <span className="section-tag gold">ADMIN VOLUNTEER ENTRY</span>
                <h2 className="modal-title">Add New Volunteer</h2>
              </div>
              <button
                type="button"
                className="modal-close-btn"
                onClick={() => setShowAddVolunteer(false)}
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleAddVolunteerSubmit} className="modal-body" style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div className="form-row-2">
                <div>
                  <label className="input-sublabel">Full Name *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Karthik Subramanian"
                    value={volFullName}
                    onChange={(e) => setVolFullName(e.target.value)}
                    className="form-input"
                  />
                </div>
                <div>
                  <label className="input-sublabel">Email Address *</label>
                  <input
                    type="email"
                    required
                    placeholder="e.g. karthik@example.com"
                    value={volEmail}
                    onChange={(e) => setVolEmail(e.target.value)}
                    className="form-input"
                  />
                </div>
              </div>

              <div className="form-row-3 mb-3">
                <div>
                  <label className="input-sublabel">Contact Number *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. 9876543210"
                    value={volPhone}
                    onChange={(e) => setVolPhone(e.target.value)}
                    className="form-input"
                  />
                </div>
                <div>
                  <label className="input-sublabel">Role Type</label>
                  <select
                    value={volRoleType}
                    onChange={(e) => setVolRoleType(e.target.value)}
                    className="form-input"
                  >
                    <option value="Volunteer">Volunteer</option>
                    <option value="Active Member">Active Member</option>
                    <option value="Campus Ambassador">Campus Ambassador</option>
                    <option value="Mentor / Professional">Mentor / Professional</option>
                  </select>
                </div>
                <div>
                  <label className="input-sublabel">Approval Status</label>
                  <select
                    value={volStatus}
                    onChange={(e) => setVolStatus(e.target.value)}
                    className="form-input"
                  >
                    <option value="Approved">Approved</option>
                    <option value="Pending Review">Pending Review</option>
                  </select>
                </div>
              </div>

              <div className="form-row-3 mb-3">
                <div>
                  <label className="input-sublabel">Occupation / Profile</label>
                  <select
                    value={volOccupation}
                    onChange={(e) => setVolOccupation(e.target.value)}
                    className="form-input"
                  >
                    <option value="Student">Student</option>
                    <option value="Working Professional">Working Professional</option>
                    <option value="Educator / Doctor">Educator / Doctor</option>
                    <option value="Business / Self-Employed">Business / Self-Employed</option>
                    <option value="General Citizen">General Citizen</option>
                  </select>
                </div>
                <div>
                  <label className="input-sublabel">Department / Organization</label>
                  <input
                    type="text"
                    placeholder="e.g. Computer Science / Organization"
                    value={volDepartment}
                    onChange={(e) => setVolDepartment(e.target.value)}
                    className="form-input"
                  />
                </div>
                <div>
                  <label className="input-sublabel">Blood Group</label>
                  <select
                    value={volBloodGroup}
                    onChange={(e) => setVolBloodGroup(e.target.value)}
                    className="form-input"
                  >
                    <option value="O+ Positive">O+ Positive</option>
                    <option value="O- Negative">O- Negative</option>
                    <option value="A+ Positive">A+ Positive</option>
                    <option value="A- Negative">A- Negative</option>
                    <option value="B+ Positive">B+ Positive</option>
                    <option value="B- Negative">B- Negative</option>
                    <option value="AB+ Positive">AB+ Positive</option>
                    <option value="AB- Negative">AB- Negative</option>
                  </select>
                </div>
              </div>

              <div className="form-row-3 mb-3">
                <div>
                  <label className="input-sublabel">Student / Staff ID</label>
                  <input
                    type="text"
                    placeholder="Optional"
                    value={volCollegeId}
                    onChange={(e) => setVolCollegeId(e.target.value)}
                    className="form-input"
                  />
                </div>
                <div>
                  <label className="input-sublabel">Year / Designation</label>
                  <input
                    type="text"
                    placeholder="e.g. 3rd Year"
                    value={volYear}
                    onChange={(e) => setVolYear(e.target.value)}
                    className="form-input"
                  />
                </div>
                <div>
                  <label className="input-sublabel">City / Town</label>
                  <input
                    type="text"
                    placeholder="e.g. Sivakasi"
                    value={volCity}
                    onChange={(e) => setVolCity(e.target.value)}
                    className="form-input"
                  />
                </div>
              </div>

              <div className="form-row-2 mb-3">
                <div>
                  <label className="input-sublabel">Preferred Domain / Cause</label>
                  <select
                    value={volDomain}
                    onChange={(e) => setVolDomain(e.target.value)}
                    className="form-input"
                  >
                    <option value="General Community Service">General Community Service</option>
                    <option value="Child Education & Vidhya Connect">Child Education & Vidhya Connect</option>
                    {(adminData?.projects || []).map((p) => (
                      <option key={p.id} value={p.title}>
                        {p.title}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="input-sublabel">Availability</label>
                  <select
                    value={volAvailability}
                    onChange={(e) => setVolAvailability(e.target.value)}
                    className="form-input"
                  >
                    <option value="Weekends (Saturday/Sunday)">Weekends (Saturday/Sunday)</option>
                    <option value="Weekday Evenings">Weekday Evenings</option>
                    <option value="Flexible Schedule">Flexible Schedule</option>
                    <option value="Special Event Drives">Special Event Drives</option>
                  </select>
                </div>
              </div>

              <div className="form-group mb-3">
                <label className="input-sublabel">Skills & Strengths</label>
                <input
                  type="text"
                  placeholder="e.g. Teaching, Event Coordination, Photography"
                  value={volSkills}
                  onChange={(e) => setVolSkills(e.target.value)}
                  className="form-input"
                />
              </div>

              <div className="form-group mb-4">
                <label className="input-sublabel">Notes / Motivation</label>
                <textarea
                  rows={2}
                  placeholder="Optional notes or statement..."
                  value={volMessage}
                  onChange={(e) => setVolMessage(e.target.value)}
                  className="form-input textarea"
                ></textarea>
              </div>

              <div className="modal-actions-bar mt-4">
                <button
                  type="button"
                  onClick={() => setShowAddVolunteer(false)}
                  className="btn-outline"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmittingVolunteer}
                  className="btn-primary"
                >
                  <Save size={16} />
                  <span>{isSubmittingVolunteer ? 'Saving...' : 'Save Volunteer'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ==============================================================
          MODAL: ADD DONATION RECORD
         ============================================================== */}
      {showAddDonation && (
        <div className="modal-overlay" onClick={() => setShowAddDonation(false)}>
          <div className="modal-content admin-modal-edit" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <div className="modal-title-group">
                <span className="section-tag gold">ADMIN DONATION ENTRY</span>
                <h2 className="modal-title">Add New Donation</h2>
              </div>
              <button
                type="button"
                className="modal-close-btn"
                onClick={() => setShowAddDonation(false)}
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleAddDonationSubmit} className="modal-body" style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div className="form-row-2">
                <div>
                  <label className="input-sublabel">Donor Full Name *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Meenakshi Sundaram"
                    value={donName}
                    onChange={(e) => setDonName(e.target.value)}
                    className="form-input"
                  />
                </div>
                <div>
                  <label className="input-sublabel">Amount (₹) *</label>
                  <input
                    type="number"
                    min={50}
                    required
                    placeholder="1000"
                    value={donAmount}
                    onChange={(e) => setDonAmount(e.target.value)}
                    className="form-input"
                  />
                </div>
              </div>

              <div className="form-row-2 mb-3">
                <div>
                  <label className="input-sublabel">Email Address *</label>
                  <input
                    type="email"
                    required
                    placeholder="e.g. donor@example.com"
                    value={donEmail}
                    onChange={(e) => setDonEmail(e.target.value)}
                    className="form-input"
                  />
                </div>
                <div>
                  <label className="input-sublabel">Contact Number</label>
                  <input
                    type="text"
                    placeholder="Optional"
                    value={donPhone}
                    onChange={(e) => setDonPhone(e.target.value)}
                    className="form-input"
                  />
                </div>
              </div>

              <div className="form-row-2 mb-3">
                <div>
                  <label className="input-sublabel">PAN Card Number (Optional)</label>
                  <input
                    type="text"
                    maxLength={10}
                    placeholder="e.g. ABCDE1234F"
                    value={donPan}
                    onChange={(e) => setDonPan(e.target.value.toUpperCase())}
                    className="form-input uppercase"
                  />
                </div>
                <div>
                  <label className="input-sublabel">Payment Mode</label>
                  <select
                    value={donPaymentMethod}
                    onChange={(e) => setDonPaymentMethod(e.target.value)}
                    className="form-input"
                  >
                    <option value="UPI">UPI</option>
                    <option value="Bank Transfer">Bank Transfer (NEFT / IMPS)</option>
                    <option value="Cash">Cash Contribution</option>
                    <option value="Cheque / DD">Cheque / Demand Draft</option>
                  </select>
                </div>
              </div>

              <div className="form-row-2 mb-4">
                <div>
                  <label className="input-sublabel">Allocated Cause / Project</label>
                  <select
                    value={donCause}
                    onChange={(e) => setDonCause(e.target.value)}
                    className="form-input"
                  >
                    <option value="Child Education & Vidhya Connect">Child Education & Vidhya Connect</option>
                    <option value="General Community Welfare">General Community Welfare</option>
                    {(adminData?.projects || []).map((p) => (
                      <option key={p.id} value={p.title}>
                        {p.title}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="input-sublabel">Transaction Ref / UTR (Optional)</label>
                  <input
                    type="text"
                    placeholder="e.g. UPI/329481928410"
                    value={donTxnId}
                    onChange={(e) => setDonTxnId(e.target.value)}
                    className="form-input"
                  />
                </div>
              </div>

              <div className="modal-actions-bar mt-4">
                <button
                  type="button"
                  onClick={() => setShowAddDonation(false)}
                  className="btn-outline"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmittingDonation}
                  className="btn-primary"
                >
                  <Save size={16} />
                  <span>{isSubmittingDonation ? 'Recording...' : 'Record Donation'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ==============================================================
          MODAL: IN-APP CONFIRMATION DIALOG (REPLACES BROWSER CONFIRM)
         ============================================================== */}
      {confirmDialog && (
        <div
          className="modal-overlay"
          style={{ zIndex: 100000 }}
          onClick={() => !isConfirmLoading && setConfirmDialog(null)}
        >
          <div
            className="modal-content"
            style={{
              maxWidth: '460px',
              width: '100%',
              padding: 0,
              overflow: 'hidden',
              borderRadius: '20px',
            }}
            onClick={(e) => e.stopPropagation()}
            role="dialog"
            aria-modal="true"
            aria-labelledby="confirm-dialog-title"
          >
            <div
              className="modal-header"
              style={{
                padding: '20px 24px',
                borderBottom: '1px solid #e2e8f0',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: '12px',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <div
                  style={{
                    width: 40,
                    height: 40,
                    borderRadius: 12,
                    background: confirmDialog.isDanger !== false ? '#fee2e2' : '#dbeafe',
                    color: confirmDialog.isDanger !== false ? '#dc2626' : '#1d4ed8',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    flexShrink: 0,
                  }}
                >
                  <AlertTriangle size={20} />
                </div>
                <h3
                  id="confirm-dialog-title"
                  style={{
                    margin: 0,
                    fontSize: '1.1rem',
                    fontWeight: 800,
                    color: '#0f172a',
                    lineHeight: 1.3,
                  }}
                >
                  {confirmDialog.title}
                </h3>
              </div>
              <button
                type="button"
                className="modal-close-btn"
                disabled={isConfirmLoading}
                onClick={() => setConfirmDialog(null)}
                aria-label="Close confirmation"
                style={{ flexShrink: 0 }}
              >
                ✕
              </button>
            </div>

            <div style={{ padding: '22px 24px 20px' }}>
              <p
                style={{
                  margin: 0,
                  fontSize: '0.95rem',
                  color: '#334155',
                  lineHeight: 1.6,
                }}
              >
                {confirmDialog.message}
              </p>
            </div>

            <div
              style={{
                padding: '16px 24px 20px',
                borderTop: '1px solid #e2e8f0',
                background: '#f8fafc',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'flex-end',
                gap: '12px',
              }}
            >
              <button
                type="button"
                disabled={isConfirmLoading}
                onClick={() => setConfirmDialog(null)}
                className="btn-outline"
                style={{ minWidth: '100px', padding: '10px 20px' }}
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={isConfirmLoading}
                onClick={async () => {
                  setIsConfirmLoading(true);
                  try {
                    await confirmDialog.onConfirm();
                  } finally {
                    setIsConfirmLoading(false);
                    setConfirmDialog(null);
                  }
                }}
                className="btn-primary"
                style={
                  confirmDialog.isDanger !== false
                    ? {
                        background: '#dc2626',
                        borderColor: '#dc2626',
                        boxShadow: '0 4px 12px rgba(220, 38, 38, 0.25)',
                        padding: '10px 20px',
                      }
                    : { padding: '10px 20px' }
                }
              >
                {confirmDialog.isDanger !== false && <Trash2 size={15} />}
                <span>{isConfirmLoading ? 'Processing...' : confirmDialog.confirmLabel || 'Delete'}</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
